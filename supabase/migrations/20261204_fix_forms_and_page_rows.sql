-- Fixes for forms and admin tabs that weren't connected.
-- Safe to run more than once. Run it in the Supabase SQL editor.

-- ─── 1 & 4. Credo and My Story: keep the longer row in each ─────────────────
-- Each table held two rows. The page and the admin editor now both use the
-- newest row (the longer one); this removes the short leftover.
delete from public.my_story      where id = '7780375b-14a4-49fc-823e-43907063d2b5'; -- "My Story" (126 characters)
delete from public.credo_content where id = 'aee5dfa8-845a-4cd8-9885-145b0de31db3'; -- "What I Believe" (84 characters)


-- ─── 2. contact_messages: the "Request a blog topic" form ───────────────────
-- Visitors, signed in or not, can send a message. Only admins can read,
-- mark as read or delete (before, any signed-in user could read them all).
alter table public.contact_messages enable row level security;

drop policy if exists "anon_insert_contact" on public.contact_messages;
drop policy if exists "admin_all_contact"   on public.contact_messages;
drop policy if exists "contact_insert_anyone" on public.contact_messages;
drop policy if exists "contact_admin_all"     on public.contact_messages;

create policy "contact_insert_anyone" on public.contact_messages
  for insert to anon, authenticated
  with check (true);

create policy "contact_admin_all" on public.contact_messages
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- ─── 5. notify_requests: "Notify me" on the Upcoming page ──────────────────
create table if not exists public.notify_requests (
  id         uuid primary key default gen_random_uuid(),
  name       text,
  email      text not null,
  source     text not null default 'upcoming',
  created_at timestamptz not null default now()
);
create index if not exists notify_requests_created_at_idx on public.notify_requests (created_at desc);

alter table public.notify_requests enable row level security;
drop policy if exists "notify_insert_anyone" on public.notify_requests;
drop policy if exists "notify_admin_all"     on public.notify_requests;
create policy "notify_insert_anyone" on public.notify_requests
  for insert to anon, authenticated
  with check (true);
create policy "notify_admin_all" on public.notify_requests
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- ─── 6. reservation_requests: "Reserve a spot" on the Upcoming page ─────────
create table if not exists public.reservation_requests (
  id         uuid primary key default gen_random_uuid(),
  type       text not null default 'intervention'
             check (type in ('intervention', 'masterclass', 'session', 'podcast')),
  name       text,
  email      text not null,
  message    text,
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists reservation_requests_created_at_idx on public.reservation_requests (created_at desc);

alter table public.reservation_requests enable row level security;
drop policy if exists "reservation_insert_anyone" on public.reservation_requests;
drop policy if exists "reservation_admin_all"     on public.reservation_requests;
create policy "reservation_insert_anyone" on public.reservation_requests
  for insert to anon, authenticated
  with check (true);
create policy "reservation_admin_all" on public.reservation_requests
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- Make the new tables visible to the API straight away.
notify pgrst, 'reload schema';
