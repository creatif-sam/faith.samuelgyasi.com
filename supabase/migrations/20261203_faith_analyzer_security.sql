-- Faith Analyzer: protect the tests and record attempts safely.
--
-- Before this migration, faith_tests, faith_test_questions and
-- faith_test_attempts had no row-level security, and the public site raised
-- the "attempts" counter by updating faith_tests directly from the browser.
-- That meant anyone holding the public (anon) key could edit or delete tests.
--
-- After it:
--   * visitors can read published tests and their questions, nothing else;
--   * only admins (profiles.role = 'admin') can create, edit or delete them;
--   * finishing a test goes through record_faith_test_take(), which checks
--     its input, logs the attempt and adds 1 to the counter in one step.
--
-- Safe to run more than once.

-- ── 1. Row-level security ────────────────────────────────────────────────

alter table public.faith_tests          enable row level security;
alter table public.faith_test_questions enable row level security;
alter table public.faith_test_attempts  enable row level security;

-- faith_tests
drop policy if exists "Public can view published faith tests" on public.faith_tests;
create policy "Public can view published faith tests"
  on public.faith_tests for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Admins can manage faith tests" on public.faith_tests;
create policy "Admins can manage faith tests"
  on public.faith_tests for all
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- faith_test_questions
drop policy if exists "Public can view questions of published tests" on public.faith_test_questions;
create policy "Public can view questions of published tests"
  on public.faith_test_questions for select
  to anon, authenticated
  using (exists (select 1 from public.faith_tests ft where ft.id = test_id and ft.published = true));

drop policy if exists "Admins can manage faith test questions" on public.faith_test_questions;
create policy "Admins can manage faith test questions"
  on public.faith_test_questions for all
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- faith_test_attempts: only admins read them; visitors add them through
-- record_faith_test_take() below, never directly.
drop policy if exists "Admins can view faith test attempts" on public.faith_test_attempts;
create policy "Admins can view faith test attempts"
  on public.faith_test_attempts for select
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- Policies above look up questions by test; make sure that's indexed.
create index if not exists idx_faith_test_questions_test_id on public.faith_test_questions (test_id);

-- ── 2. Recording a finished test ─────────────────────────────────────────
-- Runs with the owner's rights so visitors don't need write access to the
-- tables. It only ever touches a published test, validates the numbers, and
-- updates the counter atomically (no lost counts when two people finish at
-- once). p_score is null for reflection tests, which have no score.

create or replace function public.record_faith_test_take(
  p_test_id uuid,
  p_score integer default null,
  p_total integer default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.faith_tests where id = p_test_id and published = true) then
    raise exception 'Unknown or unpublished test';
  end if;

  if p_score is not null then
    if p_total is null or p_total < 1 or p_total > 200 or p_score < 0 or p_score > p_total then
      raise exception 'Invalid score';
    end if;
    insert into public.faith_test_attempts (test_id, score, total_questions)
    values (p_test_id, p_score, p_total);
  end if;

  update public.faith_tests
     set total_takes = coalesce(total_takes, 0) + 1
   where id = p_test_id;
end;
$$;

revoke all on function public.record_faith_test_take(uuid, integer, integer) from public;
grant execute on function public.record_faith_test_take(uuid, integer, integer) to anon, authenticated;

-- ── 3. Check ─────────────────────────────────────────────────────────────
-- Lists every policy now on these tables. Anything other than the five
-- policies created above (for example an old "allow all" policy added in the
-- dashboard) would keep the tables open, so review and drop it if present.
select tablename, policyname, cmd, roles
  from pg_policies
 where schemaname = 'public'
   and tablename in ('faith_tests', 'faith_test_questions', 'faith_test_attempts')
 order by tablename, policyname;
