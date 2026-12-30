-- Links for people without an account: one to watch a session, one to enter its scores.
-- The link's key is the only thing that gives access. Without a key, anon can read and change nothing.

create table public.share_links (
  tournament_id text primary key references public.tournaments (id) on delete cascade,
  view_key text not null unique check (view_key ~ '^[0-9a-f]{32}$'),
  score_key text unique check (score_key ~ '^[0-9a-f]{32}$'),
  created_at timestamptz not null default now(),
  check (score_key is distinct from view_key)
);
alter table public.share_links enable row level security;
revoke all on public.share_links from anon, authenticated;
grant select, delete, insert (tournament_id, view_key, score_key), update (score_key) on public.share_links to authenticated;
create policy "organizers manage links" on public.share_links
  for all to authenticated using ((select private.is_organizer())) with check ((select private.is_organizer()));

-- What a link shows. Players' genders are left out; everything else in the session is on screen anyway.
create function private.shared(k text, seen integer) returns json
  language sql stable security definer set search_path = ''
  as $$
    select json_build_object(
      'role', case when l.score_key = k then 'score' else 'view' end,
      'v', t.version,
      'data', case when t.version is distinct from seen
        then regexp_replace(t.data::text, '"g"\s*:\s*"(male|female|other)"', '"g":""', 'g')::json end)
    from public.share_links l join public.tournaments t on t.id = l.tournament_id
    where (l.view_key = k or l.score_key = k) and not t.deleted
  $$;
revoke all on function private.shared(text, integer) from public;

-- null: the link is turned off. `data` is left out when the caller already has version `seen`.
create function public.live_session(k text, seen integer default null) returns json
  language sql stable security definer set search_path = ''
  as $$ select private.shared(k, seen) $$;

