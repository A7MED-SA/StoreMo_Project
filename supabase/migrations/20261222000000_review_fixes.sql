-- Store Mo: review fixes (restock on cancel, storage limits)

-- 1) Restore stock when an order is cancelled; re-deduct if it is reopened.
create or replace function sync_stock_on_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item order_items%rowtype;
begin
  if new.status = 'CANCELLED' and old.status <> 'CANCELLED' then
    for v_item in select * from order_items where order_id = new.id loop
      update product_variants set stock = stock + v_item.quantity where id = v_item.variant_id;
    end loop;
  elsif old.status = 'CANCELLED' and new.status <> 'CANCELLED' then
    for v_item in select * from order_items where order_id = new.id loop
      update product_variants
         set stock = stock - v_item.quantity
       where id = v_item.variant_id and stock >= v_item.quantity;
      if not found then
        raise exception 'OUT_OF_STOCK';
      end if;
    end loop;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_sync_stock on orders;
create trigger orders_sync_stock
  after update of status on orders
  for each row execute function sync_stock_on_status();

-- 2) Limit uploads: the anon key is public, so cap size and types per bucket.
update storage.buckets
   set file_size_limit = 5 * 1024 * 1024,
       allowed_mime_types = array['image/png','image/jpeg','image/webp','image/gif']
 where id in ('payment-proofs', 'product-images');
