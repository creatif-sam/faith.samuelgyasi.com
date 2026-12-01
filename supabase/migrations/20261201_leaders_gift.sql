-- Leaders' Christmas gift exchange ("Secret Santa") at /leaders-gift.
--
-- Flow:
--   * The admin adds the leaders' names at /leaders-gift/manage.
--   * Each leader opens /leaders-gift, types their name, sees a row of closed
--     gift boxes and picks one. The box reveals the leader they'll give a
--     gift to, then they press "Done" (so one device can be passed around).
--
-- Guarantees:
--   * Nobody can get themselves.
--   * Nobody is ever left with only their own name: when only two leaders
--     are left to draw, the pick is steered so the last one can't be stuck.
--   * Each leader draws once. Their result is shown only at that moment.
--   * Anonymous: the pairings table has RLS on and NO policies — not even for
--     admins. It's only touched by the SECURITY DEFINER functions below. The
--     admin can see who has participated (drawn_at), never who drew whom.
--
-- Safe to re-run (also upgrades the earlier "personal link" version).

-- ─────────────────────────────────────────────────────────────────────────
-- Tables
-- ─────────────────────────────────────────────────────────────────────────

create table if not exists public.leaders_gift_events (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Leaders'' Christmas Gift Exchange',
  budget text,
  exchange_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.leaders_gift_participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.leaders_gift_events(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 80),
  drawn_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.leaders_gift_assignments (
  giver_id uuid primary key references public.leaders_gift_participants(id) on delete cascade,
  receiver_id uuid not null unique references public.leaders_gift_participants(id) on delete cascade,
  event_id uuid not null references public.leaders_gift_events(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Upgrade from the earlier "personal link" version, if it was applied.
-- (Old policies reference events.drawn_at, so drop them before the column.)
drop policy if exists "Admins can add leaders gift participants before the draw" on public.leaders_gift_participants;
drop policy if exists "Admins can remove leaders gift participants before the draw" on public.leaders_gift_participants;
alter table public.leaders_gift_events drop column if exists drawn_at;
alter table public.leaders_gift_participants drop column if exists token;
alter table public.leaders_gift_participants drop column if exists revealed_at;
alter table public.leaders_gift_participants add column if not exists drawn_at timestamptz;
alter table public.leaders_gift_assignments add column if not exists created_at timestamptz not null default now();
drop function if exists public.leaders_gift_lookup(text);
drop function if exists public.leaders_gift_reveal(text);
drop function if exists public.leaders_gift_draw(uuid);

-- Clear any pairings left over from the old version (whose givers aren't
-- marked as having drawn). With the functions below this never matches.
delete from public.leaders_gift_assignments a
where not exists (
  select 1 from public.leaders_gift_participants p
  where p.id = a.giver_id and p.drawn_at is not null
);

create unique index if not exists leaders_gift_participants_event_name_key
  on public.leaders_gift_participants (event_id, lower(btrim(name)));

create index if not exists leaders_gift_assignments_event_id_idx
  on public.leaders_gift_assignments (event_id);

alter table public.leaders_gift_events enable row level security;
alter table public.leaders_gift_participants enable row level security;
alter table public.leaders_gift_assignments enable row level security;
-- (no policies on leaders_gift_assignments on purpose)

-- ─────────────────────────────────────────────────────────────────────────
-- Admin policies (events + names). Pairings are never exposed.
-- ─────────────────────────────────────────────────────────────────────────

drop policy if exists "Admins can manage leaders gift events" on public.leaders_gift_events;
create policy "Admins can manage leaders gift events"
  on public.leaders_gift_events for all
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

drop policy if exists "Admins can view leaders gift participants" on public.leaders_gift_participants;
create policy "Admins can view leaders gift participants"
  on public.leaders_gift_participants for select
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

drop policy if exists "Admins can add leaders gift participants before the draw" on public.leaders_gift_participants;
drop policy if exists "Admins can add leaders gift participants" on public.leaders_gift_participants;
create policy "Admins can add leaders gift participants"
  on public.leaders_gift_participants for insert
  to authenticated
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- Removing a name goes through leaders_gift_remove() (it must check the
-- pairings table, which policies can't see), so no delete policy.
drop policy if exists "Admins can remove leaders gift participants before the draw" on public.leaders_gift_participants;

-- ─────────────────────────────────────────────────────────────────────────
-- Public functions (the /leaders-gift page, no login needed)
-- ─────────────────────────────────────────────────────────────────────────

-- The current exchange (the latest one) and the names that haven't drawn
-- yet, for the name picker.
create or replace function public.leaders_gift_current()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'event_id', e.id,
    'title', e.title,
    'budget', e.budget,
    'exchange_date', e.exchange_date,
    'names', coalesce((
      select jsonb_agg(p.name order by lower(p.name))
      from public.leaders_gift_participants p
      where p.event_id = e.id and p.drawn_at is null
    ), '[]'::jsonb)
  )
  from public.leaders_gift_events e
  order by e.created_at desc
  limit 1;
$$;

-- Can this name draw? Returns status + how many boxes to show.
--   status: 'ok' | 'not_found' | 'already_drawn' | 'too_few'
create or replace function public.leaders_gift_check(p_event_id uuid, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_p public.leaders_gift_participants;
  v_total int;
  v_boxes int;
begin
  select * into v_p
  from public.leaders_gift_participants
  where event_id = p_event_id and lower(btrim(name)) = lower(btrim(p_name));

  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  if v_p.drawn_at is not null then
    return jsonb_build_object('status', 'already_drawn');
  end if;

  select count(*) into v_total from public.leaders_gift_participants where event_id = p_event_id;
  if v_total < 3 then
    return jsonb_build_object('status', 'too_few');
  end if;

  -- Names not yet given to anyone, minus themselves.
  select count(*) into v_boxes
  from public.leaders_gift_participants r
  where r.event_id = p_event_id
    and r.id <> v_p.id
    and not exists (select 1 from public.leaders_gift_assignments a where a.receiver_id = r.id);

  return jsonb_build_object('status', 'ok', 'name', v_p.name, 'boxes', v_boxes);
end;
$$;

-- Draw a name for this leader. The box they tapped is just the ritual —
-- the name is chosen here, at random, among the safe options.
create or replace function public.leaders_gift_pick(p_event_id uuid, p_name text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_p public.leaders_gift_participants;
  v_last_giver uuid;
  v_receiver public.leaders_gift_participants;
  v_total int;
begin
  -- One draw at a time per exchange, so two people can't grab the same name.
  perform 1 from public.leaders_gift_events where id = p_event_id for update;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  select * into v_p
  from public.leaders_gift_participants
  where event_id = p_event_id and lower(btrim(name)) = lower(btrim(p_name));

  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  if v_p.drawn_at is not null then
    return jsonb_build_object('status', 'already_drawn');
  end if;

  select count(*) into v_total from public.leaders_gift_participants where event_id = p_event_id;
  if v_total < 3 then
    return jsonb_build_object('status', 'too_few');
  end if;

  -- If, after this draw, exactly one leader would be left to draw and their
  -- own name would be the only one left, they'd be stuck. Prevent it by
  -- giving that last leader's name to this person now.
  if (
    select count(*) from public.leaders_gift_participants
    where event_id = p_event_id and drawn_at is null and id <> v_p.id
  ) = 1 then
    select id into v_last_giver
    from public.leaders_gift_participants
    where event_id = p_event_id and drawn_at is null and id <> v_p.id;

    select * into v_receiver
    from public.leaders_gift_participants r
    where r.id = v_last_giver
      and not exists (select 1 from public.leaders_gift_assignments a where a.receiver_id = r.id);
  end if;

  if v_receiver.id is null then
    select * into v_receiver
    from public.leaders_gift_participants r
    where r.event_id = p_event_id
      and r.id <> v_p.id
      and not exists (select 1 from public.leaders_gift_assignments a where a.receiver_id = r.id)
    order by gen_random_uuid()
    limit 1;
  end if;

  if v_receiver.id is null then
    return jsonb_build_object('status', 'none_left');
  end if;

  insert into public.leaders_gift_assignments (giver_id, receiver_id, event_id)
  values (v_p.id, v_receiver.id, p_event_id);

  update public.leaders_gift_participants set drawn_at = now() where id = v_p.id;

  return jsonb_build_object('status', 'ok', 'recipient', v_receiver.name);
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- Admin functions
-- ─────────────────────────────────────────────────────────────────────────

-- Remove a name. Refused once that person has drawn or been drawn, since
-- that would leave someone without a gift partner.
create or replace function public.leaders_gift_remove(p_participant_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin') then
    raise exception 'Only admins can remove names';
  end if;

  if exists (
    select 1 from public.leaders_gift_assignments
    where giver_id = p_participant_id or receiver_id = p_participant_id
  ) then
    raise exception 'This person is already part of the draw. Use "Reset all" to remove them.';
  end if;

  delete from public.leaders_gift_participants where id = p_participant_id;
end;
$$;

-- Let one leader draw again (e.g. they forgot the name, or someone drew in
-- their place). Their previous name goes back into the boxes.
create or replace function public.leaders_gift_redo(p_participant_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_event uuid;
begin
  if not exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin') then
    raise exception 'Only admins can do this';
  end if;

  select event_id into v_event from public.leaders_gift_participants where id = p_participant_id;
  perform 1 from public.leaders_gift_events where id = v_event for update;

  delete from public.leaders_gift_assignments where giver_id = p_participant_id;
  update public.leaders_gift_participants set drawn_at = null where id = p_participant_id;
end;
$$;

-- Erase every draw for this exchange. Names stay.
create or replace function public.leaders_gift_reset(p_event_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin') then
    raise exception 'Only admins can reset the draw';
  end if;

  perform 1 from public.leaders_gift_events where id = p_event_id for update;

  delete from public.leaders_gift_assignments where event_id = p_event_id;
  update public.leaders_gift_participants set drawn_at = null where event_id = p_event_id;
end;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- Permissions. Supabase grants new functions to anon/authenticated by
-- default, so revoke everything and grant back only what's needed.
-- ─────────────────────────────────────────────────────────────────────────

revoke execute on function public.leaders_gift_current() from public, anon, authenticated;
revoke execute on function public.leaders_gift_check(uuid, text) from public, anon, authenticated;
revoke execute on function public.leaders_gift_pick(uuid, text) from public, anon, authenticated;
revoke execute on function public.leaders_gift_remove(uuid) from public, anon, authenticated;
revoke execute on function public.leaders_gift_redo(uuid) from public, anon, authenticated;
revoke execute on function public.leaders_gift_reset(uuid) from public, anon, authenticated;

grant execute on function public.leaders_gift_current() to anon, authenticated;
grant execute on function public.leaders_gift_check(uuid, text) to anon, authenticated;
grant execute on function public.leaders_gift_pick(uuid, text) to anon, authenticated;
grant execute on function public.leaders_gift_remove(uuid) to authenticated;
grant execute on function public.leaders_gift_redo(uuid) to authenticated;
grant execute on function public.leaders_gift_reset(uuid) to authenticated;
