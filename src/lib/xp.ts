import { Rank } from '../types';

export const RANK_THRESHOLDS: Record<Rank, number> = {
  E: 0,
  D: 500,
  C: 2000,
  B: 6000,
  A: 15000,
  S: 35000,
  National: 80000,
  Monarch: 200000,
};

export const RANK_ORDER: Rank[] = ['E', 'D', 'C', 'B', 'A', 'S', 'National', 'Monarch'];

export const RANK_COLORS: Record<Rank, string> = {
  E: '#9ca3af',
  D: '#60a5fa',
  C: '#34d399',
  B: '#818cf8',
  A: '#f59e0b',
  S: '#ef4444',
  National: '#c084fc',
  Monarch: '#a855f7',
};

export const RANK_LABELS: Record<Rank, string> = {
  E: 'E-Rank Hunter',
  D: 'D-Rank Hunter',
  C: 'C-Rank Hunter',
  B: 'B-Rank Hunter',
  A: 'A-Rank Hunter',
  S: 'S-Rank Hunter',
  National: 'National Level Hunter',
  Monarch: 'Shadow Monarch',
};

export function getRankFromXP(xp: number): Rank {
  const ranks = RANK_ORDER.slice().reverse();
  for (const rank of ranks) {
    if (xp >= RANK_THRESHOLDS[rank]) return rank;
  }
  return 'E';
}

export function getNextRank(current: Rank): Rank | null {
  const idx = RANK_ORDER.indexOf(current);
  if (idx === RANK_ORDER.length - 1) return null;
  return RANK_ORDER[idx + 1];
}

export function getXPProgress(xp: number): { current: number; required: number; percent: number } {
  const rank = getRankFromXP(xp);
  const next = getNextRank(rank);
  const currentThreshold = RANK_THRESHOLDS[rank];
  const nextThreshold = next ? RANK_THRESHOLDS[next] : RANK_THRESHOLDS[rank] + 50000;
  const current = xp - currentThreshold;
  const required = nextThreshold - currentThreshold;
  return { current, required, percent: Math.min(current / required, 1) };
}

export function getStreakMultiplier(streak: number): number {
  if (streak >= 100) return 3;
  if (streak >= 30) return 2;
  if (streak >= 7) return 1.5;
  return 1;
}

export function calcHabitXP(baseXP: number, streak: number): number {
  return Math.round(baseXP * getStreakMultiplier(streak));
}
