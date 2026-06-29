import React, { useRef, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { SystemMessage } from '../components/SystemMessage';
import { useHabits } from '../hooks/useHabits';
import { useProfile } from '../hooks/useProfile';
import { DUNGEON_TEMPLATES } from '../lib/data';
import { RootStackParamList } from '../navigation';
import { RANK_ORDER } from '../lib/xp';

type RouteProps = RouteProp<RootStackParamList, 'DungeonDetail'>;

const RANK_COLORS: Record<string, string> = {
  E: '#9ca3af', D: '#10b981', C: '#3b82f6',
  B: '#8b5cf6', A: '#f59e0b', S: '#ef4444',
};

const FLOOR_ENEMIES: Record<string, string[]> = {
  E: ['Stone Sentry', 'Rock Golem', 'Granite Patrol', 'Boulder Brute', 'Iron Warden'],
  D: ['Dark Treant', 'Shadow Vine', 'Forest Wraith', 'Dusk Stalker', 'Thorn Colossus', 'Dark Elder', 'Night Treant'],
  C: ['Thought Specter', 'Mind Echo', 'Will Phantom', 'Logic Wraith', 'Void Intellect', 'Arcane Warden', 'Scholar Shade', 'Mind Wraith Prime'],
  B: ['Iron Guard', 'Steel Sentinel', 'Endurance Titan', 'Fortress Crusher', 'Battle Golem', 'War Machine', 'Iron Colossus', 'Siege Breaker', 'Fortress Lord', 'Juggernaut Core'],
  A: ['Ant Soldier', 'Ant Captain', 'Ant Berserker', 'Ant Mage', 'Ant Commander', 'Royal Guard', 'Ant Shaman', 'Ant Overlord', 'Queen\'s Champion', 'Elite Ant', 'Ant General', 'Ant King\'s Vanguard'],
  S: ['Shadow Fragment', 'Iron Will', 'Void Echo', 'Monarch\'s Trial', 'Ashborn\'s Guard', 'Shadow Legion', 'Trial Champion', 'Monarch\'s Shadow', 'Ashborn\'s Hand', 'Iron Soul', 'Sovereign\'s Will', 'Final Guardian', 'Eternal Sentinel', 'Ashborn\'s Remnant', 'Shadow Monarch\'s Echo'],
};

function PulsingPortal({ rank }: { rank: string }) {
  const glow = useRef(new Animated.Value(0.5)).current;
  const color = RANK_COLORS[rank] || colors.blue500;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1500, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0.5, duration: 1500, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <View style={styles.portalWrap}>
      <Animated.View style={[styles.portalOuter, { borderColor: color, opacity: glow }]} />
      <Animated.View style={[styles.portalMid, { borderColor: color }]} />
      <View style={[styles.portalInner, { backgroundColor: color + '22' }]}>
        <SLText style={[styles.portalRank, { color }]}>{rank}</SLText>
        <SLText style={styles.portalRankLabel}>RANK</SLText>
      </View>
    </View>
  );
}

function FloorRow({ index, name, cleared }: { index: number; name: string; cleared: boolean }) {
  return (
    <View style={[styles.floorRow, cleared && styles.floorRowCleared]}>
      <View style={[styles.floorNum, cleared && styles.floorNumCleared]}>
        <SLText style={[styles.floorNumText, cleared && { color: colors.blue400 }]}>
          {cleared ? '✓' : String(index + 1).padStart(2, '0')}
        </SLText>
      </View>
      <SLText style={[styles.floorName, cleared && styles.floorNameCleared]}>{name}</SLText>
      <SLText style={[styles.floorStatus, { color: cleared ? colors.blue400 : colors.textMuted }]}>
        {cleared ? 'CLEARED' : 'ACTIVE'}
      </SLText>
    </View>
  );
}

