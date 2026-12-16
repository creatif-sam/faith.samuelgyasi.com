-- Homepage hero photos, managed from the dashboard (Site pages → Hero Photos).
-- Safe to run more than once. Run it in the Supabase SQL editor.

-- ─── The photos ─────────────────────────────────────────────────────────────
create table if not exists public.hero_slides (
  id         uuid primary key default gen_random_uuid(),
  image_url  text not null,
  alt_en     text,
  alt_fr     text,
  -- which part of the photo stays in view when the screen crops it (percent)
  pos_x      smallint not null default 50 check (pos_x between 0 and 100),
  pos_y      smallint not null default 40 check (pos_y between 0 and 100),
  sort_order integer not null default 0,
  published  boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.hero_slides enable row level security;
grant select on public.hero_slides to anon;
grant select, insert, update, delete on public.hero_slides to authenticated;

drop policy if exists "hero_slides_read_published" on public.hero_slides;
drop policy if exists "hero_slides_admin_all"      on public.hero_slides;
create policy "hero_slides_read_published" on public.hero_slides
  for select to anon, authenticated
  using (published);
create policy "hero_slides_admin_all" on public.hero_slides
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Start with the three photos already on the site (only if the table is empty).
insert into public.hero_slides (image_url, alt_en, alt_fr, pos_x, pos_y, sort_order)
select v.* from (values
  ('/hero-image-1.jpg', 'Samuel preaching to a full church', 'Samuel prêchant devant une église pleine', 57::smallint, 40::smallint, 1),
  ('/hero-image-2.jpg', 'Samuel on stage with two men, mid-message', 'Samuel sur l''estrade avec deux hommes, en plein message', 52::smallint, 30::smallint, 2),
  ('/hero-image-3.jpg', 'Samuel speaking to the congregation from the pulpit', 'Samuel s''adressant à l''assemblée depuis la chaire', 24::smallint, 40::smallint, 3)
) as v
where not exists (select 1 from public.hero_slides);


-- ─── Where uploaded photos are stored ───────────────────────────────────────
-- Anyone can view the photos; only admins can add, change or delete them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hero-images', 'hero-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "hero_images_admin_all" on storage.objects;
create policy "hero_images_admin_all" on storage.objects
  for all to authenticated
  using (bucket_id = 'hero-images' and (select public.is_admin()))
  with check (bucket_id = 'hero-images' and (select public.is_admin()));


-- Make the new table visible to the API straight away.
notify pgrst, 'reload schema';
