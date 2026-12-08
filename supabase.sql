-- Supabase → SQL Editor හි වරක් ධාවනය කරන්න
create table public.game_results (
  id                 bigint generated always as identity primary key,
  session_id         uuid        not null unique,
  student_name       text        not null check (char_length(student_name) between 1 and 40),
  tests_planned      integer     not null check (tests_planned between 1 and 100),
  tests_faced        integer     not null check (tests_faced between 0 and tests_planned),
  tests_passed       integer     not null check (tests_passed between 0 and tests_faced),
  duration_seconds   integer     not null check (duration_seconds >= 0),
  time_limit_seconds integer     not null,
  time_exceeded      boolean     not null,
  competency         text        not null check (char_length(competency) <= 100),
  details            jsonb       not null check (pg_column_size(details) < 50000),
  created_at         timestamptz not null default now()
);

-- Web page එකට එකතු කිරීම පමණයි; කියවීම, වෙනස් කිරීම, මැකීම බැහැ
alter table public.game_results enable row level security;
revoke all on public.game_results from anon;
grant insert on public.game_results to anon;
create policy "insert only" on public.game_results for insert to anon with check (true);
