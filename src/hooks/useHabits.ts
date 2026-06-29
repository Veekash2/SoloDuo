import { useState, useEffect, useCallback } from 'react';
import { supabase, PROFILE_ID } from '../lib/supabase';
import { Habit, HabitLog } from '../types';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [todayLogs, setTodayLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const fetchHabits = useCallback(async () => {
    const [habitsRes, logsRes] = await Promise.all([
      supabase.from('habits').select('*').eq('profile_id', PROFILE_ID).eq('is_active', true).order('is_mandatory', { ascending: false }),
      supabase.from('habit_logs').select('*').eq('profile_id', PROFILE_ID).gte('completed_at', todayStart.toISOString()),
    ]);
    if (habitsRes.data) setHabits(habitsRes.data);
    if (logsRes.data) setTodayLogs(logsRes.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchHabits(); }, [fetchHabits]);

  const completeHabit = useCallback(async (habit: Habit, xpEarned: number) => {
    const log: Omit<HabitLog, 'id'> = {
      habit_id: habit.id,
      profile_id: PROFILE_ID,
      completed_at: new Date().toISOString(),
      xp_earned: xpEarned,
      streak_day: 1,
    };
    const { data } = await supabase.from('habit_logs').insert(log).select().single();
    if (data) setTodayLogs(prev => [...prev, data]);
    return data;
  }, []);

  const uncompleteHabit = useCallback(async (habitId: string) => {
    await supabase.from('habit_logs')
      .delete()
      .eq('habit_id', habitId)
      .eq('profile_id', PROFILE_ID)
      .gte('completed_at', todayStart.toISOString());
    setTodayLogs(prev => prev.filter(l => l.habit_id !== habitId));
  }, []);

  const addHabit = useCallback(async (habit: Omit<Habit, 'id' | 'created_at'>) => {
    const { data } = await supabase.from('habits').insert(habit).select().single();
    if (data) setHabits(prev => [...prev, data]);
    return data;
  }, []);

  const isCompletedToday = useCallback((habitId: string) => {
    return todayLogs.some(l => l.habit_id === habitId);
  }, [todayLogs]);

  const completedCount = habits.filter(h => isCompletedToday(h.id)).length;
  const mandatoryCount = habits.filter(h => h.is_mandatory).length;
  const mandatoryDone = habits.filter(h => h.is_mandatory && isCompletedToday(h.id)).length;
  const allMandatoryDone = mandatoryDone === mandatoryCount && mandatoryCount > 0;

  return { habits, todayLogs, loading, refetch: fetchHabits, completeHabit, uncompleteHabit, addHabit, isCompletedToday, completedCount, mandatoryCount, mandatoryDone, allMandatoryDone };
}
