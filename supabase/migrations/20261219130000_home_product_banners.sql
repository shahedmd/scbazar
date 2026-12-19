begin;

create table public.home_product_banners (
  position smallint primary key check (position between 1 and 2),
  image_path text not null check (
    length(btrim(image_path)) > 0
    and image_path !~ '^(https?:)?//'
  ),
  alt_text text not null check (length(btrim(alt_text)) between 1 and 250),
  target_product_id uuid not null
    references public.products(id) on delete restrict,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index home_product_banners_target_product_idx
  on public.home_product_banners(target_product_id);

create trigger set_home_product_banners_updated_at
before update on public.home_product_banners
for each row execute function public.set_home_promotion_updated_at();

alter table public.home_product_banners enable row level security;

grant select on public.home_product_banners to anon, authenticated;
grant insert, update, delete on public.home_product_banners to authenticated;

create policy "Public can read active homepage product banners"
on public.home_product_banners
for select
to anon, authenticated
using (is_active);

create policy "Staff can manage homepage product banners"
on public.home_product_banners
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

comment on table public.home_product_banners is
  'Two admin-managed homepage poster banners, each linking to one active product.';
comment on column public.home_product_banners.image_path is
  'Object path in the public homepage-promotions Storage bucket.';
comment on column public.home_product_banners.target_product_id is
  'The product detail page opened when a customer clicks this banner.';

commit;
