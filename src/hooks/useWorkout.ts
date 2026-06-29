import { useState, useCallback } from 'react';
import { supabase, PROFILE_ID } from '../lib/supabase';
import { WorkoutSession, WorkoutExerciseLog, WorkoutMode, Exercise } from '../types';
import { calcHabitXP } from '../lib/xp';

export function useWorkout() {
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [sessionLogs, setSessionLogs] = useState<WorkoutExerciseLog[]>([]);

  const startSession = useCallback(async (mode: WorkoutMode) => {
    const { data } = await supabase
      .from('workout_sessions')
      .insert({ profile_id: PROFILE_ID, mode })
      .select()
      .single();
    if (data) {
      setActiveSession(data);
      setSessionLogs([]);
    }
    return data;
  }, []);

  const logExercise = useCallback(async (
    exercise: Exercise,
    setsDone: number,
    repsDone: number,
    weightKg: number | null,
    streak: number,
  ) => {
    if (!activeSession) return null;
    const xp = calcHabitXP(exercise.base_xp, streak);
    const { data } = await supabase
      .from('workout_exercise_logs')
      .insert({
        session_id: activeSession.id,
        profile_id: PROFILE_ID,
        exercise_id: exercise.id,
        exercise_name: exercise.name,
        attribute: exercise.attribute,
        sets_done: setsDone,
        reps_done: repsDone,
        weight_kg: weightKg,
        xp_earned: xp,
      })
      .select()
      .single();
    if (data) setSessionLogs(prev => [...prev, data]);
    return data;
  }, [activeSession]);

  const finishSession = useCallback(async () => {
    if (!activeSession) return null;
    const totalXP = sessionLogs.reduce((sum, l) => sum + l.xp_earned, 0);
    const durationSecs = Math.round(
      (Date.now() - new Date(activeSession.started_at).getTime()) / 1000
    );
    const { data } = await supabase
      .from('workout_sessions')
      .update({ finished_at: new Date().toISOString(), duration_secs: durationSecs, total_xp: totalXP })
      .eq('id', activeSession.id)
      .select()
      .single();
    setActiveSession(null);
    setSessionLogs([]);
    return { session: data, totalXP, durationSecs };
  }, [activeSession, sessionLogs]);

  return { activeSession, sessionLogs, startSession, logExercise, finishSession };
}
