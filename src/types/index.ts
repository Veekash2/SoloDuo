export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'National' | 'Monarch';

export type AttributeKey = 'str' | 'agi' | 'int' | 'vit' | 'end' | 'sen';

// ─────────────────────────────────────────────────
// Profile & Attributes (mirrors Supabase schema)
// ─────────────────────────────────────────────────
export interface Profile {
  id: string;
  level: number;
  total_xp: number;
  rank: Rank;
  streak_days: number;
  longest_streak: number;
  last_active: string | null;
  created_at: string;
}

export interface Attributes {
  id: string;
  profile_id: string;
  str: number;
  agi: number;
  int: number;
  vit: number;
  end: number;
  sen: number;
  updated_at: string;
}

// ─────────────────────────────────────────────────
// Habits
// ─────────────────────────────────────────────────
export type HabitType = 'daily' | 'workout' | 'learning' | 'health' | 'mindfulness';

export interface Habit {
  id: string;
  profile_id: string;
  name: string;
  description: string | null;
  habit_type: HabitType;
  is_mandatory: boolean;
  attribute: AttributeKey;
  base_xp: number;
  is_active: boolean;
  created_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  profile_id: string;
  completed_at: string;
  xp_earned: number;
  streak_day: number;
  notes?: string | null;
}

// ─────────────────────────────────────────────────
// Dungeons
// ─────────────────────────────────────────────────
export type DungeonRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export type DungeonStatus = 'locked' | 'open' | 'cleared';

export interface Dungeon {
  id: string;
  profile_id?: string;
  name: string;
  rank: DungeonRank;
  description: string;
  status: DungeonStatus;
  xp_reward: number;
  boss_name?: string;
  boss_hp?: number;
  created_at?: string;
}

export interface DungeonProgress {
  id: string;
  dungeon_id: string;
  profile_id: string;
  current_floor: number;
  boss_current_hp: number | null;
  started_at: string;
  cleared_at: string | null;
}

// ─────────────────────────────────────────────────
// Shadows
// ─────────────────────────────────────────────────
export type ShadowRarity = 'common' | 'rare' | 'legendary';

export interface Shadow {
  id: string;
  profile_id?: string;
  shadow_key: string;
  name: string;
  title: string;
  rarity: ShadowRarity;
  ability: string;
  power_level: number;
  is_unlocked: boolean;
  unlock_condition: string;
  unlocked_at?: string | null;
}

// ─────────────────────────────────────────────────
// Workout
// ─────────────────────────────────────────────────
export interface WorkoutSession {
  id: string;
  profile_id: string;
  mode: WorkoutMode;
  started_at: string;
  finished_at: string | null;
  duration_secs: number | null;
  total_xp: number;
  notes: string | null;
}

export interface WorkoutExerciseLog {
  id: string;
  session_id: string;
  profile_id: string;
  exercise_id: string;
  exercise_name: string;
  attribute: AttributeKey;
  sets_done: number;
  reps_done: number;
  weight_kg: number | null;
  xp_earned: number;
  logged_at: string;
}

// ─────────────────────────────────────────────────
// Boss Fights
// ─────────────────────────────────────────────────
export type BossFightOutcome = 'ongoing' | 'victory' | 'defeat' | 'fled';

export interface BossFight {
  id: string;
  profile_id: string;
  dungeon_id: string | null;
  boss_name: string;
  boss_max_hp: number;
  damage_dealt: number;
  outcome: BossFightOutcome;
  xp_earned: number;
  started_at: string;
  ended_at: string | null;
}

// ─────────────────────────────────────────────────
// Story
// ─────────────────────────────────────────────────
export interface StoryChapter {
  id: string;
  chapter_number: number;
  title: string;
  narrative: string;
  unlock_rank: Rank | null;
  unlock_xp: number | null;
  unlock_streak: number | null;
  is_unlocked: boolean;
  unlocked_at: string | null;
}

// ─────────────────────────────────────────────────
// Pleasure Time
// ─────────────────────────────────────────────────
export interface PleasureTime {
  id: string;
  profile_id: string;
  earned_date: string;
  minutes_earned: number;
  minutes_used: number;
  source: string;
}

// ─────────────────────────────────────────────────
// Daily Quests
// ─────────────────────────────────────────────────
export interface DailyQuest {
  id: string;
  profile_id: string;
  quest_date: string;
  habit_ids: string[];
  completed: boolean;
  total_xp: number;
  completed_at: string | null;
}

// ─────────────────────────────────────────────────
// System Events
// ─────────────────────────────────────────────────
export type SystemEventType =
  | 'rank_up'
  | 'shadow_extract'
  | 'boss_victory'
  | 'streak_milestone'
  | 'quest_clear'
  | 'level_up';

export interface SystemEvent {
  id: string;
  profile_id: string;
  event_type: SystemEventType;
  title: string;
  message: string | null;
  xp_delta: number;
  is_read: boolean;
  created_at: string;
}

// ─────────────────────────────────────────────────
// Streak Freeze
// ─────────────────────────────────────────────────
export interface StreakFreeze {
  id: string;
  profile_id: string;
  earned_at: string;
  used_at: string | null;
  used_on_date: string | null;
  is_used: boolean;
}

// ─────────────────────────────────────────────────
// Rank History
// ─────────────────────────────────────────────────
export interface RankHistory {
  id: string;
  profile_id: string;
  from_rank: Rank;
  to_rank: Rank;
  xp_at_rank_up: number;
  promoted_at: string;
}

// ─────────────────────────────────────────────────
// Chests
// ─────────────────────────────────────────────────
export type ChestType = 'bronze' | 'silver' | 'gold' | 'shadow';

export interface Chest {
  id: string;
  profile_id: string;
  chest_type: ChestType;
  xp_reward: number;
  is_opened: boolean;
  earned_at: string;
  opened_at: string | null;
}

// ─────────────────────────────────────────────────
// Audio
// ─────────────────────────────────────────────────
export type AudioTrigger =
  | 'level_up'
  | 'quest_complete'
  | 'boss_appear'
  | 'shadow_extract'
  | 'arise'
  | 'daily_start';

export interface AudioFile {
  id: string;
  profile_id: string;
  trigger: AudioTrigger;
  label: string | null;
  storage_key: string;
  duration_ms: number | null;
  created_at: string;
}

// ─────────────────────────────────────────────────
// Workout / Training
// ─────────────────────────────────────────────────
export type WorkoutMode = 'home' | 'gym' | 'dumbbells';

export interface Exercise {
  id: string;
  name: string;
  description: string;
  attribute: AttributeKey;
  modes: WorkoutMode[];
  default_sets: number;
  default_reps: number;
  base_xp: number;
}
