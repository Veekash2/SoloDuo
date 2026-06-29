import React, { useRef, useCallback, useEffect } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { XPBar } from '../components/XPBar';
import { SystemMessage } from '../components/SystemMessage';
import { useProfile } from '../hooks/useProfile';
import { useHabits } from '../hooks/useHabits';
import { useShadows } from '../hooks/useShadows';
import { Habit } from '../types';
import { calcHabitXP } from '../lib/xp';

const ATTR_COLOR: Record<string, string> = {
  str: colors.str, agi: colors.agi, int: colors.int,
  vit: colors.vit, end: colors.end, sen: colors.sen,
};
const ATTR_ICON: Record<string, string> = {
  str: '⚔', agi: '⚡', int: '📖', vit: '💧', end: '🛡', sen: '👁',
};

function HabitRow({
  habit,
  done,
  streak,
  onToggle,
}: {
  habit: Habit;
  done: boolean;
  streak: number;
  onToggle: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const attrColor = ATTR_COLOR[habit.attribute] || colors.blue400;
  const xp = calcHabitXP(habit.base_xp, streak);

  const handlePress = useCallback(() => {
    if (!done) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1.03, duration: 120, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
      ]).start();
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 1, duration: 200, useNativeDriver: false }),
        Animated.timing(flashAnim, { toValue: 0, duration: 400, useNativeDriver: false }),
      ]).start();
    }
    onToggle();
  }, [done, onToggle]);

  const borderColor = flashAnim.interpolate({
    inputRange: [0, 1], outputRange: [colors.border, attrColor],
  });

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.85}>
      {/* Outer: scale only (native driver) */}
      <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: done ? 0.65 : 1 }}>
        {/* Inner: borderColor only (JS driver) */}
        <Animated.View style={[
          styles.habitRow,
          { borderColor },
          done && styles.habitRowDone,
        ]}>
        {/* Left accent */}
        <View style={[styles.habitAccent, { backgroundColor: attrColor }]} />

        {/* Icon */}
        <View style={[styles.habitIcon, { backgroundColor: attrColor + '22' }]}>
          <SLText style={styles.habitIconText}>{ATTR_ICON[habit.attribute]}</SLText>
        </View>

        {/* Info */}
        <View style={styles.habitInfo}>
          <SLText style={[styles.habitName, done && styles.strikethrough]}>{habit.name}</SLText>
          {habit.description ? (
            <SLText style={styles.habitDesc} numberOfLines={1}>{habit.description}</SLText>
          ) : null}
          <View style={styles.habitMeta}>
            <SLText style={[styles.metaChip, { color: attrColor }]}>
              {habit.attribute.toUpperCase()}
            </SLText>
            {habit.is_mandatory && (
              <SLText style={styles.mandatoryChip}>REQUIRED</SLText>
            )}
          </View>
        </View>

        {/* XP + checkmark */}
        <View style={styles.habitRight}>
          <SLText style={[styles.xpLabel, { color: done ? colors.textDim : colors.blue400 }]}>
            +{xp} XP
          </SLText>
          <View style={[styles.checkCircle, done && { backgroundColor: attrColor, borderColor: attrColor }]}>
            {done && <SLText style={styles.checkMark}>✓</SLText>}
          </View>
        </View>
        </Animated.View>
      </Animated.View>
    </TouchableOpacity>
  );
}

function XPFloater({ xp, visible }: { xp: number; visible: boolean }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      opacity.setValue(1);
      translateY.setValue(0);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 1000, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -40, duration: 1000, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  return (
    <Animated.View style={[styles.floater, { opacity, transform: [{ translateY }] }]}>
      <SLText style={styles.floaterText}>+{xp} XP</SLText>
    </Animated.View>
  );
}

