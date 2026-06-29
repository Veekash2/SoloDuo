-- ═══════════════════════════════════════════════════════════
-- ARISE — Full Schema Reset + Expansion
-- Run this in: Supabase Dashboard → SQL Editor
-- Uses SERVICE ROLE internally (paste into editor, it runs as superuser)
-- ═══════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────
-- DROP ALL EXISTING TABLES (cascade handles FK order)
-- ─────────────────────────────────────────────────
drop table if exists audio_files          cascade;
drop table if exists chests               cascade;
drop table if exists shadows              cascade;
drop table if exists dungeon_progress     cascade;
drop table if exists dungeons             cascade;
drop table if exists habit_logs           cascade;
drop table if exists habits               cascade;
drop table if exists attributes           cascade;
drop table if exists profiles             cascade;

-- new tables (safe to drop if re-running)
drop table if exists system_events        cascade;
drop table if exists rank_history         cascade;
drop table if exists story_chapters       cascade;
drop table if exists pleasure_time        cascade;
drop table if exists workout_exercise_logs cascade;
drop table if exists workout_sessions     cascade;
drop table if exists boss_fights          cascade;
drop table if exists daily_quests         cascade;
drop table if exists streak_freezes       cascade;


-- ═══════════════════════════════════════════════════════════
-- CORE TABLES
-- ═══════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────────────
create table profiles (
  id                  text primary key,
  level               integer     not null default 1,
  total_xp            bigint      not null default 0,
  rank                text        not null default 'E',
  streak_days         integer     not null default 0,
  longest_streak      integer     not null default 0,
  last_active         date,
  shadow_army_count   integer     not null default 0,
  dungeons_cleared    integer     not null default 0,
  total_workouts      integer     not null default 0,
  created_at          timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- ATTRIBUTES
-- ─────────────────────────────────────────────────
create table attributes (
  id          uuid        primary key default gen_random_uuid(),
  profile_id  text        not null references profiles(id) on delete cascade,
  str         integer     not null default 0,
  agi         integer     not null default 0,
  int         integer     not null default 0,
  vit         integer     not null default 0,
  "end"       integer     not null default 0,
  sen         integer     not null default 0,
  updated_at  timestamptz not null default now(),
  unique (profile_id)
);

-- ─────────────────────────────────────────────────
-- HABITS
-- ─────────────────────────────────────────────────
create table habits (
  id           uuid        primary key default gen_random_uuid(),
  profile_id   text        not null references profiles(id) on delete cascade,
  name         text        not null,
  description  text,
  habit_type   text        not null default 'daily',
  is_mandatory boolean     not null default false,
  attribute    text        not null default 'vit',
  base_xp      integer     not null default 50,
  current_streak integer   not null default 0,
  best_streak  integer     not null default 0,
  total_completions integer not null default 0,
  is_active    boolean     not null default true,
  created_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- HABIT LOGS
-- ─────────────────────────────────────────────────
create table habit_logs (
  id           uuid        primary key default gen_random_uuid(),
  habit_id     uuid        not null references habits(id) on delete cascade,
  profile_id   text        not null references profiles(id) on delete cascade,
  completed_at timestamptz not null default now(),
  xp_earned    integer     not null default 0,
  streak_day   integer     not null default 1,
  multiplier   numeric(4,2) not null default 1.0,
  notes        text
);

create index habit_logs_profile_date on habit_logs (profile_id, completed_at desc);

-- ─────────────────────────────────────────────────
-- DUNGEONS
-- ─────────────────────────────────────────────────
create table dungeons (
  id          uuid        primary key default gen_random_uuid(),
  profile_id  text        references profiles(id) on delete cascade,
  dungeon_key text        not null,                  -- matches DUNGEON_TEMPLATES id in app
  name        text        not null,
  rank        text        not null default 'E',
  description text,
  status      text        not null default 'locked',  -- locked | open | in_progress | cleared
  xp_reward   integer     not null default 500,
  boss_name   text,
  boss_hp     integer     not null default 100,
  is_template boolean     not null default false,     -- true = read-only template row
  created_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- DUNGEON PROGRESS
-- ─────────────────────────────────────────────────
create table dungeon_progress (
  id              uuid        primary key default gen_random_uuid(),
  dungeon_id      uuid        not null references dungeons(id) on delete cascade,
  profile_id      text        not null references profiles(id) on delete cascade,
  current_floor   integer     not null default 1,
  total_floors    integer     not null default 10,
  boss_current_hp integer,
  started_at      timestamptz not null default now(),
  cleared_at      timestamptz,
  unique (dungeon_id, profile_id)
);

-- ─────────────────────────────────────────────────
-- SHADOWS
-- ─────────────────────────────────────────────────
create table shadows (
  id               uuid        primary key default gen_random_uuid(),
  profile_id       text        references profiles(id) on delete cascade,
  shadow_key       text        not null,
  name             text        not null,
  title            text,
  rarity           text        not null default 'common',  -- common | rare | legendary
  ability          text,
  ability_desc     text,
  power_level      integer     not null default 100,
  is_unlocked      boolean     not null default false,
  unlock_condition text,
  unlocked_at      timestamptz,
  unique (profile_id, shadow_key)
);

-- ─────────────────────────────────────────────────
-- CHESTS
-- ─────────────────────────────────────────────────
create table chests (
  id           uuid        primary key default gen_random_uuid(),
  profile_id   text        not null references profiles(id) on delete cascade,
  chest_type   text        not null default 'bronze',  -- bronze | silver | gold | shadow
  xp_reward    integer     not null default 100,
  bonus_label  text,                                    -- e.g. "+2 STR" or "Streak Freeze"
  reward_type  text        not null default 'xp',       -- xp | attribute_boost | streak_freeze | shadow_hint
  is_opened    boolean     not null default false,
  earned_at    timestamptz not null default now(),
  opened_at    timestamptz
);

-- ─────────────────────────────────────────────────
-- AUDIO FILES
-- ─────────────────────────────────────────────────
create table audio_files (
  id          uuid        primary key default gen_random_uuid(),
  profile_id  text        not null references profiles(id) on delete cascade,
  trigger     text        not null,
  label       text,
  storage_key text        not null,
  duration_ms integer,
  created_at  timestamptz not null default now()
);


-- ═══════════════════════════════════════════════════════════
-- EXPANSION TABLES
-- ═══════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────
-- WORKOUT SESSIONS  — one row per training session
-- ─────────────────────────────────────────────────
create table workout_sessions (
  id              uuid        primary key default gen_random_uuid(),
  profile_id      text        not null references profiles(id) on delete cascade,
  mode            text        not null default 'home',  -- home | gym | dumbbells
  started_at      timestamptz not null default now(),
  finished_at     timestamptz,
  duration_secs   integer,
  total_xp        integer     not null default 0,
  notes           text
);

-- ─────────────────────────────────────────────────
-- WORKOUT EXERCISE LOGS  — each set/exercise in a session
-- ─────────────────────────────────────────────────
create table workout_exercise_logs (
  id             uuid        primary key default gen_random_uuid(),
  session_id     uuid        not null references workout_sessions(id) on delete cascade,
  profile_id     text        not null references profiles(id) on delete cascade,
  exercise_id    text        not null,    -- matches Exercise.id in app constants
  exercise_name  text        not null,
  attribute      text        not null,
  sets_done      integer     not null default 0,
  reps_done      integer     not null default 0,
  weight_kg      numeric(6,2),            -- null = bodyweight
  xp_earned      integer     not null default 0,
  logged_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- BOSS FIGHTS  — each boss encounter attempt
-- ─────────────────────────────────────────────────
create table boss_fights (
  id              uuid        primary key default gen_random_uuid(),
  profile_id      text        not null references profiles(id) on delete cascade,
  dungeon_id      uuid        references dungeons(id) on delete set null,
  boss_name       text        not null,
  boss_max_hp     integer     not null,
  damage_dealt    integer     not null default 0,
  outcome         text        not null default 'ongoing',  -- ongoing | victory | defeat | fled
  xp_earned       integer     not null default 0,
  started_at      timestamptz not null default now(),
  ended_at        timestamptz
);

-- ─────────────────────────────────────────────────
-- RANK HISTORY  — log every rank promotion
-- ─────────────────────────────────────────────────
create table rank_history (
  id            uuid        primary key default gen_random_uuid(),
  profile_id    text        not null references profiles(id) on delete cascade,
  from_rank     text        not null,
  to_rank       text        not null,
  xp_at_rank_up bigint      not null,
  promoted_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────────────
-- STORY CHAPTERS  — narrative progression
-- ─────────────────────────────────────────────────
create table story_chapters (
  id              uuid        primary key default gen_random_uuid(),
  chapter_number  integer     not null unique,
  title           text        not null,
  narrative       text        not null,       -- flavor text shown when unlocked
  unlock_rank     text,                        -- e.g. 'D' — unlocks when player hits this rank
  unlock_xp       integer,                    -- OR when they reach this XP
  unlock_streak   integer,                    -- OR when they hit this streak
  is_unlocked     boolean     not null default false,
  unlocked_at     timestamptz
);

-- ─────────────────────────────────────────────────
-- PLEASURE TIME  — daily earned free time log
-- ─────────────────────────────────────────────────
create table pleasure_time (
  id              uuid        primary key default gen_random_uuid(),
  profile_id      text        not null references profiles(id) on delete cascade,
  earned_date     date        not null default current_date,
  minutes_earned  integer     not null default 0,
  minutes_used    integer     not null default 0,
  source          text        not null default 'mandatory_complete',
  unique (profile_id, earned_date)
);

-- ─────────────────────────────────────────────────
-- DAILY QUESTS  — per-day quest snapshot
-- ─────────────────────────────────────────────────
create table daily_quests (
  id           uuid        primary key default gen_random_uuid(),
  profile_id   text        not null references profiles(id) on delete cascade,
  quest_date   date        not null default current_date,
  habit_ids    uuid[]      not null default '{}',   -- which habits form today's quest set
  completed    boolean     not null default false,
  total_xp     integer     not null default 0,
  completed_at timestamptz,
  unique (profile_id, quest_date)
);

-- ─────────────────────────────────────────────────
-- STREAK FREEZES  — inventory of unused streak shields
-- ─────────────────────────────────────────────────
create table streak_freezes (
  id           uuid        primary key default gen_random_uuid(),
  profile_id   text        not null references profiles(id) on delete cascade,
  earned_at    timestamptz not null default now(),
  used_at      timestamptz,
  used_on_date date,
  is_used      boolean     not null default false
);

-- ─────────────────────────────────────────────────
-- SYSTEM EVENTS  — in-app notification / event feed
-- ─────────────────────────────────────────────────
create table system_events (
  id           uuid        primary key default gen_random_uuid(),
  profile_id   text        not null references profiles(id) on delete cascade,
  event_type   text        not null,  -- rank_up | shadow_extract | boss_victory | streak_milestone | quest_clear | level_up
  title        text        not null,
  message      text,
  xp_delta     integer     not null default 0,
  is_read      boolean     not null default false,
  created_at   timestamptz not null default now()
);

create index system_events_profile_unread on system_events (profile_id, is_read, created_at desc);


-- ═══════════════════════════════════════════════════════════
-- SEED DATA
-- ═══════════════════════════════════════════════════════════

-- Profile
insert into profiles (id, level, total_xp, rank, streak_days, longest_streak)
values ('veekash-arise-001', 1, 0, 'E', 0, 0);

-- Attributes
insert into attributes (profile_id, str, agi, int, vit, "end", sen)
values ('veekash-arise-001', 0, 0, 0, 0, 0, 0);

-- Habits
insert into habits (profile_id, name, description, habit_type, is_mandatory, attribute, base_xp) values
('veekash-arise-001', 'Morning Workout',     'Min 20 min bodyweight or gym session',    'workout',     true,  'str',  120),
('veekash-arise-001', 'Daily Run / Cardio',  '20+ min run, cycle, or HIIT session',     'workout',     true,  'agi',  100),
('veekash-arise-001', 'Read / Study 30min',  'Books, courses, or deliberate learning',  'learning',    true,  'int',   80),
('veekash-arise-001', 'Sleep 7+ Hours',      'In bed by midnight. 7+ hrs sleep.',       'health',      true,  'vit',   60),
('veekash-arise-001', 'Drink 2L Water',      'Minimum 2 litres throughout the day',     'health',      true,  'vit',   40),
('veekash-arise-001', 'Meditation / Focus',  '10 min mindfulness or journaling',        'mindfulness', false, 'sen',   70),
('veekash-arise-001', 'Cold Shower',         'Finish with 60s cold water',              'health',      false, 'end',   50),
('veekash-arise-001', 'Evening Stretch',     'Full body stretch or yoga — 15+ min',     'workout',     false, 'end',   50);

-- Shadows (all locked at start)
insert into shadows (profile_id, shadow_key, name, title, rarity, ability, ability_desc, power_level, is_unlocked, unlock_condition) values
('veekash-arise-001', 'igris',   'Igris',          'Knight Commander',       'legendary', 'Sovereign Slash',       'Cleaves enemies with shadow blades',           9500,  false, 'Reach A-Rank hunter status'),
('veekash-arise-001', 'beru',    'Beru',           'Ant King Shadow',        'rare',      'Venom Strike',          'Injects paralyzing shadow toxin',              8800,  false, 'Clear an S-Rank dungeon gate'),
('veekash-arise-001', 'bellion', 'Bellion',        'Shadow Army Marshall',   'rare',      'Shadow Coordination',   'Buffs power of all army soldiers',             8200,  false, 'Reach S-Rank hunter status'),
('veekash-arise-001', 'iron',    'Iron',           'Shadow Tank',            'common',    'Iron Skin',             'Absorbs massive physical damage',              3200,  false, 'Maintain a 30-day strength training streak'),
('veekash-arise-001', 'tusk',    'Tusk',           'Shadow Beast',           'common',    'Charge',                'Rushes forward at devastating speed',          2900,  false, 'Maintain a 30-day cardio streak'),
('veekash-arise-001', 'tank',    'Tank',           'Shadow Brute',           'common',    'Fortify',               'Raises defense of nearby shadow soldiers',     2600,  false, 'Maintain a 20-day health/vitality streak'),
('veekash-arise-001', 'swift',   'Swift',          'Shadow Scout',           'common',    'Fade Step',             'Moves unseen through enemy lines',             2400,  false, 'Maintain a 25-day endurance streak'),
('veekash-arise-001', 'scholar', 'Scholar',        'Shadow Sage',            'common',    'Mind Fracture',         'Disrupts enemy concentration and tactics',     2200,  false, 'Maintain a 25-day learning streak'),
('veekash-arise-001', 'void',    'Void',           'Shadow Sovereign',       'rare',      'Null Field',            'Negates all enemy abilities in range',         7800,  false, 'Achieve a 100-day overall habit streak'),
('veekash-arise-001', 'monarch', 'Shadow Monarch', 'Ashborn''s Will',        'legendary', 'ARISE',                 'Reanimates fallen foes as eternal soldiers',   99999, false, 'Reach the Shadow Monarch rank');

-- Story Chapters
insert into story_chapters (chapter_number, title, narrative, unlock_rank, unlock_xp, unlock_streak) values
(1,  'The Weakest Hunter',         'You wake in the lowest rank dungeon. E-Rank. The other hunters laugh. But something stirs in the dark — a System prompt only you can see. "Arise."',               'E', null,   null),
(2,  'The Daily Quest',            'Each day the System delivers missions. Skip them and the shadows weaken. Complete them and feel the pull of something ancient — power not earned by birth but by will.', null, 300,  null),
(3,  'First Gate Cleared',         'The Stone Golem falls. A chest materialises. You hear a voice: "You have overcome the first threshold. The army awaits." Your rank advances.',                       'D', null,   null),
(4,  'Iron Rises',                 'After thirty days of unwavering strength training, a shadow detaches from the wall and kneels. Iron — your first soldier. He does not speak. He does not need to.',  null, null,  30),
(5,  'The Scholar''s Tower',       'Intelligence is not weakness. The C-Rank dungeon shatters that lie. Every floor a mental labyrinth. You clear it with raw wit and borrowed shadows.',               'C', null,   null),
(6,  'The Ant Nest',               'A hundred thousand ants. No escape. Jin-Woo laughed here — not from joy but because fear had become irrelevant. You understand him now.',                           'A', null,   null),
(7,  'Void Emerges',               'One hundred consecutive days. The streak counter burns purple. Void kneels — a rare shadow formed not from a single enemy but from your own unbroken will.',          null, null,  100),
(8,  'The Final Gate',             'S-Rank. The Iron Monarch''s Trial. Ashborn''s remnant waits on the last floor. The shadows at your back number in the dozens. You step forward.',                   'S', null,   null),
(9,  'ARISE',                      'The Shadow Monarch does not fear death. He commands it. You have walked every floor, fought every boss, broken every limit. The army kneels. "Arise."',             'Monarch', null, null);

-- Initial system event
insert into system_events (profile_id, event_type, title, message)
values ('veekash-arise-001', 'rank_up', '[ SYSTEM ]  Hunter Registered',
        'Welcome, Sung Jin-Woo. Your E-Rank designation has been recorded. Complete your daily missions to advance. The shadows are watching.');
