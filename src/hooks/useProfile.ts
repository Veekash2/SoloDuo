import { useState, useEffect, useCallback } from 'react';
import { supabase, PROFILE_ID } from '../lib/supabase';
import { Profile, Attributes, AttributeKey } from '../types';
import { getRankFromXP } from '../lib/xp';

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [attributes, setAttributes] = useState<Attributes | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    const [profileRes, attrRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', PROFILE_ID).single(),
      supabase.from('attributes').select('*').eq('profile_id', PROFILE_ID).single(),
    ]);
    if (profileRes.data) {
      const p = profileRes.data as Profile;
      setProfile(p);
      // Check streak on load: if last_active was before yesterday, reset
      if (p.last_active) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const lastActive = new Date(p.last_active);
        lastActive.setHours(0, 0, 0, 0);
        if (lastActive < yesterday && p.streak_days > 0) {
          const { data: reset } = await supabase
            .from('profiles')
            .update({ streak_days: 0 })
            .eq('id', PROFILE_ID)
            .select()
            .single();
          if (reset) setProfile(reset);
        }
      }
    }
    if (attrRes.data) setAttributes(attrRes.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const addXP = useCallback(async (amount: number) => {
    if (!profile) return;
    const newXP = profile.total_xp + amount;
    const newRank = getRankFromXP(newXP);
    const didRankUp = newRank !== profile.rank;
    const { data } = await supabase
      .from('profiles')
      .update({ total_xp: newXP, rank: newRank })
      .eq('id', PROFILE_ID)
      .select()
      .single();
    if (data) setProfile(data);
    // Log rank-up event
    if (didRankUp) {
      await supabase.from('rank_history').insert({
        profile_id: PROFILE_ID, from_rank: profile.rank, to_rank: newRank, xp_at_rank_up: newXP,
      });
      await supabase.from('system_events').insert({
        profile_id: PROFILE_ID, event_type: 'rank_up',
        title: `[ RANK UP ]  ${profile.rank} → ${newRank}`,
        message: `You have advanced to ${newRank}-Rank. The shadows grow in your wake.`,
        xp_delta: amount,
      });
    }
    return { newXP, didRankUp, newRank };
  }, [profile]);

  const incrementAttribute = useCallback(async (attr: AttributeKey, amount: number) => {
    if (!attributes) return;
    const newVal = ((attributes as any)[attr] as number) + amount;
    const { data } = await supabase
      .from('attributes')
      .update({ [attr]: newVal, updated_at: new Date().toISOString() })
      .eq('profile_id', PROFILE_ID)
      .select()
      .single();
    if (data) setAttributes(data);
  }, [attributes]);

  // Call this when all mandatory habits are completed for the day
  const incrementStreak = useCallback(async () => {
    if (!profile) return;
    const todayStr = new Date().toISOString().split('T')[0];
    // Don't double-increment if already marked active today
    if (profile.last_active === todayStr) return;
    const newStreak = profile.streak_days + 1;
    const longest = Math.max(newStreak, profile.longest_streak);
    const { data } = await supabase
      .from('profiles')
      .update({ streak_days: newStreak, longest_streak: longest, last_active: todayStr })
      .eq('id', PROFILE_ID)
      .select()
      .single();
    if (data) setProfile(data);
    // Streak milestone events
    if ([7, 14, 30, 50, 100, 200, 365].includes(newStreak)) {
      await supabase.from('system_events').insert({
        profile_id: PROFILE_ID, event_type: 'streak_milestone',
        title: `[ STREAK ]  ${newStreak} Days`,
        message: `${newStreak} consecutive days of missions completed. The Shadow Army grows stronger.`,
        xp_delta: 0,
      });
    }
    return newStreak;
  }, [profile]);

  const updateStreak = useCallback(async (streak: number) => {
    const { data } = await supabase
      .from('profiles')
      .update({ streak_days: streak, last_active: new Date().toISOString() })
      .eq('id', PROFILE_ID)
      .select()
      .single();
    if (data) setProfile(data);
  }, []);

  return {
    profile, attributes, loading,
    refetch: fetchProfile,
    addXP, incrementAttribute, incrementStreak, updateStreak,
  };
}
