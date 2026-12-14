-- School at Home joins Quizy and King's Bible Quest on the shared tables, and all three apps
-- start counting real use (minutes and finished rounds/lessons), not just visits.

-- 1. Allow app = 'school' wherever the app is recorded.
do $$
declare t text; c text;
begin
  foreach t in array array['quizy_profiles','quizy_attempts','quizy_activity','quizy_installations','quizy_site_visits','quizy_feedback','quizy_messages'] loop
    for c in select conname from pg_constraint where conrelid = ('public.' || t)::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%''kings''%' loop
      execute format('alter table public.%I drop constraint %I', t, c);
    end loop;
    execute format('alter table public.%I add constraint %I check (app in (''quizy'', ''kings'', ''school''))', t, t || '_app_check');
  end loop;
end $$;

-- 2. Functions that mapped any app other than King's to Quizy now keep 'school' too.
do $$
declare r record; def text;
begin
  for r in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('quizy_admin_feedback','quizy_admin_traffic','quizy_send_feedback','quizy_track_visit') loop
    def := pg_get_functiondef(r.oid);
    def := replace(def, $q$case when p_app = 'kings' then 'kings' else 'quizy' end$q$, $q$case when p_app in ('kings', 'school') then p_app else 'quizy' end$q$);
    execute def;
  end loop;
end $$;

create or replace function public.quizy_is_app_account(p_user uuid, p_meta jsonb, p_app text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(p_meta ->> 'signup_app', '') = p_app
    or ((p_app in ('kings', 'school') or coalesce(p_meta ->> 'signup_app', '') = '') and (
         exists (select 1 from public.quizy_profiles x where x.user_id = p_user and x.app = p_app)
      or exists (select 1 from public.quizy_attempts x where x.user_id = p_user and x.app = p_app)
      or exists (select 1 from public.quizy_activity x where x.user_id = p_user and x.app = p_app)
      or exists (select 1 from public.quizy_installations x where x.user_id = p_user and x.app = p_app)
      or exists (select 1 from public.quizy_site_visits x where x.user_id = p_user and x.app = p_app)));
$$;

-- 3. Engagement: seconds of real use (screen open and touched in the last minute) and plays
--    (Quizy/King's rounds and games, School at Home lessons). Anonymous: same random device id as visits.
create table if not exists public.quizy_engagement (
  app text not null check (app in ('quizy', 'kings', 'school')),
  day date not null,
  visitor text not null,
  seconds integer not null default 0,
  plays integer not null default 0,
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  primary key (app, day, visitor)
);
alter table public.quizy_engagement enable row level security;
revoke all on public.quizy_engagement from anon, authenticated;

create or replace function public.quizy_track_engagement(p_visitor text, p_app text, p_seconds integer, p_plays integer default 0)
returns void language plpgsql security definer set search_path = '' as $$
declare
  a text := case when p_app in ('kings', 'school') then p_app else 'quizy' end;
  s integer := least(greatest(coalesce(p_seconds, 0), 0), 300);
  n integer := least(greatest(coalesce(p_plays, 0), 0), 20);
begin
  if p_visitor is null or p_visitor !~ '^[A-Za-z0-9_-]{8,64}$' then return; end if;
  if s = 0 and n = 0 then return; end if;
  insert into public.quizy_engagement (app, day, visitor, seconds, plays)
  values (a, (now() at time zone 'Africa/Lagos')::date, p_visitor, s, n)
  on conflict (app, day, visitor) do update
    set seconds = least(public.quizy_engagement.seconds + excluded.seconds, 6 * 3600),
        plays = least(public.quizy_engagement.plays + excluded.plays, 500),
        last_at = now();
end $$;
revoke all on function public.quizy_track_engagement(text, text, integer, integer) from public;
grant execute on function public.quizy_track_engagement(text, text, integer, integer) to anon, authenticated;

-- "Really used it" = at least 2 minutes in a day, or finished at least one round/lesson.
create or replace function public.quizy_admin_engagement(p_app text default 'quizy')
returns json language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Africa/Lagos')::date;
  a text := case when p_app in ('kings', 'school') then p_app else 'quizy' end;
begin
  if not public.quizy_is_command_admin() then
    raise exception 'Command Center is for the owner.';
  end if;
  return (
    with e as (select * from public.quizy_engagement where app = a and day > today - 30),
    act as (select * from e where seconds >= 120 or plays >= 1),
    v as (select day, visitor from public.quizy_site_visits where app = a and day > today - 30),
    wk as (select visitor, sum(seconds) as secs from e where day > today - 7 group by visitor),
    days as (select (today - g)::date as day from generate_series(0, 13) g)
    select json_build_object(
      'active_today', (select count(*) from act where day = today),
      'active_7d', (select count(distinct visitor) from act where day > today - 7),
      'active_30d', (select count(distinct visitor) from act),
      'visitors_7d', (select count(distinct visitor) from v where day > today - 7),
      'minutes_today', coalesce((select round(sum(seconds) / 60.0) from e where day = today), 0),
      'minutes_7d', coalesce((select round(sum(seconds) / 60.0) from e where day > today - 7), 0),
      'avg_minutes_7d', coalesce((select round(avg(seconds) / 60.0, 1) from act where day > today - 7), 0),
      'plays_today', coalesce((select sum(plays) from e where day = today), 0),
      'plays_7d', coalesce((select sum(plays) from e where day > today - 7), 0),
      'returning_7d', (select count(*) from (select visitor from act where day > today - 7 group by visitor having count(distinct day) >= 2) r),
      'bands_7d', json_build_object(
        'under_1', (select count(*) from wk where secs < 60),
        'm1_5', (select count(*) from wk where secs >= 60 and secs < 300),
        'm5_15', (select count(*) from wk where secs >= 300 and secs < 900),
        'm15_60', (select count(*) from wk where secs >= 900 and secs < 3600),
        'over_60', (select count(*) from wk where secs >= 3600)),
      'series', (select json_agg(json_build_object(
          'day', d.day,
          'visitors', (select count(*) from v where v.day = d.day),
          'active', (select count(*) from act where act.day = d.day),
          'minutes', coalesce((select round(sum(seconds) / 60.0) from e where e.day = d.day), 0)) order by d.day)
        from days d)
    )
  );
end $$;
revoke all on function public.quizy_admin_engagement(text) from public, anon;
grant execute on function public.quizy_admin_engagement(text) to authenticated;
