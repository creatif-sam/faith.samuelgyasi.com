-- Seed the 2026 leaders' gift exchange with the 13 leaders.
-- Run AFTER 20261201_leaders_gift.sql. Safe to re-run: it reuses the current
-- exchange if one exists and skips names that are already on the list.
--
-- Leaders type only their first name on /leaders-gift (e.g. "Samuel");
-- the reveal shows the full name with the title (e.g. "Frère Samuel").

with ev as (
  insert into public.leaders_gift_events (title)
  select 'Échange de cadeaux de Noël des leaders 2026'
  where not exists (select 1 from public.leaders_gift_events)
  returning id
),
current_event as (
  select id from ev
  union all
  select id from (
    select id from public.leaders_gift_events order by created_at desc limit 1
  ) latest
  where not exists (select 1 from ev)
)
insert into public.leaders_gift_participants (event_id, name)
select current_event.id, n.name
from current_event
cross join (values
  ('Frère Sadia'),
  ('Soeur Aude'),
  ('Frère Dior'),
  ('Soeur Pamela'),
  ('Frère Samuel'),
  ('Frère Gervais'),
  ('Frère Glody'),
  ('Frère Herman'),
  ('Soeur Michele'),
  ('Frère Josué'),
  ('Pasteur Camille'),
  ('Pasteur Jessica'),
  ('Frère Albert')
) as n(name)
on conflict (event_id, lower(btrim(name))) do nothing;
