begin;

alter table public.products
  add column image_path text,
  add constraint products_image_path_valid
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
  'product-images',
  'product-images',
  true,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Staff can upload product images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

create policy "Staff can update product images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'product-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
)
with check (
  bucket_id = 'product-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

create policy "Staff can delete product images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'product-images'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

comment on column public.products.image_path is
  'Optional object path in the public product-images Storage bucket.';

commit;
