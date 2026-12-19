begin;

insert into public.combo_deals
  (name, slug, description, image_path, combo_price, sort_order, is_active)
values
  (
    'Nut Lovers Combo',
    'nut-lovers-combo',
    'A satisfying mix of almonds, cashews, and roasted almonds.',
    '/combo-deals/demo-nut-lovers.svg',
    1349,
    1,
    true
  ),
  (
    'Seed Crunch Combo',
    'seed-crunch-combo',
    'Four crunchy seed favourites for your pantry.',
    '/combo-deals/demo-seed-crunch.svg',
    999,
    2,
    true
  ),
  (
    'Ghee Family Combo',
    'ghee-family-combo',
    'Two handy sizes of cow ghee for everyday family cooking.',
    '/combo-deals/demo-ghee-family.svg',
    2599,
    3,
    true
  ),
  (
    'Mustard Oil Family Pack',
    'mustard-oil-family-pack',
    'Three useful sizes of mustard oil in one value pack.',
    '/combo-deals/demo-mustard-oil.svg',
    1349,
    4,
    true
  ),
  (
    'Kitchen Oil Essentials',
    'kitchen-oil-essentials',
    'A practical combination of soyabean and mustard oil.',
    '/combo-deals/demo-kitchen-oils.svg',
    1359,
    5,
    true
  ),
  (
    'Black Seed Pantry Combo',
    'black-seed-pantry-combo',
    'Kalojira oil paired with chia and flax seeds.',
    '/combo-deals/demo-black-seed-pantry.svg',
    1449,
    6,
    true
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_path = excluded.image_path,
  combo_price = excluded.combo_price,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

delete from public.combo_deal_items as item
using public.combo_deals as deal
where item.combo_deal_id = deal.id
  and deal.slug in (
    'nut-lovers-combo',
    'seed-crunch-combo',
    'ghee-family-combo',
    'mustard-oil-family-pack',
    'kitchen-oil-essentials',
    'black-seed-pantry-combo'
  );

insert into public.combo_deal_items
  (combo_deal_id, product_id, quantity, sort_order)
select deal.id, seed.product_id::uuid, seed.quantity, seed.sort_order
from (
  values
    ('nut-lovers-combo', '40c1d6ca-0384-4f5f-9e6d-5185df9b149c', 1, 1),
    ('nut-lovers-combo', '5ef5f16b-9653-4cea-98bc-db7f73869491', 1, 2),
    ('nut-lovers-combo', '51dc4ada-b124-4bf3-a985-df70b9f0694f', 1, 3),
    ('seed-crunch-combo', 'b76f9d7e-424a-492e-8ba6-3b0b5a15dac3', 1, 1),
    ('seed-crunch-combo', '60e5bff0-68e2-4ee0-b07c-7e5ad2732d90', 1, 2),
    ('seed-crunch-combo', '41c14e3d-b8dc-43d6-9c3f-95c4ab685a53', 1, 3),
    ('seed-crunch-combo', '9204ebff-5168-46da-8c0b-9993f77ffbca', 1, 4),
    ('ghee-family-combo', '792205a3-d8a9-4e16-9dcb-a4f987bfdf1d', 1, 1),
    ('ghee-family-combo', '745d08e7-f7d4-4400-8142-a81c0886d7b2', 1, 2),
    ('mustard-oil-family-pack', 'ef509365-89e3-4ed7-95ee-e3572ff4b333', 1, 1),
    ('mustard-oil-family-pack', 'eb854b68-afe5-4004-9166-237ca6bfe711', 1, 2),
    ('mustard-oil-family-pack', '176f19f4-6756-4a04-b255-9312a9371ebb', 1, 3),
    ('kitchen-oil-essentials', '7ea2d8cf-b85d-491f-8c46-e76bcc730d71', 1, 1),
    ('kitchen-oil-essentials', 'eb854b68-afe5-4004-9166-237ca6bfe711', 1, 2),
    ('kitchen-oil-essentials', 'e28b3ff7-8011-4345-9c51-db4b8dde4086', 1, 3),
    ('black-seed-pantry-combo', 'c70ee096-e8cf-4a41-8217-7da7b7f619d5', 1, 1),
    ('black-seed-pantry-combo', 'b76f9d7e-424a-492e-8ba6-3b0b5a15dac3', 1, 2),
    ('black-seed-pantry-combo', '60e5bff0-68e2-4ee0-b07c-7e5ad2732d90', 1, 3)
) as seed(slug, product_id, quantity, sort_order)
join public.combo_deals as deal on deal.slug = seed.slug
on conflict (combo_deal_id, product_id) do update set
  quantity = excluded.quantity,
  sort_order = excluded.sort_order;

comment on column public.combo_deals.image_path is
  'Object path in combo-deal-images, or a local /combo-deals/demo-*.svg asset for seeded demo deals.';

commit;
