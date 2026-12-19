begin;

do $$
begin
  if exists (
    select 1
    from (
      values
        ('badam', 'badam-seeds'),
        ('seeds', 'badam-seeds'),
        ('mustard-oil', 'oil'),
        ('soyabean-oil', 'oil'),
        ('kalojirar-oil', 'oil'),
        ('ghee', null)
    ) as expected(slug, parent_slug)
    left join public.categories as category
      on category.slug = expected.slug
    left join public.categories as parent
      on parent.id = category.parent_id
    where category.id is null
      or (
        expected.parent_slug is null
        and category.parent_id is not null
      )
      or (
        expected.parent_slug is not null
        and parent.slug is distinct from expected.parent_slug
      )
      or exists (
        select 1
        from public.categories as child
        where child.parent_id = category.id
      )
  ) then
    raise exception
      'The required leaf categories must exist before seeding sample products.';
  end if;
end;
$$;

insert into public.products (
  name,
  slug,
  category_id,
  price,
  offer_price,
  description,
  "usage",
  health_benefits,
  image_path,
  is_active,
  is_top_selling,
  is_premium
)
select
  sample.name,
  sample.slug,
  category.id,
  sample.price,
  sample.offer_price,
  null,
  null,
  null,
  null,
  false,
  sample.is_top_selling,
  sample.is_premium
from (
  values
    ('Almonds 250g', 'sample-almonds-250g', 'badam', 450.00, null, true, true),
    ('Almonds 500g', 'sample-almonds-500g', 'badam', 850.00, 799.00, true, true),
    ('Roasted Almonds 200g', 'sample-roasted-almonds-200g', 'badam', 390.00, null, false, false),
    ('Cashew Nuts 250g', 'sample-cashew-nuts-250g', 'badam', 650.00, null, false, true),
    ('Chia Seeds 250g', 'sample-chia-seeds-250g', 'seeds', 350.00, 320.00, true, true),
    ('Flax Seeds 250g', 'sample-flax-seeds-250g', 'seeds', 180.00, null, false, false),
    ('Pumpkin Seeds 200g', 'sample-pumpkin-seeds-200g', 'seeds', 320.00, null, false, true),
    ('Sunflower Seeds 200g', 'sample-sunflower-seeds-200g', 'seeds', 280.00, null, false, false),
    ('Mustard Oil 500ml', 'sample-mustard-oil-500ml', 'mustard-oil', 230.00, null, false, false),
    ('Mustard Oil 1L', 'sample-mustard-oil-1l', 'mustard-oil', 430.00, 399.00, true, false),
    ('Mustard Oil 2L', 'sample-mustard-oil-2l', 'mustard-oil', 820.00, null, false, false),
    ('Soyabean Oil 1L', 'sample-soyabean-oil-1l', 'soyabean-oil', 190.00, null, false, false),
    ('Soyabean Oil 2L', 'sample-soyabean-oil-2l', 'soyabean-oil', 375.00, null, true, false),
    ('Soyabean Oil 5L', 'sample-soyabean-oil-5l', 'soyabean-oil', 920.00, 880.00, false, false),
    ('Kalojira Oil 100ml', 'sample-kalojira-oil-100ml', 'kalojirar-oil', 260.00, null, false, true),
    ('Kalojira Oil 250ml', 'sample-kalojira-oil-250ml', 'kalojirar-oil', 600.00, null, false, true),
    ('Kalojira Oil 500ml', 'sample-kalojira-oil-500ml', 'kalojirar-oil', 1150.00, 1090.00, false, true),
    ('Cow Ghee 250g', 'sample-cow-ghee-250g', 'ghee', 520.00, null, false, true),
    ('Cow Ghee 500g', 'sample-cow-ghee-500g', 'ghee', 990.00, 930.00, true, true),
    ('Cow Ghee 1kg', 'sample-cow-ghee-1kg', 'ghee', 1900.00, null, false, true)
) as sample(name, slug, category_slug, price, offer_price, is_top_selling, is_premium)
join public.categories as category
  on category.slug = sample.category_slug
on conflict (slug) do nothing;

do $$
begin
  if (
    select count(*)
    from public.products
    where slug in (
      'sample-almonds-250g',
      'sample-almonds-500g',
      'sample-roasted-almonds-200g',
      'sample-cashew-nuts-250g',
      'sample-chia-seeds-250g',
      'sample-flax-seeds-250g',
      'sample-pumpkin-seeds-200g',
      'sample-sunflower-seeds-200g',
      'sample-mustard-oil-500ml',
      'sample-mustard-oil-1l',
      'sample-mustard-oil-2l',
      'sample-soyabean-oil-1l',
      'sample-soyabean-oil-2l',
      'sample-soyabean-oil-5l',
      'sample-kalojira-oil-100ml',
      'sample-kalojira-oil-250ml',
      'sample-kalojira-oil-500ml',
      'sample-cow-ghee-250g',
      'sample-cow-ghee-500g',
      'sample-cow-ghee-1kg'
    )
  ) < 20 then
    raise exception
      'Not all 20 sample products were created. Check for conflicting sample slugs.';
  end if;
end;
$$;

commit;