export function QuestsScreen() {
  const navigation = useNavigation();
  const { profile, attributes, addXP, incrementAttribute, incrementStreak } = useProfile();
  const { habits, loading, completeHabit, uncompleteHabit, isCompletedToday,
    mandatoryDone, mandatoryCount, allMandatoryDone } = useHabits();

  const [lastXP, setLastXP] = React.useState(0);
  const [showFloater, setShowFloater] = React.useState(false);

  const { checkUnlocks } = useShadows();

  const streak = profile?.streak_days ?? 0;
  const mandatory = habits.filter(h => h.is_mandatory);
  const optional = habits.filter(h => !h.is_mandatory);

  // When all mandatory habits are done → increment streak + check shadow unlocks
  const streakIncrementedRef = useRef(false);
  useEffect(() => {
    if (allMandatoryDone && !streakIncrementedRef.current && profile) {
      streakIncrementedRef.current = true;
      incrementStreak().then(newStreak => {
        if (newStreak && profile) {
          checkUnlocks(newStreak, profile.rank);
        }
      });
    }
    if (!allMandatoryDone) streakIncrementedRef.current = false;
  }, [allMandatoryDone]);

  const handleToggle = useCallback(async (habit: Habit) => {
    const done = isCompletedToday(habit.id);
    if (done) {
      await uncompleteHabit(habit.id);
    } else {
      const xp = calcHabitXP(habit.base_xp, streak);
      await completeHabit(habit, xp);
      await addXP(xp);
      await incrementAttribute(habit.attribute as any, 1);
      setLastXP(xp);
      setShowFloater(false);
      setTimeout(() => setShowFloater(true), 50);
    }
  }, [isCompletedToday, streak, completeHabit, uncompleteHabit, addXP, incrementAttribute]);

  if (!profile) return (
    <View style={styles.root}>
      <SystemMessage message="Loading missions..." />
    </View>
  );

  const pct = mandatoryCount > 0 ? mandatoryDone / mandatoryCount : 0;

  return (
    <View style={styles.root}>
      <XPFloater xp={lastXP} visible={showFloater} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <SLText style={styles.backText}>← BACK</SLText>
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <SLText variant="caption" style={styles.headerSub}>DAILY SYSTEM</SLText>
          <SLText variant="title" style={styles.headerTitle}>MISSIONS</SLText>
        </View>
      </View>

      {/* XP bar */}
      <View style={styles.xpBarWrap}>
        <XPBar totalXP={profile.total_xp} rank={profile.rank} />
      </View>

      {/* Progress */}
      <View style={styles.progressCard}>
        <View style={styles.progressTopRow}>
          <SLText style={styles.progressLabel}>MANDATORY MISSIONS</SLText>
          <SLText style={[styles.progressCount, allMandatoryDone && { color: colors.blue400 }]}>
            {mandatoryDone}/{mandatoryCount}
          </SLText>
        </View>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: `${pct * 100}%` }]} />
        </View>
        {allMandatoryDone && (
          <SystemMessage message="All mandatory missions complete. Free time unlocked." />
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {/* Mandatory */}
        <SLText variant="caption" style={styles.sectionLabel}>REQUIRED MISSIONS</SLText>
        {loading
          ? <SystemMessage message="Scanning dungeon for missions..." />
          : mandatory.map(h => (
              <HabitRow
                key={h.id}
                habit={h}
                done={isCompletedToday(h.id)}
                streak={streak}
                onToggle={() => handleToggle(h)}
              />
            ))
        }

        {/* Optional */}
        {optional.length > 0 && (
          <>
            <SLText variant="caption" style={[styles.sectionLabel, { marginTop: 16 }]}>
              BONUS MISSIONS
            </SLText>
            {optional.map(h => (
              <HabitRow
                key={h.id}
                habit={h}
                done={isCompletedToday(h.id)}
                streak={streak}
                onToggle={() => handleToggle(h)}
              />
            ))}
          </>
        )}

        {/* Streak info */}
        <View style={styles.streakInfo}>
          <SystemMessage message={
            streak >= 100 ? `${streak} day streak  ·  3× XP multiplier active` :
            streak >= 30  ? `${streak} day streak  ·  2× XP multiplier active` :
            streak >= 7   ? `${streak} day streak  ·  1.5× XP multiplier active` :
                            `${streak} day streak  ·  Complete all missions daily to build your multiplier`
          } />
        </View>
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
  headerRight: {},
  headerSub: { color: colors.textDim, marginBottom: 1 },
  headerTitle: { fontSize: 26, fontWeight: '900', letterSpacing: 3, color: colors.text },

  xpBarWrap: { paddingHorizontal: 16, marginBottom: 10 },

  progressCard: {
    marginHorizontal: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    gap: 8,
    marginBottom: 12,
  },
  progressTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { fontSize: 9, fontWeight: '800', color: colors.text, letterSpacing: 2 },
  progressCount: { fontSize: 13, fontWeight: '900', color: colors.blue500 },
  progressTrack: {
    height: 5, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', backgroundColor: colors.blue500, borderRadius: 3,
    shadowColor: colors.blue400, shadowOpacity: 0.9, shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },

  list: { paddingHorizontal: 16, paddingTop: 4 },
  sectionLabel: { color: colors.textDim, marginBottom: 8 },

  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 7,
    overflow: 'hidden',
    gap: 10,
    paddingRight: 12,
    paddingVertical: 10,
  },
  habitRowDone: { backgroundColor: colors.bg },
  habitAccent: { width: 3, height: '100%', borderRadius: 2, alignSelf: 'stretch' },
  habitIcon: {
    width: 36, height: 36, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  habitIconText: { fontSize: 18 },
  habitInfo: { flex: 1 },
  habitName: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 2 },
  strikethrough: { textDecorationLine: 'line-through', color: colors.textDim },
  habitDesc: { fontSize: 9, color: colors.textMuted, marginBottom: 4 },
  habitMeta: { flexDirection: 'row', gap: 6 },
  metaChip: { fontSize: 7, fontWeight: '900', letterSpacing: 1 },
  mandatoryChip: {
    fontSize: 7, fontWeight: '900', letterSpacing: 1,
    color: colors.purple400,
  },
  habitRight: { alignItems: 'center', gap: 5 },
  xpLabel: { fontSize: 9, fontWeight: '800' },
  checkCircle: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 1.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  checkMark: { fontSize: 12, color: colors.bg, fontWeight: '900' },

  streakInfo: { marginTop: 12 },

  floater: {
    position: 'absolute',
    top: 140,
    alignSelf: 'center',
    zIndex: 100,
    backgroundColor: 'transparent',
  },
  floaterText: {
    fontSize: 22, fontWeight: '900', color: colors.blue400,
    textShadowColor: colors.blue500,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
});
