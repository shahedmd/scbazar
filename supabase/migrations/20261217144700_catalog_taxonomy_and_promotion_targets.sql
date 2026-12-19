begin;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  parent_id uuid,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_parent_id_fkey
    foreign key (parent_id) references public.categories(id) on delete restrict
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_category_id_fkey
    foreign key (category_id) references public.categories(id) on delete restrict
);

create index categories_parent_id_idx on public.categories(parent_id);
create index categories_active_order_idx
  on public.categories(is_active, parent_id, sort_order);
create index products_category_active_idx
  on public.products(category_id, is_active);

create or replace function public.set_catalog_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_categories_updated_at
before update on public.categories
for each row execute function public.set_catalog_updated_at();

create trigger set_products_updated_at
before update on public.products
for each row execute function public.set_catalog_updated_at();

create or replace function public.enforce_two_level_category_tree()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  parent_parent_id uuid;
begin
  if new.parent_id is null then
    return new;
  end if;

  if new.id = new.parent_id then
    raise exception 'A category cannot be its own parent.';
  end if;

  select category.parent_id
  into parent_parent_id
  from public.categories as category
  where category.id = new.parent_id
  for update;

  if not found then
    raise exception 'The selected parent category does not exist.';
  end if;

  if parent_parent_id is not null then
    raise exception 'Categories can have only one subcategory level.';
  end if;

  if exists (
    select 1
    from public.products as product
    where product.category_id = new.parent_id
  ) then
    raise exception 'Move products to subcategories before adding a subcategory.';
  end if;

  if exists (
    select 1
    from public.categories as child
    where child.parent_id = new.id
  ) then
    raise exception 'A category with subcategories cannot become a subcategory.';
  end if;

  return new;
end;
$$;

create trigger enforce_two_level_category_tree
before insert or update of parent_id on public.categories
for each row execute function public.enforce_two_level_category_tree();

create or replace function public.enforce_product_leaf_category()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform 1
  from public.categories as category
  where category.id = new.category_id
  for update;

  if not found then
    raise exception 'The selected product category does not exist.';
  end if;

  if exists (
    select 1
    from public.categories as child
    where child.parent_id = new.category_id
  ) then
    raise exception 'Products must be assigned to a leaf category.';
  end if;

  return new;
end;
$$;

create trigger enforce_product_leaf_category
before insert or update of category_id on public.products
for each row execute function public.enforce_product_leaf_category();

alter table public.home_slider_slides
  add column target_category_id uuid,
  add column target_product_id uuid,
  alter column target_slug drop not null;

alter table public.home_side_promotion
  add column target_category_id uuid,
  add column target_product_id uuid,
  alter column target_slug drop not null;

alter table public.home_slider_slides
  add constraint home_slider_slides_target_category_id_fkey
    foreign key (target_category_id) references public.categories(id) on delete restrict,
  add constraint home_slider_slides_target_product_id_fkey
    foreign key (target_product_id) references public.products(id) on delete restrict,
  add constraint home_slider_slides_target_reference_check
    check (
      (target_type = 'category'
        and target_category_id is not null
        and target_product_id is null)
      or
      (target_type = 'product'
        and target_category_id is null
        and target_product_id is not null)
    ) not valid;

alter table public.home_side_promotion
  add constraint home_side_promotion_target_category_id_fkey
    foreign key (target_category_id) references public.categories(id) on delete restrict,
  add constraint home_side_promotion_target_product_id_fkey
    foreign key (target_product_id) references public.products(id) on delete restrict,
  add constraint home_side_promotion_target_reference_check
    check (
      (target_type = 'category'
        and target_category_id is not null
        and target_product_id is null)
      or
      (target_type = 'product'
        and target_category_id is null
        and target_product_id is not null)
    ) not valid;

create index home_slider_target_category_idx
  on public.home_slider_slides(target_category_id);
create index home_slider_target_product_idx
  on public.home_slider_slides(target_product_id);
create index home_side_target_category_idx
  on public.home_side_promotion(target_category_id);
create index home_side_target_product_idx
  on public.home_side_promotion(target_product_id);

comment on column public.home_slider_slides.target_slug is
  'Legacy slug fallback; new promotion records must use target_category_id or target_product_id.';
comment on column public.home_side_promotion.target_slug is
  'Legacy slug fallback; new promotion records must use target_category_id or target_product_id.';
comment on column public.home_slider_slides.target_category_id is
  'A main category or subcategory; the category parent_id determines its route depth.';
comment on column public.home_side_promotion.target_category_id is
  'A main category or subcategory; the category parent_id determines its route depth.';
comment on column public.home_slider_slides.target_type is
  'category covers a main category or subcategory; target_category_id identifies the selected node.';
comment on column public.home_side_promotion.target_type is
  'category covers a main category or subcategory; target_category_id identifies the selected node.';

alter table public.categories enable row level security;
alter table public.products enable row level security;

grant select on public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;

create policy "Public can read active categories"
on public.categories
for select
to anon, authenticated
using (is_active);

create policy "Staff can manage categories"
on public.categories
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

create policy "Public can read active products"
on public.products
for select
to anon, authenticated
using (is_active);

create policy "Staff can manage products"
on public.products
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

commit;
