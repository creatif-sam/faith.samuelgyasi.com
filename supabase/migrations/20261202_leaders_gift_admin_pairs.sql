-- Let the organizer (admins only) see who drew whom, for tracking.
-- Run after 20261201_leaders_gift.sql. Safe to re-run.
--
-- The pairings table still has no RLS policies: leaders and the public can
-- never read it. Admins read it only through this function.

create or replace function public.leaders_gift_pairs(p_event_id uuid)
returns table (giver text, receiver text, drawn_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin') then
    raise exception 'Only admins can view the pairings';
  end if;

  return query
  select g.name, r.name, a.created_at
  from public.leaders_gift_assignments a
  join public.leaders_gift_participants g on g.id = a.giver_id
  join public.leaders_gift_participants r on r.id = a.receiver_id
  where a.event_id = p_event_id
  order by a.created_at;
end;
$$;

revoke execute on function public.leaders_gift_pairs(uuid) from public, anon, authenticated;
grant execute on function public.leaders_gift_pairs(uuid) to authenticated;
