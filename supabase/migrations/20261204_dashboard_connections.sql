-- Connect the member dashboard and the admin dashboard.
--
-- The code for both dashboards reads and writes three tables that do not
-- exist in the database yet:
--   * spiritual_habits / habit_logs: members create habits and tick them off;
--     the admin sees them in "Participant Habits" and in a disciple's progress.
--   * admin_notifications: the bell in the admin topbar.
--
-- After this migration:
--   * members manage only their own habits and check-ins; admins can read all;
--   * the admin bell fills itself: a database trigger adds a notification when
--     someone sends feedback, a prayer request, a contact message, a blog
--     comment or an event registration, and when a member replies to a
--     message the admin sent from the dashboard;
--   * only admins (profiles.role = 'admin') can read or clear notifications.
--     Nobody inserts them directly: only the triggers below do.
--
-- Safe to run more than once.

-- ── 1. Spiritual habits ──────────────────────────────────────────────────

create table if not exists public.spiritual_habits (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users (id) on delete cascade,
  name        text        not null,
  description text,
  icon        text        not null default 'heart',
  color       text        not null default '#4a5cc4',
  frequency   text        not null default 'daily' check (frequency in ('daily', 'weekly')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id          uuid        primary key default gen_random_uuid(),
  habit_id    uuid        not null references public.spiritual_habits (id) on delete cascade,
  user_id     uuid        not null references auth.users (id) on delete cascade,
  logged_date date        not null,
  note        text,
  created_at  timestamptz not null default now(),
  unique (habit_id, logged_date)
);

create index if not exists idx_spiritual_habits_user on public.spiritual_habits (user_id, created_at);
create index if not exists idx_habit_logs_user_date  on public.habit_logs (user_id, logged_date desc);

alter table public.spiritual_habits enable row level security;
alter table public.habit_logs       enable row level security;

drop policy if exists "Members manage their own habits" on public.spiritual_habits;
create policy "Members manage their own habits"
  on public.spiritual_habits for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Admins can view all habits" on public.spiritual_habits;
create policy "Admins can view all habits"
  on public.spiritual_habits for select
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- A check-in must belong to the member and to one of the member's own habits.
drop policy if exists "Members manage their own habit logs" on public.habit_logs;
create policy "Members manage their own habit logs"
  on public.habit_logs for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.spiritual_habits h where h.id = habit_id and h.user_id = (select auth.uid()))
  );

drop policy if exists "Admins can view all habit logs" on public.habit_logs;
create policy "Admins can view all habit logs"
  on public.habit_logs for select
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- ── 2. Admin notifications ───────────────────────────────────────────────

create table if not exists public.admin_notifications (
  id           uuid        primary key default gen_random_uuid(),
  source_table text        not null,
  source_id    text,
  kind         text        not null,
  title        text        not null,
  body         text,
  read         boolean     not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists idx_admin_notifications_created on public.admin_notifications (created_at desc);

alter table public.admin_notifications enable row level security;

drop policy if exists "Admins can view notifications" on public.admin_notifications;
create policy "Admins can view notifications"
  on public.admin_notifications for select
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

drop policy if exists "Admins can mark notifications read" on public.admin_notifications;
create policy "Admins can mark notifications read"
  on public.admin_notifications for update
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

drop policy if exists "Admins can delete notifications" on public.admin_notifications;
create policy "Admins can delete notifications"
  on public.admin_notifications for delete
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- No insert policy: notifications are only written by the trigger function
-- below, which runs with its owner's rights.

-- ── 3. Triggers that fill the bell ───────────────────────────────────────

create or replace function public.push_admin_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind  text;
  v_title text;
  v_body  text;
  v_name  text;
begin
  case tg_table_name
    when 'feedback' then
      v_kind  := 'feedback';
      v_title := case when new.type = 'bug' then 'New bug report' else 'New idea' end;
      v_body  := left(new.message, 200);
    when 'prayer_submissions' then
      v_kind  := 'prayer';
      v_title := case when new.is_urgent then 'Urgent prayer request from ' else 'Prayer request from ' end || coalesce(new.name, 'someone');
      v_body  := left(new.prayer_topic, 200);
    when 'contact_messages' then
      v_kind  := 'message';
      v_title := 'New message from ' || coalesce(new.name, 'someone');
      v_body  := left(coalesce(nullif(new.subject, ''), new.message), 200);
    when 'blog_comments' then
      v_kind  := 'comment';
      v_title := coalesce(new.commenter_name, 'Someone') || ' left a comment';
      v_body  := left(new.comment_text, 200);
    when 'event_registrations' then
      v_kind  := 'event-registration';
      select e.title into v_name from public.upcoming_events e where e.id = new.event_id;
      v_title := coalesce(new.name, 'Someone') || ' registered' || coalesce(' for ' || v_name, '');
      v_body  := new.email;
    when 'user_notifications' then
      -- Only when a member answers a message the admin sent.
      if new.reply is null or new.reply is not distinct from old.reply then
        return new;
      end if;
      select p.full_name into v_name from public.profiles p where p.id = new.user_id;
      v_kind  := 'user-reply';
      v_title := coalesce(nullif(v_name, ''), 'A member') || ' replied to “' || left(new.title, 60) || '”';
      v_body  := left(new.reply, 200);
    else
      return new;
  end case;

  insert into public.admin_notifications (source_table, source_id, kind, title, body)
  values (tg_table_name, new.id::text, v_kind, v_title, v_body);
  return new;
exception when others then
  -- A notification must never stop the visitor's own action from saving.
  raise warning 'push_admin_notification (%): %', tg_table_name, sqlerrm;
  return new;
end;
$$;

revoke all on function public.push_admin_notification() from public, anon, authenticated;

drop trigger if exists trg_notify_admin on public.feedback;
create trigger trg_notify_admin after insert on public.feedback
  for each row execute function public.push_admin_notification();

drop trigger if exists trg_notify_admin on public.prayer_submissions;
create trigger trg_notify_admin after insert on public.prayer_submissions
  for each row execute function public.push_admin_notification();

drop trigger if exists trg_notify_admin on public.contact_messages;
create trigger trg_notify_admin after insert on public.contact_messages
  for each row execute function public.push_admin_notification();

drop trigger if exists trg_notify_admin on public.blog_comments;
create trigger trg_notify_admin after insert on public.blog_comments
  for each row execute function public.push_admin_notification();

drop trigger if exists trg_notify_admin on public.event_registrations;
create trigger trg_notify_admin after insert on public.event_registrations
  for each row execute function public.push_admin_notification();

drop trigger if exists trg_notify_admin on public.user_notifications;
create trigger trg_notify_admin after update of reply on public.user_notifications
  for each row execute function public.push_admin_notification();
