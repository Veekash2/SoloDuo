import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { StoryChapter, Rank } from '../types';
import { RANK_ORDER } from '../lib/xp';

export function useStory(profileXP: number, profileRank: Rank, streakDays: number) {
  const [chapters, setChapters] = useState<StoryChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [newlyUnlocked, setNewlyUnlocked] = useState<StoryChapter[]>([]);

  const fetchAndUnlock = useCallback(async () => {
    const { data } = await supabase
      .from('story_chapters')
      .select('*')
      .order('chapter_number');
    if (!data) { setLoading(false); return; }

    const rankIdx = RANK_ORDER.indexOf(profileRank);
    const toUnlockIds: string[] = [];

    for (const ch of data) {
      if (ch.is_unlocked) continue;
      const rankMet = !ch.unlock_rank || rankIdx >= RANK_ORDER.indexOf(ch.unlock_rank as Rank);
      const xpMet   = !ch.unlock_xp   || profileXP >= ch.unlock_xp;
      const strMet  = !ch.unlock_streak || streakDays >= ch.unlock_streak;
      if (rankMet && xpMet && strMet) toUnlockIds.push(ch.id);
    }

    if (toUnlockIds.length > 0) {
      await supabase.from('story_chapters')
        .update({ is_unlocked: true, unlocked_at: new Date().toISOString() })
        .in('id', toUnlockIds);
    }

    const { data: fresh } = await supabase
      .from('story_chapters')
      .select('*')
      .order('chapter_number');

    if (fresh) {
      setChapters(fresh);
      if (toUnlockIds.length > 0) {
        setNewlyUnlocked(fresh.filter((c: StoryChapter) => toUnlockIds.includes(c.id)));
      }
    }
    setLoading(false);
  }, [profileXP, profileRank, streakDays]);

  useEffect(() => { fetchAndUnlock(); }, [fetchAndUnlock]);

  const unlockedCount = chapters.filter(c => c.is_unlocked).length;
  return { chapters, unlockedCount, loading, newlyUnlocked, refetch: fetchAndUnlock };
}
