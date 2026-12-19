begin;

alter table public.categories
  add column image_path text,
  add constraint categories_image_path_valid
    check (
      image_path is null
      or (
        length(btrim(image_path)) > 0
        and position('..' in image_path) = 0
        and left(image_path, 1) <> '/'
      )
    );

insert into storage.buckets (
  id,
  name,
  public,
  allowed_mime_types
)
values (
  'category-images',
  'category-images',
  true,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Staff can upload category images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'category-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

create policy "Staff can update category images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'category-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
)
with check (
  bucket_id = 'category-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

create policy "Staff can delete category images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'category-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

comment on column public.categories.image_path is
  'Optional path to the category image in the public category-images Storage bucket.';

commit;
