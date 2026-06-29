import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, TextInput, Animated,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { SystemMessage } from '../components/SystemMessage';
import { useWorkout } from '../hooks/useWorkout';
import { useProfile } from '../hooks/useProfile';
import { EXERCISES } from '../lib/data';
import { Exercise, WorkoutMode } from '../types';
import { calcHabitXP } from '../lib/xp';
import { RootStackParamList } from '../navigation';

type WorkoutRouteProps = RouteProp<RootStackParamList, 'WorkoutActive'>;

const ATTR_COLOR: Record<string, string> = {
  str: colors.str, agi: colors.agi, int: colors.int,
  vit: colors.vit, end: colors.end, sen: colors.sen,
};

function useTimer(running: boolean) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');
  return { elapsed, display: `${mm}:${ss}` };
}

function ExerciseTile({
  exercise,
  streak,
  onLog,
}: {
  exercise: Exercise;
  streak: number;
  onLog: (sets: number, reps: number, weight: number | null) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [sets, setSets] = useState(String(exercise.default_sets));
  const [reps, setReps] = useState(String(exercise.default_reps));
  const [weight, setWeight] = useState('');
  const [logged, setLogged] = useState(false);
  const attrColor = ATTR_COLOR[exercise.attribute] || colors.blue400;
  const xp = calcHabitXP(exercise.base_xp, streak);

  const handleLog = () => {
    onLog(parseInt(sets) || 0, parseInt(reps) || 0, weight ? parseFloat(weight) : null);
    setLogged(true);
    setExpanded(false);
  };

  return (
    <View style={[styles.tile, logged && styles.tileLogged, { borderLeftColor: attrColor }]}>
      <TouchableOpacity
        style={styles.tileHeader}
        onPress={() => !logged && setExpanded(e => !e)}
        activeOpacity={0.8}
      >
        <View style={styles.tileLeft}>
          <SLText style={[styles.tileName, logged && { color: colors.textDim, textDecorationLine: 'line-through' }]}>
            {exercise.name}
          </SLText>
          <SLText style={styles.tileDefault}>
            {exercise.default_sets}×{exercise.default_reps === 0 ? 'min' : exercise.default_reps}
          </SLText>
        </View>
        <View style={styles.tileRight}>
          <SLText style={[styles.tileXP, { color: logged ? colors.textDim : colors.blue400 }]}>
            +{xp} XP
          </SLText>
          {logged
            ? <SLText style={[styles.doneTag, { color: attrColor }]}>✓ DONE</SLText>
            : <SLText style={styles.tapTag}>{expanded ? '▲' : '▼'}</SLText>
          }
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.tileForm}>
          <View style={styles.formRow}>
            <View style={styles.formField}>
              <SLText style={styles.formLabel}>SETS</SLText>
              <TextInput
                style={styles.formInput}
                value={sets}
                onChangeText={setSets}
                keyboardType="number-pad"
                placeholderTextColor={colors.textDim}
              />
            </View>
            <View style={styles.formField}>
              <SLText style={styles.formLabel}>REPS</SLText>
              <TextInput
                style={styles.formInput}
                value={reps}
                onChangeText={setReps}
                keyboardType="number-pad"
                placeholderTextColor={colors.textDim}
              />
            </View>
            <View style={styles.formField}>
              <SLText style={styles.formLabel}>KG (opt)</SLText>
              <TextInput
                style={styles.formInput}
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
                placeholder="BW"
                placeholderTextColor={colors.textDim}
              />
            </View>
          </View>
          <TouchableOpacity style={styles.logBtn} onPress={handleLog} activeOpacity={0.8}>
            <SLText style={styles.logBtnText}>LOG EXERCISE</SLText>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export function WorkoutActiveScreen() {
  const navigation = useNavigation();
  const route = useRoute<WorkoutRouteProps>();
  const mode: WorkoutMode = route.params?.mode ?? 'home';
  const { profile } = useProfile();
  const { activeSession, sessionLogs, startSession, logExercise, finishSession } = useWorkout();
  const [started, setStarted] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const { display } = useTimer(started && !finishing);

  const exercises = EXERCISES.filter(e => e.modes.includes(mode));
  const streak = profile?.streak_days ?? 0;
  const totalXP = sessionLogs.reduce((s, l) => s + l.xp_earned, 0);

  useEffect(() => {
    startSession(mode).then(() => setStarted(true));
  }, []);

  const handleLog = useCallback(async (
    exercise: Exercise, sets: number, reps: number, weight: number | null,
  ) => {
    await logExercise(exercise, sets, reps, weight, streak);
  }, [logExercise, streak]);

  const handleFinish = useCallback(async () => {
    setFinishing(true);
    await finishSession();
    navigation.goBack();
  }, [finishSession, navigation]);

  const modeLabel = mode === 'home' ? 'HOME TRAINING' : mode === 'gym' ? 'GYM SESSION' : 'DUMBBELL SESSION';

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <SLText style={styles.backText}>← BACK</SLText>
        </TouchableOpacity>
        <View>
          <SLText variant="caption" style={styles.headerSub}>{modeLabel}</SLText>
          <SLText variant="title" style={styles.headerTitle}>ACTIVE SESSION</SLText>
        </View>
      </View>

      {/* Timer + XP strip */}
      <View style={styles.statsStrip}>
        <View style={styles.stripItem}>
          <SLText style={styles.stripValue}>{display}</SLText>
          <SLText style={styles.stripLabel}>ELAPSED</SLText>
        </View>
        <View style={styles.stripDivider} />
        <View style={styles.stripItem}>
          <SLText style={[styles.stripValue, { color: colors.blue400 }]}>{totalXP}</SLText>
          <SLText style={styles.stripLabel}>XP EARNED</SLText>
        </View>
        <View style={styles.stripDivider} />
        <View style={styles.stripItem}>
          <SLText style={styles.stripValue}>{sessionLogs.length}</SLText>
          <SLText style={styles.stripLabel}>EXERCISES</SLText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        <SystemMessage message={`Tap an exercise to log sets. Higher weight = bonus XP.`} />
        <View style={{ height: 10 }} />

        {exercises.map(ex => (
          <ExerciseTile
            key={ex.id}
            exercise={ex}
            streak={streak}
            onLog={(sets, reps, weight) => handleLog(ex, sets, reps, weight)}
          />
        ))}

        <View style={{ height: 20 }} />
        <TouchableOpacity
          style={[styles.finishBtn, sessionLogs.length === 0 && styles.finishBtnDisabled]}
          onPress={handleFinish}
          disabled={sessionLogs.length === 0}
          activeOpacity={0.8}
        >
          <SLText style={styles.finishBtnText}>
            COMPLETE SESSION  ·  +{totalXP} XP
          </SLText>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 12,
    gap: 12,
  },
  backBtn: { paddingBottom: 4 },
  backText: { fontSize: 9, color: colors.blue400, letterSpacing: 1.5, fontWeight: '800' },
  headerSub: { color: colors.textDim, marginBottom: 1 },
  headerTitle: { fontSize: 26, fontWeight: '900', letterSpacing: 3, color: colors.text },

  statsStrip: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    marginBottom: 14,
  },
  stripItem: { flex: 1, alignItems: 'center' },
  stripValue: { fontSize: 20, fontWeight: '900', color: colors.text },
  stripLabel: { fontSize: 7, color: colors.textDim, letterSpacing: 1.5, marginTop: 2 },
  stripDivider: { width: 1, backgroundColor: colors.border },

  list: { paddingHorizontal: 14 },

  tile: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderRadius: 8,
    marginBottom: 7,
    overflow: 'hidden',
  },
  tileLogged: { opacity: 0.55 },
  tileHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12 },
  tileLeft: {},
  tileName: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 2 },
  tileDefault: { fontSize: 9, color: colors.textDim },
  tileRight: { alignItems: 'flex-end', gap: 3 },
  tileXP: { fontSize: 10, fontWeight: '800' },
  doneTag: { fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  tapTag: { fontSize: 10, color: colors.textDim },

  tileForm: { borderTopWidth: 1, borderColor: colors.border, padding: 12 },
  formRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  formField: { flex: 1 },
  formLabel: { fontSize: 7, color: colors.textDim, letterSpacing: 1.5, marginBottom: 4 },
  formInput: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    padding: 8,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  logBtn: {
    backgroundColor: colors.blue700,
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },
  logBtnText: { fontSize: 11, fontWeight: '900', color: colors.text, letterSpacing: 1.5 },

  finishBtn: {
    backgroundColor: colors.blue600,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: colors.blue400,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  finishBtnDisabled: { backgroundColor: colors.surface, shadowOpacity: 0 },
  finishBtnText: { fontSize: 13, fontWeight: '900', color: colors.text, letterSpacing: 1.5 },
});
