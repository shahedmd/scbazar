begin;

insert into public.categories (name, slug, parent_id, sort_order)
values
  ('Badam & Seeds', 'badam-seeds', null, 1),
  ('Oil', 'oil', null, 2),
  ('Ghee', 'ghee', null, 3)
on conflict (slug) do nothing;

update public.categories as category
set image_path = asset.image_path
from (
  values
    ('badam-seeds', 'badam and seeds category.webp'),
    ('oil', 'oil category pic.webp'),
    ('ghee', 'ghee pic.webp')
) as asset(slug, image_path)
where category.slug = asset.slug
  and category.parent_id is null;

do $$
begin
  if exists (
    select 1
    from (
      values
        ('badam-seeds', 'badam and seeds category.webp'),
        ('oil', 'oil category pic.webp'),
        ('ghee', 'ghee pic.webp')
    ) as expected(slug, image_path)
    left join public.categories as category
      on category.slug = expected.slug
      and category.parent_id is null
    where category.id is null
      or category.image_path is distinct from expected.image_path
  ) then
    raise exception 'Could not set all homepage main-category image paths.';
  end if;
end;
$$;

insert into public.categories (name, slug, parent_id, sort_order)
select child.name, child.slug, parent.id, child.sort_order
from (
  values
    ('Badam', 'badam', 'badam-seeds', 1),
    ('Seeds', 'seeds', 'badam-seeds', 2),
    ('Mustard Oil', 'mustard-oil', 'oil', 1),
    ('Soyabean Oil', 'soyabean-oil', 'oil', 2),
    ('Kalojirar Oil', 'kalojirar-oil', 'oil', 3)
) as child(name, slug, parent_slug, sort_order)
join public.categories as parent
  on parent.slug = child.parent_slug
  and parent.parent_id is null
on conflict (slug) do nothing;

do $$
begin
  if not exists (
    select 1 from public.categories
    where slug = 'badam-seeds' and name = 'Badam & Seeds' and parent_id is null
  ) then
    raise exception 'Missing or invalid main category: Badam & Seeds.';
  end if;

  if not exists (
    select 1 from public.categories
    where slug = 'ghee' and name = 'Ghee' and parent_id is null
  ) then
    raise exception 'Missing or invalid main category: Ghee.';
  end if;

  if not exists (
    select 1
    from public.categories as child
    join public.categories as parent on parent.id = child.parent_id
    where child.slug = 'mustard-oil'
      and child.name = 'Mustard Oil'
      and parent.slug = 'oil'
      and parent.parent_id is null
  ) then
    raise exception 'Missing or invalid subcategory: Oil > Mustard Oil.';
  end if;
end;
$$;

insert into public.home_slider_slides (
  position,
  image_path,
  alt_text,
  target_type,
  target_slug,
  target_category_id,
  target_product_id,
  is_active
)
values
  (
    1,
    'slide-image1.webp',
    'Mustard Oil promotion',
    'category',
    null,
    (
      select child.id
      from public.categories as child
      join public.categories as parent on parent.id = child.parent_id
      where child.slug = 'mustard-oil' and parent.slug = 'oil'
    ),
    null,
    true
  ),
  (
    2,
    'slide-image2.webp',
    'Badam and Seeds promotion',
    'category',
    null,
    (select id from public.categories where slug = 'badam-seeds' and parent_id is null),
    null,
    true
  ),
  (
    3,
    'slide-image3.webp',
    'Ghee promotion',
    'category',
    null,
    (select id from public.categories where slug = 'ghee' and parent_id is null),
    null,
    true
  )
on conflict (position) do update
set
  image_path = excluded.image_path,
  alt_text = excluded.alt_text,
  target_type = excluded.target_type,
  target_slug = excluded.target_slug,
  target_category_id = excluded.target_category_id,
  target_product_id = excluded.target_product_id,
  is_active = excluded.is_active;

insert into public.home_side_promotion (
  slot,
  image_path,
  alt_text,
  target_type,
  target_slug,
  target_category_id,
  target_product_id,
  is_active
)
values (
  1,
  'promotion-poster.webp',
  'Badam and Seeds promotion',
  'category',
  null,
  (select id from public.categories where slug = 'badam-seeds' and parent_id is null),
  null,
  true
)
on conflict (slot) do update
set
  image_path = excluded.image_path,
  alt_text = excluded.alt_text,
  target_type = excluded.target_type,
  target_slug = excluded.target_slug,
  target_category_id = excluded.target_category_id,
  target_product_id = excluded.target_product_id,
  is_active = excluded.is_active;

commit;
