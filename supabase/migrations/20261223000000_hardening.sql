-- Store Mo: hardening after the final review

-- 1) Hidden products: don't expose their images or variants publicly.
drop policy if exists "public read images" on product_images;
create policy "public read images" on product_images for select
  using (exists (select 1 from products p where p.id = product_id and p.is_active));

drop policy if exists "public read variants" on product_variants;
create policy "public read variants" on product_variants for select
  using (exists (select 1 from products p where p.id = product_id and p.is_active));

-- 2) Support the anti-spam check inside create_order.
create index if not exists idx_orders_phone_created on orders (phone, created_at desc);

-- 3) Rebuild create_order: normalize and validate the phone, make sure the
--    payment proof really exists in storage, and throttle repeated orders
--    from the same phone number.
create or replace function create_order(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_variant product_variants%rowtype;
  v_product products%rowtype;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2);
  v_order orders%rowtype;
  v_qty int;
  v_phone text;
begin
  if coalesce(trim(p_payload->>'customer_name'),'') = ''
     or coalesce(trim(p_payload->>'phone'),'') = ''
     or coalesce(trim(p_payload->>'address'),'') = ''
     or coalesce(trim(p_payload->>'governorate'),'') = '' then
    raise exception 'MISSING_CUSTOMER_DATA';
  end if;

  v_phone := regexp_replace(trim(p_payload->>'phone'), '[^0-9+]', '', 'g');
  if v_phone like '+20%' then v_phone := '0' || substr(v_phone, 4);
  elsif v_phone like '0020%' then v_phone := '0' || substr(v_phone, 5);
  end if;
  if v_phone !~ '^01[0125][0-9]{8}$' then
    raise exception 'INVALID_PHONE';
  end if;

  if coalesce(p_payload->>'payment_method','') not in ('COD','VODAFONE_CASH') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;
  if p_payload->>'payment_method' = 'VODAFONE_CASH' then
    if coalesce(p_payload->>'payment_proof_url','') = '' then
      raise exception 'MISSING_PAYMENT_PROOF';
    end if;
    if not exists (
      select 1 from storage.objects o
      where o.bucket_id = 'payment-proofs' and o.name = p_payload->>'payment_proof_url'
    ) then
      raise exception 'INVALID_PAYMENT_PROOF';
    end if;
  end if;

  if (select count(*) from orders where phone = v_phone and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'TOO_MANY_ORDERS';
  end if;

  if jsonb_array_length(coalesce(p_payload->'items','[]'::jsonb)) = 0 then
    raise exception 'EMPTY_ORDER';
  end if;

  select fee into v_shipping from shipping_rates where governorate = p_payload->>'governorate';
  if v_shipping is null then
    raise exception 'UNSUPPORTED_GOVERNORATE';
  end if;

  insert into orders (customer_name, phone, governorate, address, notes,
                      payment_method, payment_proof_url, subtotal, shipping_fee, total)
  values (trim(p_payload->>'customer_name'), v_phone,
          p_payload->>'governorate', trim(p_payload->>'address'), nullif(trim(p_payload->>'notes'),''),
          p_payload->>'payment_method', nullif(p_payload->>'payment_proof_url',''),
          0, v_shipping, v_shipping)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_payload->'items') loop
    v_qty := coalesce((v_item->>'quantity')::int, 0);
    if v_qty <= 0 then raise exception 'INVALID_QUANTITY'; end if;

    select * into v_variant from product_variants where id = (v_item->>'variant_id')::uuid for update;
    if not found then raise exception 'VARIANT_NOT_FOUND'; end if;
    if v_variant.stock < v_qty then raise exception 'OUT_OF_STOCK'; end if;

    select * into v_product from products where id = v_variant.product_id and is_active;
    if not found then raise exception 'PRODUCT_UNAVAILABLE'; end if;

    insert into order_items (order_id, product_id, variant_id, product_name, color, size, unit_price, quantity)
    values (v_order.id, v_product.id, v_variant.id, v_product.name, v_variant.color, v_variant.size, v_product.price, v_qty);

    update product_variants set stock = stock - v_qty where id = v_variant.id;
    v_subtotal := v_subtotal + v_product.price * v_qty;
  end loop;

  update orders set subtotal = v_subtotal, total = v_subtotal + v_shipping where id = v_order.id
  returning * into v_order;

  return jsonb_build_object('order_id', v_order.id, 'order_number', v_order.order_number, 'total', v_order.total);
end;
$$;

revoke all on function create_order(jsonb) from public;
grant execute on function create_order(jsonb) to anon, authenticated;
