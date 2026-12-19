create table public.home_slider_slides (
  position smallint primary key check (position between 1 and 3),
  image_path text not null check (
    length(btrim(image_path)) > 0
    and image_path !~ '^(https?:)?//'
  ),
  alt_text text not null check (length(btrim(alt_text)) between 1 and 250),
  target_type text not null check (target_type in ('category', 'product')),
  target_slug text not null check (
    target_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.home_side_promotion (
  slot smallint primary key default 1 check (slot = 1),
  image_path text not null check (
    length(btrim(image_path)) > 0
    and image_path !~ '^(https?:)?//'
  ),
  alt_text text not null check (length(btrim(alt_text)) between 1 and 250),
  target_type text not null check (target_type in ('category', 'product')),
  target_slug text not null check (
    target_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_home_promotion_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_home_slider_slides_updated_at
before update on public.home_slider_slides
for each row execute function public.set_home_promotion_updated_at();

create trigger set_home_side_promotion_updated_at
before update on public.home_side_promotion
for each row execute function public.set_home_promotion_updated_at();

alter table public.home_slider_slides enable row level security;
alter table public.home_side_promotion enable row level security;

grant select on public.home_slider_slides, public.home_side_promotion
to anon, authenticated;
grant insert, update, delete on public.home_slider_slides, public.home_side_promotion
to authenticated;

create policy "Public can read active homepage slides"
on public.home_slider_slides
for select
to anon, authenticated
using (is_active);

create policy "Staff can manage homepage slides"
on public.home_slider_slides
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

create policy "Public can read active side promotion"
on public.home_side_promotion
for select
to anon, authenticated
using (is_active);

create policy "Staff can manage side promotion"
on public.home_side_promotion
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'homepage-promotions',
  'homepage-promotions',
  true,
  array['image/avif', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Staff can upload homepage promotion images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'homepage-promotions'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

create policy "Staff can update homepage promotion images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'homepage-promotions'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
)
with check (
  bucket_id = 'homepage-promotions'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);

create policy "Staff can delete homepage promotion images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'homepage-promotions'
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
);
