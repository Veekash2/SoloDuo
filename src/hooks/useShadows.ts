import { useState, useEffect, useCallback } from 'react';
import { supabase, PROFILE_ID } from '../lib/supabase';
import { Shadow, Rank } from '../types';
import { RANK_ORDER } from '../lib/xp';

// Maps shadow_key → (streakDays, rankIdx) → should unlock?
const UNLOCK_CONDITIONS: Record<string, (s: number, r: number) => boolean> = {
  iron:    (s)    => s >= 30,
  tusk:    (s)    => s >= 30,
  tank:    (s)    => s >= 20,
  swift:   (s)    => s >= 25,
  scholar: (s)    => s >= 25,
  void:    (s)    => s >= 100,
  igris:   (_, r) => r >= RANK_ORDER.indexOf('A'),
  beru:    (_, r) => r >= RANK_ORDER.indexOf('S'),
  bellion: (_, r) => r >= RANK_ORDER.indexOf('S'),
  monarch: (_, r) => r >= RANK_ORDER.indexOf('Monarch'),
};

export function useShadows() {
  const [shadows, setShadows] = useState<Shadow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchShadows = useCallback(async () => {
    const { data } = await supabase
      .from('shadows')
      .select('*')
      .eq('profile_id', PROFILE_ID)
      .order('power_level', { ascending: false });
    if (data) setShadows(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchShadows(); }, [fetchShadows]);

  const unlockShadow = useCallback(async (shadowKey: string) => {
    const { data } = await supabase
      .from('shadows')
      .update({ is_unlocked: true, unlocked_at: new Date().toISOString() })
      .eq('profile_id', PROFILE_ID)
      .eq('shadow_key', shadowKey)
      .select()
      .single();
    if (data) setShadows(prev => prev.map(s => s.shadow_key === shadowKey ? data : s));
    return data;
  }, []);

  // Check and auto-unlock shadows based on current progress
  const checkUnlocks = useCallback(async (streakDays: number, rank: Rank): Promise<Shadow[]> => {
    const rankIdx = RANK_ORDER.indexOf(rank);
    const toUnlock = shadows.filter(s => {
      if (s.is_unlocked) return false;
      const cond = UNLOCK_CONDITIONS[s.shadow_key];
      return cond && cond(streakDays, rankIdx);
    });
    if (toUnlock.length === 0) return [];

    const results = await Promise.all(
      toUnlock.map(s =>
        supabase.from('shadows')
          .update({ is_unlocked: true, unlocked_at: new Date().toISOString() })
          .eq('profile_id', PROFILE_ID)
          .eq('shadow_key', s.shadow_key)
          .select()
          .single()
      )
    );
    const newlyUnlocked = results.map(r => r.data).filter(Boolean) as Shadow[];

    if (newlyUnlocked.length > 0) {
      setShadows(prev => prev.map(s => {
        const updated = newlyUnlocked.find(u => u.shadow_key === s.shadow_key);
        return updated ?? s;
      }));
      // Log system events for each unlock
      await Promise.all(
        newlyUnlocked.map(s =>
          supabase.from('system_events').insert({
            profile_id: PROFILE_ID,
            event_type: 'shadow_extract',
            title: `[ SHADOW EXTRACTED ]  ${s.name}`,
            message: `"${s.ability}" — ${s.unlock_condition}`,
            xp_delta: 0,
          })
        )
      );
    }

    return newlyUnlocked;
  }, [shadows]);

  const unlockedCount  = shadows.filter(s => s.is_unlocked).length;
  const unlockedShadows = shadows.filter(s => s.is_unlocked);
  const lockedShadows  = shadows.filter(s => !s.is_unlocked);

  return {
    shadows, unlockedCount, unlockedShadows, lockedShadows,
    loading, refetch: fetchShadows, unlockShadow, checkUnlocks,
  };
}
