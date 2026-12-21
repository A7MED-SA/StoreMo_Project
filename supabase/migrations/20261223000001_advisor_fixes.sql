-- Advisors follow-up: missing FK indexes and trigger function exposure
-- (already applied directly to the remote project; kept here for reproducibility)

create index if not exists idx_product_images_product on product_images (product_id);
create index if not exists idx_products_category on products (category_id);

revoke all on function sync_stock_on_status() from public, anon, authenticated;
