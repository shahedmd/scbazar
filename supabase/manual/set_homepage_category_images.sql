begin;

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
    raise exception
      'Category images were not fully assigned. Confirm the three main categories exist and the category image migration has been applied.';
  end if;
end;
$$;

commit;
