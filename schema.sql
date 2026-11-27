-- Wklej cały plik w Supabase: SQL Editor -> New query -> Run.
create table if not exists public.game_rooms (
  code text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.game_rooms enable row level security;
-- Celowo brak polityk anon/authenticated. Dostęp do tabeli ma wyłącznie backend
-- Netlify używający SUPABASE_SERVICE_ROLE_KEY. Nie umieszczaj service role w frontendzie.
revoke all on table public.game_rooms from anon, authenticated;
grant all on table public.game_rooms to service_role;
