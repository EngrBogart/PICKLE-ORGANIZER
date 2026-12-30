-- Each organizer sees only the sessions saved under their own account. An organizer with sees_all sees and can change everyone's.

alter table public.organizers
  add column name text not null default '' check (length(name) <= 60),
  add column sees_all boolean not null default false;
update public.organizers o set name = split_part(u.email, '@', 1) from auth.users u where u.id = o.user_id;

create function private.sees_all() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.organizers where user_id = (select auth.uid()) and sees_all) $$;
revoke all on function private.sees_all() from public, anon;
grant execute on function private.sees_all() to authenticated;

-- Names of the others, to show who made a session.
create policy "see every organizer" on public.organizers
  for select to authenticated using ((select private.sees_all()));

-- The account that first saved the session. Nobody can set or change it from the app. Sessions from before
-- this migration, and those of a deleted account, have no owner: only sees_all shows them.
alter table public.tournaments add column owner uuid references auth.users (id) on delete set null;
alter table public.tournaments alter column owner set default auth.uid();
create index tournaments_owner on public.tournaments (owner);

drop policy "organizers read" on public.tournaments;
drop policy "organizers add" on public.tournaments;
drop policy "organizers change" on public.tournaments;
create policy "read own, or all" on public.tournaments for select to authenticated
  using ((owner = (select auth.uid()) and (select private.is_organizer())) or (select private.sees_all()));
create policy "add own" on public.tournaments for insert to authenticated
  with check (owner = (select auth.uid()) and (select private.is_organizer()));
create policy "change own, or all" on public.tournaments for update to authenticated
  using ((owner = (select auth.uid()) and (select private.is_organizer())) or (select private.sees_all()))
  with check ((owner = (select auth.uid()) and (select private.is_organizer())) or (select private.sees_all()));

-- Share links follow the session: whoever may see it may turn its links on and off.
drop policy "organizers manage links" on public.share_links;
create policy "links of sessions you can see" on public.share_links for all to authenticated
  using (exists (select 1 from public.tournaments t where t.id = tournament_id))
  with check (exists (select 1 from public.tournaments t where t.id = tournament_id));
