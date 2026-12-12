alter table driver_comments
  drop constraint driver_comments_user_id_fkey;  

alter table driver_comments
  add constraint driver_comments_user_id_profiles_fkey
  foreign key (user_id) references profiles(id) on delete cascade;



  create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
    insert into public.profiles (id, display_name)
    values (
        new.id,
        coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name')
    );
    return new;
end;
$$;

alter table profiles drop column email;

drop policy "Users can view their own profile" on public.profiles;

create policy "Profiles are viewable by everyone"
    on public.profiles for select
    to anon, authenticated
    using (true);




-- -----------------------------------------------------------------------------
-- 1. races: season + circuit_key
-- -----------------------------------------------------------------------------
alter table races
  add column "season" int,
  add column "circuit_key" int;

update races
set season = extract(year from date_start at time zone 'UTC');

alter table races
  alter column "season" set not null;

create index races_season_idx on races (season);

-- -----------------------------------------------------------------------------
-- 2. driver_entries
-- -----------------------------------------------------------------------------
create table driver_entries (
    "driver_id" uuid not null references drivers(id) on delete cascade,
    "season" integer not null,
    "driver_number" integer not null,
    "team_name" text not null,
    "team_color" text not null,
    primary key (driver_id, season),
    unique (driver_number, season)
);

-- old id -> canonical id (latest year wins, id as deterministic tiebreaker)
create temp table driver_map as
select id as old_id,
       first_value(id) over (
         partition by first_name, last_name
         order by year desc, id
       ) as new_id
from drivers;

insert into driver_entries (driver_id, season, driver_number, team_name, team_color)
select m.new_id, d.year, d.driver_number, d.team_name, d.team_color
from drivers d
join driver_map m on m.old_id = d.id;

alter table driver_entries enable row level security;

create policy "Driver entries are viewable by everyone"
    on public.driver_entries for select
    to anon, authenticated
    using (true);

-- -----------------------------------------------------------------------------
-- 3. Comments: wipe existing rows, then reshape the table
--    (the table is empty afterwards, so race_id can be not null straight away)
-- -----------------------------------------------------------------------------
delete from driver_comments;

drop trigger if exists enforce_comment_limit on public.driver_comments;
drop function if exists public.check_comment_limit();

alter table driver_comments
  add column "race_id" uuid not null references races(id) on delete cascade;

-- One positive and one negative comment per user per race.
-- If you want it per driver as well, use (user_id, driver_id, race_id, type).
alter table driver_comments
  add constraint driver_comments_one_per_type
  unique (user_id, race_id, driver_id, type);

create index driver_comments_race_id_idx on driver_comments (race_id);

-- -----------------------------------------------------------------------------
-- 4. Repoint ratings and race_drivers at the canonical driver row
-- -----------------------------------------------------------------------------
update driver_ratings r
set driver_id = m.new_id
from driver_map m
where r.driver_id = m.old_id
  and m.old_id <> m.new_id;

update race_drivers rd
set driver_id = m.new_id
from driver_map m
where rd.driver_id = m.old_id
  and m.old_id <> m.new_id;

-- -----------------------------------------------------------------------------
-- 5. Safety check: the delete below cascades, so abort if anything still
--    points at a duplicate driver
-- -----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from driver_ratings where driver_id in (select old_id from driver_map where old_id <> new_id))
  or exists (select 1 from race_drivers   where driver_id in (select old_id from driver_map where old_id <> new_id))
  or exists (select 1 from driver_comments where driver_id in (select old_id from driver_map where old_id <> new_id))
  then
    raise exception 'Rows still reference duplicate drivers, aborting';
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 6. Delete duplicate driver rows
-- -----------------------------------------------------------------------------
delete from drivers
where id in (select old_id from driver_map where old_id <> new_id);

drop table if exists driver_map;

-- -----------------------------------------------------------------------------
-- 7. Reshape drivers (the view must go first, it depends on drivers.year)
-- -----------------------------------------------------------------------------
drop view if exists driver_stats;

