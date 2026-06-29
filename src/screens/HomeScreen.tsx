import React, { useEffect, useRef } from 'react';
import {
  View, ScrollView, StyleSheet, Animated, Dimensions, TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { XPBar } from '../components/XPBar';
import { StatBar } from '../components/StatBar';
import { SystemMessage } from '../components/SystemMessage';
import { useProfile } from '../hooks/useProfile';
import { useHabits } from '../hooks/useHabits';
import { useSystemEvents } from '../hooks/useSystemEvents';
import { AttributeKey } from '../types';
import { RootStackParamList } from '../navigation';

const { width } = Dimensions.get('window');
const ATTR_KEYS: AttributeKey[] = ['str', 'agi', 'int', 'vit', 'end', 'sen'];

function PortalRing({ size, delay, color }: { size: number; delay: number; color: string }) {
  const opacity = useRef(new Animated.Value(0.6)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, { toValue: 0.15, duration: 2000, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.08, duration: 2000, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(opacity, { toValue: 0.6, duration: 2000, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 0.9, duration: 2000, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.portalRing,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: color,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
}

function JinWooSVG() {
  return (
    <View style={styles.jinwooContainer}>
      {/* Silhouette of Jin-Woo standing */}
      <View style={styles.shadowFigure}>
        {/* Head */}
        <View style={[styles.head]} />
        {/* Body */}
        <View style={styles.torso} />
        {/* Coat cape effect */}
        <View style={styles.capeLeft} />
        <View style={styles.capeRight} />
        {/* Legs */}
        <View style={styles.legsRow}>
          <View style={styles.leg} />
          <View style={styles.leg} />
        </View>
        {/* Glow beneath feet */}
        <View style={styles.footGlow} />
      </View>
    </View>
  );
}

function StreakBanner({ streak }: { streak: number }) {
  const multiplier = streak >= 100 ? 3 : streak >= 30 ? 2 : streak >= 7 ? 1.5 : 1;
  const glowColor = streak >= 100 ? colors.purple400 : streak >= 30 ? colors.blue400 : streak >= 7 ? colors.blue500 : colors.textDim;
  return (
    <View style={[styles.streakBanner, { borderColor: glowColor }]}>
      <SLText style={[styles.streakFlame, { color: glowColor }]}>🔥</SLText>
      <View>
        <SLText style={[styles.streakCount, { color: glowColor }]}>{streak} DAY STREAK</SLText>
        <SLText style={styles.streakMultiplier}>{multiplier}x XP MULTIPLIER</SLText>
      </View>
    </View>
  );
}

function QuestProgress({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? done / total : 0;
  return (
    <View style={styles.questCard}>
      <View style={styles.questHeader}>
        <SLText style={styles.questTitle}>DAILY MISSIONS</SLText>
        <SLText style={styles.questCount}>{done}/{total}</SLText>
      </View>
      <View style={styles.questTrack}>
        <View style={[styles.questFill, { width: `${pct * 100}%` }]} />
      </View>
      {pct === 1 && (
        <SystemMessage message="All daily missions cleared. The shadows grow stronger." />
      )}
    </View>
  );
}

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { profile, attributes, loading: profileLoading } = useProfile();
  const { mandatoryDone, mandatoryCount, allMandatoryDone } = useHabits();
  const { unreadCount } = useSystemEvents(1);

  if (profileLoading || !profile || !attributes) {
    return (
      <View style={styles.loadingContainer}>
        <SystemMessage message="Initializing Hunter System..." />
      </View>
    );
  }

  const totalXP = profile.total_xp;
  const rank = profile.rank;
  const streak = profile.streak_days;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Portal backdrop */}
      <View style={styles.portalArea}>
        <PortalRing size={220} delay={0} color={colors.blue600} />
        <PortalRing size={160} delay={400} color={colors.purple600} />
        <PortalRing size={100} delay={800} color={colors.blue400} />
        <JinWooSVG />
      </View>

      {/* Notification bell */}
      <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Events')}>
        <SLText style={styles.bellIcon}>🔔</SLText>
        {unreadCount > 0 && (
          <View style={styles.bellBadge}>
            <SLText style={styles.bellBadgeText}>{unreadCount}</SLText>
          </View>
        )}
      </TouchableOpacity>

      {/* Hunter name & title */}
      <View style={styles.identityBlock}>
        <SLText variant="caption" style={styles.titleLabel}>SHADOW MONARCH</SLText>
        <SLText variant="title" style={styles.hunterName}>SUNG JIN-WOO</SLText>
        <SLText style={styles.subtitle}>Arise. The shadows await your command.</SLText>
      </View>

      {/* XP bar */}
      <View style={styles.section}>
        <XPBar totalXP={totalXP} rank={rank} />
      </View>

      {/* Streak */}
      <View style={styles.section}>
        <StreakBanner streak={streak} />
      </View>

      {/* Attributes grid */}
      <View style={styles.section}>
        <SLText variant="caption" style={styles.sectionLabel}>ATTRIBUTES</SLText>
        <View style={styles.statsGrid}>
          {ATTR_KEYS.map(k => (
            <StatBar
              key={k}
              attr={k}
              value={(attributes as any)[k] ?? 0}
              compact
            />
          ))}
        </View>
      </View>

      {/* Quest progress */}
      <TouchableOpacity style={styles.section} onPress={() => navigation.navigate('Quests')} activeOpacity={0.85}>
        <QuestProgress done={mandatoryDone} total={mandatoryCount} />
        <SLText style={styles.viewAllBtn}>VIEW ALL MISSIONS →</SLText>
      </TouchableOpacity>

      {/* System messages */}
      <View style={[styles.section, { gap: 6 }]}>
        <SystemMessage message={`Level: ${rank} Hunter  |  Total XP: ${totalXP.toLocaleString()}`} />
        {allMandatoryDone && (
          <SystemMessage message="Mandatory missions complete. Free time unlocked." />
        )}
      </View>

      <View style={{ height: 16 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 48 },
  loadingContainer: { flex: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: 24 },

  portalArea: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 220,
    marginBottom: 8,
  },
  portalRing: {
    position: 'absolute',
    borderWidth: 1.5,
  },
  jinwooContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 180,
  },
  shadowFigure: { alignItems: 'center' },
  head: {
    width: 28,
    height: 32,
    borderRadius: 14,
    backgroundColor: colors.blue900,
    borderWidth: 1,
    borderColor: colors.blue600,
    marginBottom: 2,
  },
  torso: {
    width: 36,
    height: 48,
    backgroundColor: colors.blue900,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.blue700,
  },
  capeLeft: {
    position: 'absolute',
    top: 36,
    left: -14,
    width: 18,
    height: 52,
    backgroundColor: colors.blue950 ?? colors.bg,
    borderRadius: 4,
    transform: [{ rotate: '-8deg' }],
  },
  capeRight: {
    position: 'absolute',
    top: 36,
    right: -14,
    width: 18,
    height: 52,
    backgroundColor: colors.blue950 ?? colors.bg,
    borderRadius: 4,
    transform: [{ rotate: '8deg' }],
  },
  legsRow: { flexDirection: 'row', gap: 6, marginTop: 2 },
  leg: {
    width: 14,
    height: 38,
    backgroundColor: colors.blue900,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.blue700,
  },
  footGlow: {
    width: 60,
    height: 6,
    borderRadius: 30,
    backgroundColor: colors.blue500,
    marginTop: 4,
    opacity: 0.25,
  },

  identityBlock: { alignItems: 'center', marginBottom: 16 },
  titleLabel: { color: colors.purple400, marginBottom: 2 },
  hunterName: { fontSize: 26, fontWeight: '900', color: colors.text, letterSpacing: 3 },
  subtitle: { fontSize: 11, color: colors.textDim, marginTop: 4, textAlign: 'center' },

  section: { marginBottom: 14 },
  sectionLabel: { marginBottom: 8, color: colors.textDim },

  statsGrid: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 6,
  },

  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  streakFlame: { fontSize: 24 },
  streakCount: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  streakMultiplier: { fontSize: 9, color: colors.textDim, letterSpacing: 1, marginTop: 2 },

  bellBtn: {
    position: 'absolute', top: 48, right: 16, zIndex: 10,
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center',
  },
  bellIcon: { fontSize: 20 },
  bellBadge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: colors.str, borderRadius: 8,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: { fontSize: 8, fontWeight: '900', color: colors.text },
  viewAllBtn: {
    fontSize: 9, fontWeight: '800', color: colors.blue400,
    letterSpacing: 1.5, textAlign: 'right', marginTop: 6,
  },
  questCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  questHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  questTitle: { fontSize: 10, fontWeight: '700', color: colors.text, letterSpacing: 2 },
  questCount: { fontSize: 13, fontWeight: '800', color: colors.blue400 },
  questTrack: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  questFill: {
    height: '100%',
    backgroundColor: colors.blue500,
    borderRadius: 3,
    shadowColor: colors.blue400,
    shadowOpacity: 0.8,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
});
