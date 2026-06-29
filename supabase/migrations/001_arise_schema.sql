-- ARISE App — Full Schema
-- Single-user app. PROFILE_ID = 'veekash-arise-001'

-- ─────────────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────────────
create table if not exists profiles (
  id           text primary key,              -- hardcoded 'veekash-arise-001'
  level        integer not null default 1,
  total_xp     bigint  not null default 0,
  rank         text    not null default 'E',  -- E D C B A S National Monarch
  streak_days  integer not null default 0,
  last_active  date,
  created_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- ATTRIBUTES
-- ─────────────────────────────────────────────────
create table if not exists attributes (
  id         uuid primary key default gen_random_uuid(),
  profile_id text not null references profiles(id) on delete cascade,
  str        integer not null default 0,
  agi        integer not null default 0,
  int        integer not null default 0,
  vit        integer not null default 0,
  "end"      integer not null default 0,
  sen        integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- HABITS
-- ─────────────────────────────────────────────────
create table if not exists habits (
  id           uuid primary key default gen_random_uuid(),
  profile_id   text not null references profiles(id) on delete cascade,
  name         text not null,
  description  text,
  habit_type   text not null default 'daily',  -- daily | workout | learning | health | mindfulness
  is_mandatory boolean not null default false,
  attribute    text not null default 'vit',    -- str agi int vit end sen
  base_xp      integer not null default 50,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- HABIT LOGS
-- ─────────────────────────────────────────────────
create table if not exists habit_logs (
  id           uuid primary key default gen_random_uuid(),
  habit_id     uuid not null references habits(id) on delete cascade,
  profile_id   text not null references profiles(id) on delete cascade,
  completed_at timestamptz not null default now(),
  xp_earned    integer not null default 0,
  streak_day   integer not null default 1,
  notes        text
);

create index if not exists habit_logs_profile_date
  on habit_logs (profile_id, completed_at desc);

-- ─────────────────────────────────────────────────
-- DUNGEONS
-- ─────────────────────────────────────────────────
create table if not exists dungeons (
  id          uuid primary key default gen_random_uuid(),
  profile_id  text not null references profiles(id) on delete cascade,
  name        text not null,
  rank        text not null default 'E',
  description text,
  status      text not null default 'locked',   -- locked | open | cleared
  xp_reward   integer not null default 500,
  boss_name   text,
  boss_hp     integer not null default 100,
  created_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- DUNGEON PROGRESS
-- ─────────────────────────────────────────────────
create table if not exists dungeon_progress (
  id              uuid primary key default gen_random_uuid(),
  dungeon_id      uuid not null references dungeons(id) on delete cascade,
  profile_id      text not null references profiles(id) on delete cascade,
  current_floor   integer not null default 1,
  boss_current_hp integer,
  started_at      timestamptz not null default now(),
  cleared_at      timestamptz,
  unique (dungeon_id, profile_id)
);

-- ─────────────────────────────────────────────────
-- SHADOWS
-- ─────────────────────────────────────────────────
create table if not exists shadows (
  id               uuid primary key default gen_random_uuid(),
  profile_id       text not null references profiles(id) on delete cascade,
  shadow_key       text not null,               -- igris, beru, etc.
  name             text not null,
  title            text,
  rarity           text not null default 'common',
  ability          text,
  power_level      integer not null default 100,
  is_unlocked      boolean not null default false,
  unlock_condition text,
  unlocked_at      timestamptz
);

-- ─────────────────────────────────────────────────
-- CHESTS
-- ─────────────────────────────────────────────────
create table if not exists chests (
  id          uuid primary key default gen_random_uuid(),
  profile_id  text not null references profiles(id) on delete cascade,
  chest_type  text not null default 'bronze',   -- bronze silver gold shadow
  xp_reward   integer not null default 100,
  is_opened   boolean not null default false,
  earned_at   timestamptz not null default now(),
  opened_at   timestamptz
);

-- ─────────────────────────────────────────────────
-- AUDIO FILES
-- ─────────────────────────────────────────────────
create table if not exists audio_files (
  id          uuid primary key default gen_random_uuid(),
  profile_id  text not null references profiles(id) on delete cascade,
  trigger     text not null,      -- level_up | quest_complete | boss_appear | shadow_extract | arise | daily_start
  label       text,
  storage_key text not null,      -- Supabase Storage object path
  duration_ms integer,
  created_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- SEED: default profile + attributes
-- ─────────────────────────────────────────────────
insert into profiles (id, level, total_xp, rank, streak_days)
values ('veekash-arise-001', 1, 0, 'E', 0)
on conflict (id) do nothing;

insert into attributes (profile_id, str, agi, int, vit, "end", sen)
values ('veekash-arise-001', 0, 0, 0, 0, 0, 0)
on conflict do nothing;

-- ─────────────────────────────────────────────────
-- SEED: default habits
-- ─────────────────────────────────────────────────
insert into habits (profile_id, name, description, habit_type, is_mandatory, attribute, base_xp) values
('veekash-arise-001', 'Morning Workout',      'Minimum 20 min bodyweight or gym session',   'workout',     true,  'str',  120),
('veekash-arise-001', 'Daily Run / Cardio',   '20+ min run, cycle, or HIIT session',         'workout',     true,  'agi',  100),
('veekash-arise-001', 'Read / Study 30min',   'Books, courses, or deliberate learning',      'learning',    true,  'int',   80),
('veekash-arise-001', 'Sleep 7+ Hours',       'In bed by midnight, 7+ hrs sleep',            'health',      true,  'vit',   60),
('veekash-arise-001', 'Drink 2L Water',       'Minimum 2 litres throughout the day',         'health',      true,  'vit',   40),
('veekash-arise-001', 'Meditation / Focus',   '10 min mindfulness, breathing, or journaling','mindfulness', false, 'sen',   70),
('veekash-arise-001', 'Cold Shower',          'Finish shower with 60s cold water',           'health',      false, 'end',   50),
('veekash-arise-001', 'Evening Stretch',      'Full body stretch or yoga — 15+ min',         'workout',     false, 'end',   50)
on conflict do nothing;