-- A scorer saves results and courts. Everything stored is rebuilt here from checked values, so a scorer link
-- can't rename players, change a draw or touch another session.
create function public.live_save(k text, v integer, live json, divs json) returns json
  language plpgsql volatile security definer set search_path = ''
  as $$
  declare
    t public.tournaments; j jsonb; d jsonb; x jsonb; e jsonb; r record; o jsonb;
    ids text[]; teams text[]; seen_court integer[] := '{}'; all_ids jsonb := '[]'; out_live jsonb := '[]';
    res jsonb; gm jsonb; tm jsonb; n integer; need integer; c integer;
  begin
    select s.* into t from public.tournaments s join public.share_links l on l.tournament_id = s.id
      where l.score_key = k and not s.deleted for update of s;
    if not found then return null; end if;
    if t.version is distinct from v then return private.shared(k, v)::jsonb || '{"late":true}'; end if;
    if octet_length(live::text) + octet_length(divs::text) > 1000000 then raise exception 'too big'; end if;
    j := t.data::jsonb; n := jsonb_array_length(j #> '{S,D}');
    if json_typeof(divs) <> 'array' or json_array_length(divs) <> n then raise exception 'wrong divisions'; end if;

    for i in 0 .. n - 1 loop
      d := j #> array['S', 'D', i::text]; x := divs::jsonb -> i;
      -- open play: games are made up as players rotate. Keep only who plays whom; names come from the roster.
      if d ->> 'phase' = 'open' then
        need := case when d ->> 'cat' = 'play_singles' then 1 else 2 end; tm := '[]'; gm := '[]';
        for e in select * from jsonb_array_elements(x -> 'teams') loop
          select jsonb_build_object('id', e ->> 'id', 'name', string_agg(p ->> 'n', ' / ' order by q.ord),
              'players', jsonb_agg(p -> 'n' order by q.ord),
              'av', jsonb_agg(jsonb_build_object('g', p -> 'g', 's', p -> 's') order by q.ord),
              'pids', jsonb_agg(q.pid order by q.ord)), count(*)
            into o, c
            from jsonb_array_elements_text(e -> 'pids') with ordinality q (pid, ord)
            join jsonb_array_elements(d -> 'roster') p on p ->> 'id' = q.pid;
          if c <> need or jsonb_array_length(e -> 'pids') <> need or (e ->> 'id') !~ '^p[1-9][0-9]{0,2}[ab]$' then raise exception 'wrong team'; end if;
          tm := tm || jsonb_build_array(o);
        end loop;
        select array_agg(a ->> 'id') into teams from jsonb_array_elements(tm) a;
        for e in select * from jsonb_array_elements(x -> 'gm') loop
          if (e ->> 'id') !~ '^p[1-9][0-9]{0,2}$' or ((e ->> 'id') || 'a' = any (teams) and (e ->> 'id') || 'b' = any (teams)) is not true then raise exception 'wrong game'; end if;
          c := substr(e ->> 'id', 2)::integer;
          gm := gm || jsonb_build_array(jsonb_build_object('id', 'p' || c, 'label', 'P' || c, 'stage', 'open', 'round', c, 'num', c, 'a', 'p' || c || 'a', 'b', 'p' || c || 'b'));
        end loop;
        if (select count(distinct a ->> 'id') from jsonb_array_elements(gm) a) <> jsonb_array_length(gm)
          or (select count(distinct a) from unnest(teams) a) <> jsonb_array_length(tm) then raise exception 'repeated game'; end if;
        d := d || jsonb_build_object('gm', gm, 'teams', tm);
      end if;

      select array_agg(a ->> 'id') into teams from jsonb_array_elements(d -> 'teams') a;
      select array_agg(a ->> 'id') into ids from jsonb_array_elements((d -> 'gm') || (d -> 'ms')) a;
      all_ids := all_ids || jsonb_build_array(to_jsonb(coalesce(ids, '{}')));
      res := '{}';
      for r in select * from jsonb_each(x -> 'res') loop
        e := r.value;
        if (r.key = any (ids) and e ->> 'a' = any (teams) and e ->> 'b' = any (teams) and e ->> 'a' <> e ->> 'b') is not true then raise exception 'wrong match'; end if;
        o := jsonb_build_object('a', e -> 'a', 'b', e -> 'b', 'w', e -> 'w');
        if e -> 'ns' = 'true' and d ->> 'phase' = 'open' then o := o || '{"w":null,"ns":true}';
        elsif (e ->> 'w' in (e ->> 'a', e ->> 'b')) is not true then raise exception 'wrong winner';
        elsif e -> 'ff' = 'true' then o := o || '{"ff":true}';
        elsif (e ->> 'sa' ~ '^[0-9]{1,2}$' and e ->> 'sb' ~ '^[0-9]{1,2}$') is not true then raise exception 'wrong score';
        else o := o || jsonb_build_object('sa', (e ->> 'sa')::integer, 'sb', (e ->> 'sb')::integer); end if;
        if d ->> 'phase' = 'open' then o := o || jsonb_build_object('at', (e ->> 'at')::numeric::bigint); end if;
        res := res || jsonb_build_object(r.key, o);
      end loop;
      j := jsonb_set(j, array['S', 'D', i::text], d || jsonb_build_object('res', res));
    end loop;

    for e in select * from jsonb_array_elements(live::jsonb) loop
      c := (e ->> 'court')::integer; n := (e ->> 'div')::integer;
      if (c between 1 and (j #>> '{S,courts}')::integer and not c = any (seen_court) and n >= 0
        and all_ids -> n ? (e ->> 'id') and e ->> 'st' in ('play', 'pause', 'stop')) is not true then raise exception 'wrong court'; end if;
      seen_court := seen_court || c;
      out_live := out_live || jsonb_build_array(jsonb_build_object('court', c, 'div', n, 'id', e -> 'id', 'st', e -> 'st', 'el', (e ->> 'el')::numeric::bigint, 'at', (e ->> 'at')::numeric::bigint));
    end loop;
    update public.tournaments set data = jsonb_set(j, '{S,live}', out_live)::text::json where id = t.id;
    return private.shared(k, null);
  end $$;

revoke all on function public.live_session(text, integer), public.live_save(text, integer, json, json) from public;
grant execute on function public.live_session(text, integer), public.live_save(text, integer, json, json) to anon, authenticated;
