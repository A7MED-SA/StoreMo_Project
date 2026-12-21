-- Store Mo: initial schema, RLS, storage and order RPC
create extension if not exists pgcrypto;
create sequence if not exists order_seq;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null check (price >= 0),
  category_id uuid references categories(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  sort_order int not null default 0
);

create table if not exists product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  color text not null,
  size text not null,
  stock int not null default 0 check (stock >= 0),
  unique (product_id, color, size)
);

create index if not exists idx_variants_product on product_variants(product_id);

create table if not exists shipping_rates (
  governorate text primary key,
  fee numeric(10,2) not null check (fee >= 0)
);

create table if not exists store_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Store Mo',
  whatsapp_number text not null default '',
  vodafone_cash_number text not null default ''
);

create table if not exists admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('SM-' || lpad(nextval('order_seq')::text, 5, '0')),
  customer_name text not null,
  phone text not null,
  governorate text not null,
  address text not null,
  notes text,
  payment_method text not null check (payment_method in ('COD','VODAFONE_CASH')),
  payment_proof_url text,
  subtotal numeric(10,2) not null,
  shipping_fee numeric(10,2) not null,
  total numeric(10,2) not null,
  status text not null default 'NEW' check (status in ('NEW','CONTACTED','SHIPPED','COMPLETED','CANCELLED')),
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_created on orders(created_at desc);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null,
  variant_id uuid not null,
  product_name text not null,
  color text not null,
  size text not null,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);

create index if not exists idx_order_items_order on order_items(order_id);

-- RLS ------------------------------------------------------------------
alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table product_variants enable row level security;
alter table shipping_rates enable row level security;
alter table store_settings enable row level security;
alter table admin_users enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

create policy "public read categories" on categories for select using (true);
create policy "public read active products" on products for select
  using (is_active or exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "public read images" on product_images for select using (true);
create policy "public read variants" on product_variants for select using (true);
create policy "public read shipping" on shipping_rates for select using (true);
create policy "public read settings" on store_settings for select using (true);

create policy "admin all categories" on categories for all
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all products" on products for all
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all images" on product_images for all
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all variants" on product_variants for all
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all shipping" on shipping_rates for all
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all settings" on store_settings for all
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin read self" on admin_users for select using (user_id = auth.uid());
create policy "admin read orders" on orders for select
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin update orders" on orders for update
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin read order items" on order_items for select
  using (exists (select 1 from admin_users a where a.user_id = auth.uid()));

-- Storage ---------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('payment-proofs', 'payment-proofs', false)
  on conflict (id) do nothing;

create policy "public read product images" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "admin write product images" on storage.objects for all
  using (bucket_id = 'product-images' and exists (select 1 from admin_users a where a.user_id = auth.uid()))
  with check (bucket_id = 'product-images' and exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "anon upload proofs" on storage.objects for insert
  with check (bucket_id = 'payment-proofs');
create policy "admin read proofs" on storage.objects for select
  using (bucket_id = 'payment-proofs' and exists (select 1 from admin_users a where a.user_id = auth.uid()));

-- Order RPC -------------------------------------------------------------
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
begin
  if coalesce(trim(p_payload->>'customer_name'),'') = ''
     or coalesce(trim(p_payload->>'phone'),'') = ''
     or coalesce(trim(p_payload->>'address'),'') = ''
     or coalesce(trim(p_payload->>'governorate'),'') = '' then
    raise exception 'MISSING_CUSTOMER_DATA';
  end if;
  if coalesce(p_payload->>'payment_method','') not in ('COD','VODAFONE_CASH') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;
  if p_payload->>'payment_method' = 'VODAFONE_CASH'
     and coalesce(p_payload->>'payment_proof_url','') = '' then
    raise exception 'MISSING_PAYMENT_PROOF';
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
  values (trim(p_payload->>'customer_name'), trim(p_payload->>'phone'),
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