alter table drivers drop constraint drivers_number_year_key;

alter table drivers
  drop column year,
  drop column driver_number,
  drop column team_name,
  drop column team_color,
  drop column headshot_url;

alter table drivers
  add constraint drivers_name_key unique (first_name, last_name);

-- -----------------------------------------------------------------------------
-- 8. driver_stats: one row per driver per season
-- -----------------------------------------------------------------------------
create view driver_stats
with (security_invoker = true)
as
with completed_ranked as (
    select
        r.id,
        r.season,
        row_number() over (partition by r.season order by r.date_end desc) as recency
    from races r
    where r.date_end < now()
      and r.is_cancelled = false
),

rating_stats as (
    select
        dr.driver_id,
        r.season,
        round(avg(dr.rating)::numeric, 1) as avg_rating_season,
        round(avg(dr.rating) filter (where cr.recency <= 5)::numeric, 1) as avg_rating_last_5,
        round(avg(dr.rating) filter (where cr.recency <= 3)::numeric, 1) as avg_rating_last_3,
        count(*) as total_ratings
    from driver_ratings dr
    join races r on r.id = dr.race_id
    left join completed_ranked cr on cr.id = dr.race_id
    group by dr.driver_id, r.season
),

best_rounds as (
    select distinct on (dr.driver_id, r.season)
        dr.driver_id,
        r.season,
        dr.race_id as best_round_race_id,
        round(avg(dr.rating)::numeric, 1) as avg_rating_best_round
    from driver_ratings dr
    join races r on r.id = dr.race_id
    group by dr.driver_id, r.season, dr.race_id, r.date_end
    order by dr.driver_id, r.season, avg(dr.rating) desc, r.date_end desc
),

comment_stats as (
    select
        dc.driver_id,
        r.season,
        count(*) as total_comments,
        count(*) filter (where dc.type = 'positive') as positive_comments,
        count(*) filter (where dc.type = 'negative') as negative_comments,
        count(*) filter (where dc.user_id = auth.uid()) as my_comments
    from driver_comments dc
    join races r on r.id = dc.race_id
    group by dc.driver_id, r.season
)

select
    d.id as driver_id,
    de.season,
    rs.avg_rating_season,
    rs.avg_rating_last_5,
    rs.avg_rating_last_3,
    br.avg_rating_best_round,
    br.best_round_race_id,
    coalesce(rs.total_ratings, 0) as total_ratings,
    coalesce(cs.total_comments, 0) as total_comments,
    coalesce(cs.positive_comments, 0) as positive_comments,
    coalesce(cs.negative_comments, 0) as negative_comments,
    coalesce(cs.my_comments, 0) as my_comments
from drivers d
join driver_entries de on de.driver_id = d.id
left join rating_stats rs  on rs.driver_id = d.id and rs.season = de.season
left join best_rounds br   on br.driver_id = d.id and br.season = de.season
left join comment_stats cs on cs.driver_id = d.id and cs.season = de.season;

-- -----------------------------------------------------------------------------
-- 9. race_rating_stats: expose season instead of hardcoding the current year
-- -----------------------------------------------------------------------------
create or replace view race_rating_stats
with (security_invoker = true)
as
select
    rr.race_id,
    r.round,
    r.race_name,
    r.race_location,
    r.country_name,
    r.date_start,
    r.date_end,
    r.is_cancelled,
    round(avg(rr.rating)::numeric, 1) as avg_rating,
    count(rr.id) as total_ratings,
    r.season
from race_ratings rr
join races r on r.id = rr.race_id
where r.is_cancelled = false
group by
    rr.race_id, r.round, r.race_name, r.race_location,
    r.country_name, r.date_start, r.date_end, r.is_cancelled, r.season;


alter table driver_standings add column checked_at timestamptz;
alter table constructor_standings add column checked_at timestamptz;

update driver_standings set checked_at = updated_at;
update constructor_standings set checked_at = updated_at;