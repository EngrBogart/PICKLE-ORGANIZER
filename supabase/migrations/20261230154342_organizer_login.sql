-- Online storage for the app: only people listed in public.organizers can see or change anything.

create table public.organizers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.organizers enable row level security;
revoke all on public.organizers from anon, authenticated;
grant select on public.organizers to authenticated;
create policy "see your own organizer entry" on public.organizers
  for select to authenticated using (user_id = (select auth.uid()));

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
create function private.is_organizer() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.organizers where user_id = (select auth.uid())) $$;
revoke all on function private.is_organizer() from public, anon;
grant execute on function private.is_organizer() to authenticated;

-- One row per session (tournament or open play). `data` is the session as the app saves it; json, not jsonb,
-- because the app compares the text to see what changed. `version` stops one device overwriting another.
create table public.tournaments (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  data json,
  version integer not null default 1,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  check (case when deleted then data is null else data is not null and octet_length(data::text) < 3000000 end)
);
alter table public.tournaments enable row level security;
revoke all on public.tournaments from anon, authenticated;
grant select, insert (id, data), update (data, deleted) on public.tournaments to authenticated;
create policy "organizers read" on public.tournaments
  for select to authenticated using ((select private.is_organizer()));
create policy "organizers add" on public.tournaments
  for insert to authenticated with check ((select private.is_organizer()));
create policy "organizers change" on public.tournaments
  for update to authenticated using ((select private.is_organizer())) with check ((select private.is_organizer()));

create function private.stamp_tournament() returns trigger
  language plpgsql set search_path = ''
  as $$ begin new.version := old.version + 1; new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
create trigger stamp_tournament before update on public.tournaments
  for each row execute function private.stamp_tournament();