export function DungeonScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProps>();
  const { dungeonId } = route.params;

  const dungeon = DUNGEON_TEMPLATES.find(d => d.id === dungeonId);
  const { profile } = useProfile();
  const { habits, isCompletedToday, mandatoryDone, mandatoryCount, allMandatoryDone } = useHabits();

  if (!dungeon) return (
    <View style={styles.root}>
      <SystemMessage message="Dungeon data not found." />
    </View>
  );

  // Check if player rank is high enough
  const playerRankIdx = profile ? RANK_ORDER.indexOf(profile.rank) : 0;
  const dungeonRankIdx = RANK_ORDER.indexOf(dungeon.rank);
  const rankLocked = playerRankIdx < dungeonRankIdx;

  const rankColor = RANK_COLORS[dungeon.rank] || colors.textDim;
  const mandatory = habits.filter(h => h.is_mandatory);
  const enemies = FLOOR_ENEMIES[dungeon.rank] || FLOOR_ENEMIES['E'];
  const pct = mandatoryCount > 0 ? mandatoryDone / mandatoryCount : 0;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Back */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <SLText style={styles.backText}>← GATES</SLText>
      </TouchableOpacity>

      {/* Portal hero */}
      <View style={styles.heroArea}>
        <PulsingPortal rank={dungeon.rank} />
        <SLText variant="title" style={[styles.dungeonName, { color: rankColor }]}>{dungeon.name.toUpperCase()}</SLText>
        <SLText style={styles.dungeonDesc}>{dungeon.description}</SLText>
      </View>

      {rankLocked ? (
        <View style={styles.lockedBanner}>
          <SLText style={styles.lockedTitle}>⚠ GATE LOCKED</SLText>
          <SLText style={styles.lockedDesc}>Reach {dungeon.rank}-Rank to enter this dungeon.</SLText>
        </View>
      ) : (
        <>
          {/* Floor progress */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <SLText variant="caption" style={styles.sectionLabel}>DUNGEON FLOORS</SLText>
              <SLText style={[styles.floorCount, { color: rankColor }]}>{mandatoryDone}/{mandatoryCount} CLEARED</SLText>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${pct * 100}%`, backgroundColor: rankColor }]} />
            </View>
            <View style={styles.floorList}>
              {mandatory.map((h, i) => (
                <FloorRow
                  key={h.id}
                  index={i}
                  name={enemies[i] ?? `Floor ${i + 1} Enemy`}
                  cleared={isCompletedToday(h.id)}
                />
              ))}
            </View>
          </View>

          {/* Boss card */}
          <View style={[styles.bossCard, { borderColor: rankColor + (allMandatoryDone ? 'ff' : '44') }]}>
            <View style={styles.bossLeft}>
              <SLText style={styles.bossLabel}>BOSS</SLText>
              <SLText style={[styles.bossName, { color: allMandatoryDone ? rankColor : colors.textDim }]}>
                {dungeon.boss_name ?? 'Unknown'}
              </SLText>
              <View style={styles.bossHPRow}>
                <SLText style={styles.bossHPLabel}>HP  </SLText>
                <SLText style={[styles.bossHPVal, { color: rankColor }]}>
                  {(dungeon.boss_hp ?? 300).toLocaleString()}
                </SLText>
              </View>
            </View>
            <View style={styles.bossRight}>
              {allMandatoryDone ? (
                <TouchableOpacity
                  style={[styles.fightBtn, { backgroundColor: rankColor }]}
                  onPress={() => navigation.navigate('BossFight', { dungeonId })}
                  activeOpacity={0.8}
                >
                  <SLText style={styles.fightBtnText}>⚔  CHALLENGE</SLText>
                </TouchableOpacity>
              ) : (
                <View style={styles.bossLockedWrap}>
                  <SLText style={styles.bossLockedText}>CLEAR ALL{'\n'}FLOORS FIRST</SLText>
                </View>
              )}
            </View>
          </View>

          {/* Rewards */}
          <View style={styles.rewardsCard}>
            <SLText variant="caption" style={styles.sectionLabel}>VICTORY REWARDS</SLText>
            <View style={styles.rewardsRow}>
              <View style={styles.rewardItem}>
                <SLText style={[styles.rewardValue, { color: colors.blue400 }]}>
                  {dungeon.xp_reward.toLocaleString()}
                </SLText>
                <SLText style={styles.rewardLabel}>XP</SLText>
              </View>
              <View style={styles.rewardDivider} />
              <View style={styles.rewardItem}>
                <SLText style={[styles.rewardValue, { color: rankColor }]}>RANK {dungeon.rank}</SLText>
                <SLText style={styles.rewardLabel}>CHEST</SLText>
              </View>
            </View>
          </View>

          <SystemMessage message={
            allMandatoryDone
              ? `All floors cleared. ${dungeon.boss_name} awaits. You have earned the right to challenge.`
              : `Complete your daily missions to clear dungeon floors. ${mandatoryCount - mandatoryDone} floors remain.`
          } />
        </>
      )}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 52 },
  backBtn: { marginBottom: 16 },
  backText: { fontSize: 9, color: colors.blue400, letterSpacing: 1.5, fontWeight: '800' },

  heroArea: { alignItems: 'center', marginBottom: 24 },
  portalWrap: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  portalOuter: { position: 'absolute', width: 136, height: 136, borderRadius: 68, borderWidth: 1.5 },
  portalMid:  { position: 'absolute', width: 104, height: 104, borderRadius: 52, borderWidth: 1 },
  portalInner: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  portalRank: { fontSize: 28, fontWeight: '900' },
  portalRankLabel: { fontSize: 7, color: colors.textDim, letterSpacing: 2, marginTop: -2 },
  dungeonName: { fontSize: 22, fontWeight: '900', letterSpacing: 3, textAlign: 'center', marginBottom: 8 },
  dungeonDesc: { fontSize: 11, color: colors.textMuted, textAlign: 'center', lineHeight: 16, paddingHorizontal: 16 },

  lockedBanner: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, padding: 16, alignItems: 'center',
  },
  lockedTitle: { fontSize: 14, fontWeight: '900', color: colors.textDim, letterSpacing: 2, marginBottom: 6 },
  lockedDesc: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },

  section: { marginBottom: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionLabel: { color: colors.textDim },
  floorCount: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  progressTrack: { height: 4, backgroundColor: colors.border, borderRadius: 2, overflow: 'hidden', marginBottom: 10 },
  progressFill: { height: '100%', borderRadius: 2 },
  floorList: { gap: 4 },
  floorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 8, paddingVertical: 9, paddingHorizontal: 12,
  },
  floorRowCleared: { opacity: 0.6 },
  floorNum: {
    width: 28, height: 28, borderRadius: 6, borderWidth: 1,
    borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
  },
  floorNumCleared: { borderColor: colors.blue500, backgroundColor: 'rgba(59,130,246,0.1)' },
  floorNumText: { fontSize: 10, fontWeight: '900', color: colors.textDim },
  floorName: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.text },
  floorNameCleared: { textDecorationLine: 'line-through', color: colors.textDim },
  floorStatus: { fontSize: 7, fontWeight: '800', letterSpacing: 1 },

  bossCard: {
    backgroundColor: colors.surface, borderWidth: 1, borderRadius: 12,
    padding: 16, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 14,
  },
  bossLeft: {},
  bossLabel: { fontSize: 7, color: colors.textDim, letterSpacing: 2, marginBottom: 4 },
  bossName: { fontSize: 17, fontWeight: '900', letterSpacing: 1, marginBottom: 6 },
  bossHPRow: { flexDirection: 'row', alignItems: 'baseline' },
  bossHPLabel: { fontSize: 9, color: colors.textDim, letterSpacing: 1 },
  bossHPVal: { fontSize: 15, fontWeight: '800' },
  bossRight: {},
  fightBtn: {
    borderRadius: 8, paddingVertical: 10, paddingHorizontal: 16,
    shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: 0 },
  },
  fightBtnText: { fontSize: 12, fontWeight: '900', color: colors.bg, letterSpacing: 1.5 },
  bossLockedWrap: {
    backgroundColor: colors.bg, borderRadius: 8, padding: 10,
    borderWidth: 1, borderColor: colors.border,
  },
  bossLockedText: { fontSize: 8, color: colors.textDim, letterSpacing: 1, textAlign: 'center', lineHeight: 13 },

  rewardsCard: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, padding: 14, marginBottom: 14,
  },
  rewardsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  rewardItem: { flex: 1, alignItems: 'center' },
  rewardValue: { fontSize: 18, fontWeight: '900', marginBottom: 3 },
  rewardLabel: { fontSize: 7, color: colors.textDim, letterSpacing: 1.5 },
  rewardDivider: { width: 1, height: 32, backgroundColor: colors.border },
});
