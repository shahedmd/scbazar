begin;

create table public.combo_deals (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_path text not null check (
    length(btrim(image_path)) > 0
    and image_path !~ '^(https?:)?//'
  ),
  combo_price numeric(10, 2) not null check (combo_price > 0),
  sort_order integer not null default 0,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.combo_deal_items (
  combo_deal_id uuid not null
    references public.combo_deals(id) on delete cascade,
  product_id uuid not null
    references public.products(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  sort_order integer not null default 0,
  primary key (combo_deal_id, product_id)
);

create index combo_deals_active_order_idx
  on public.combo_deals(is_active, sort_order, name);
create index combo_deal_items_product_idx
  on public.combo_deal_items(product_id);

create trigger set_combo_deals_updated_at
before update on public.combo_deals
for each row execute function public.set_home_promotion_updated_at();

create or replace function public.validate_active_combo_deal_items()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  affected_combo_ids uuid[];
  affected_combo_id uuid;
begin
  if tg_table_name = 'combo_deals' then
    affected_combo_ids := array[new.id];
  elsif tg_op = 'DELETE' then
    affected_combo_ids := array[old.combo_deal_id];
  elsif tg_op = 'UPDATE' then
    affected_combo_ids := array[old.combo_deal_id, new.combo_deal_id];
  else
    affected_combo_ids := array[new.combo_deal_id];
  end if;

  foreach affected_combo_id in array affected_combo_ids loop
    if exists (
      select 1
      from public.combo_deals as deal
      where deal.id = affected_combo_id
        and deal.is_active
    )
    and (
      select count(*)
      from public.combo_deal_items as item
      join public.products as product on product.id = item.product_id
      where item.combo_deal_id = affected_combo_id
        and product.is_active
    ) < 2 then
      raise exception 'An active combo deal must contain at least two active products.';
    end if;
  end loop;

  return null;
end;
$$;

create constraint trigger combo_deals_require_two_active_products
after insert or update of is_active on public.combo_deals
deferrable initially deferred
for each row execute function public.validate_active_combo_deal_items();

create constraint trigger combo_deal_items_require_two_active_products
after insert or update or delete on public.combo_deal_items
deferrable initially deferred
for each row execute function public.validate_active_combo_deal_items();

alter table public.combo_deals enable row level security;
alter table public.combo_deal_items enable row level security;

grant select on public.combo_deals, public.combo_deal_items to anon, authenticated;
grant insert, update, delete on public.combo_deals, public.combo_deal_items
to authenticated;

create policy "Public can read active combo deals"
on public.combo_deals
for select
to anon, authenticated
using (is_active);

create policy "Staff can manage combo deals"
on public.combo_deals
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

create policy "Public can read active combo deal items"
on public.combo_deal_items
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.combo_deals as deal
    where deal.id = combo_deal_id
      and deal.is_active
  )
);

create policy "Staff can manage combo deal items"
on public.combo_deal_items
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'combo-deal-images',
  'combo-deal-images',
  true,
  array['image/avif', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Staff can upload combo deal images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'combo-deal-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

create policy "Staff can update combo deal images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'combo-deal-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
)
with check (
  bucket_id = 'combo-deal-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

create policy "Staff can delete combo deal images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'combo-deal-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

comment on table public.combo_deals is
  'Customer-facing product bundles with a manually set package price.';
comment on table public.combo_deal_items is
  'Products and quantities included in each combo package.';
comment on column public.combo_deals.image_path is
  'Object path in the public combo-deal-images Storage bucket.';
comment on column public.combo_deals.combo_price is
  'Customer-facing price for the complete combo package.';

commit;
