-- Single-user app — disable RLS on all tables
-- Run in: Supabase Dashboard → SQL Editor

alter table profiles              disable row level security;
alter table attributes            disable row level security;
alter table habits                disable row level security;
alter table habit_logs            disable row level security;
alter table dungeons              disable row level security;
alter table dungeon_progress      disable row level security;
alter table shadows               disable row level security;
alter table chests                disable row level security;
alter table audio_files           disable row level security;
alter table workout_sessions      disable row level security;
alter table workout_exercise_logs disable row level security;
alter table boss_fights           disable row level security;
alter table rank_history          disable row level security;
alter table story_chapters        disable row level security;
alter table pleasure_time         disable row level security;
alter table daily_quests          disable row level security;
alter table streak_freezes        disable row level security;
alter table system_events         disable row level security;
