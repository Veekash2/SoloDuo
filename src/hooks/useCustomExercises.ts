import { useState, useEffect, useCallback } from 'react';
import { supabase, PROFILE_ID } from '../lib/supabase';
import { Exercise, WorkoutMode, AttributeKey } from '../types';

export interface CustomExerciseInput {
  name: string;
  attribute: AttributeKey;
  modes: WorkoutMode[];
  default_sets: number;
  default_reps: number;
  base_xp: number;
}

function rowToExercise(row: any): Exercise {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? '',
    attribute: row.attribute as AttributeKey,
    modes: row.modes as WorkoutMode[],
    default_sets: row.default_sets,
    default_reps: row.default_reps,
    base_xp: row.base_xp,
  };
}

export function useCustomExercises() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    const { data } = await supabase
      .from('custom_exercises')
      .select('*')
      .eq('profile_id', PROFILE_ID)
      .order('created_at', { ascending: true });
    if (data) setExercises(data.map(rowToExercise));
    setLoading(false);
  }, []);

  useEffect(() => { refetch(); }, [refetch]);

  const addExercise = useCallback(async (input: CustomExerciseInput) => {
    const { data, error } = await supabase
      .from('custom_exercises')
      .insert({ ...input, profile_id: PROFILE_ID, description: '' })
      .select()
      .single();
    if (data && !error) setExercises(prev => [...prev, rowToExercise(data)]);
  }, []);

  const deleteExercise = useCallback(async (id: string) => {
    await supabase.from('custom_exercises').delete().eq('id', id);
    setExercises(prev => prev.filter(e => e.id !== id));
  }, []);

  return { exercises, loading, addExercise, deleteExercise, refetch };
}
