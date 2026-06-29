-- Custom exercises created by the user
-- Run in: Supabase Dashboard → SQL Editor

create table if not exists custom_exercises (
  id           uuid default gen_random_uuid() primary key,
  profile_id   text not null references profiles(id) on delete cascade,
  name         text not null,
  description  text not null default '',
  attribute    text not null default 'str',
  modes        text[] not null default '{"gym"}',
  default_sets int not null default 3,
  default_reps int not null default 10,
  base_xp      int not null default 15,
  created_at   timestamptz default now()
);

alter table custom_exercises disable row level security;
