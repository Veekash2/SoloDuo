import React, { useRef, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { SystemMessage } from '../components/SystemMessage';
import { useProfile } from '../hooks/useProfile';
import { DUNGEON_TEMPLATES } from '../lib/data';
import { Dungeon } from '../types';
import { RANK_ORDER } from '../lib/xp';
import { RootStackParamList } from '../navigation';

const RANK_COLORS: Record<string, string> = {
  E: '#9ca3af', D: '#10b981', C: '#3b82f6',
  B: '#8b5cf6', A: '#f59e0b', S: '#ef4444',
};

function GatePortal({ rank, active }: { rank: string; active: boolean }) {
  const glow = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    if (!active) return;
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1200, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0.4, duration: 1200, useNativeDriver: true }),
    ])).start();
  }, [active]);
  const color = RANK_COLORS[rank] || colors.blue500;
  return (
    <Animated.View style={[styles.gatePortal, { borderColor: color, opacity: active ? glow : 0.25 }]}>
      <View style={[styles.gateInner, { backgroundColor: color + '22' }]}>
        <SLText style={[styles.gateRank, { color: active ? color : colors.textDim }]}>{rank}</SLText>
      </View>
    </Animated.View>
  );
}

function DungeonCard({
  dungeon,
  accessible,
  onPress,
}: {
  dungeon: Dungeon;
  accessible: boolean;
  onPress: () => void;
}) {
  const rankColor = accessible ? (RANK_COLORS[dungeon.rank] || colors.textDim) : colors.textMuted;
  return (
    <TouchableOpacity
      style={[styles.dungeonCard, { borderColor: rankColor + (accessible ? '55' : '22'), opacity: accessible ? 1 : 0.5 }]}
      onPress={accessible ? onPress : undefined}
      activeOpacity={accessible ? 0.8 : 1}
    >
      <GatePortal rank={dungeon.rank} active={accessible} />
      <View style={styles.dungeonInfo}>
        <View style={styles.dungeonTopRow}>
          <View style={[styles.rankBadge, { backgroundColor: rankColor + '22', borderColor: rankColor }]}>
            <SLText style={[styles.rankBadgeText, { color: rankColor }]}>RANK {dungeon.rank}</SLText>
          </View>
          <SLText style={[styles.statusLabel, { color: accessible ? colors.blue400 : colors.textMuted }]}>
            {accessible ? '● OPEN' : '○ LOCKED'}
          </SLText>
        </View>
        <SLText style={[styles.dungeonName, { color: accessible ? colors.text : colors.textDim }]}>
          {dungeon.name}
        </SLText>
        <SLText style={styles.dungeonDesc} numberOfLines={2}>{dungeon.description}</SLText>
        <View style={styles.dungeonFooter}>
          <SLText style={styles.footerItem}>⚡ {dungeon.xp_reward.toLocaleString()} XP</SLText>
          {dungeon.boss_name && (
            <SLText style={styles.footerItem}>⚔ {dungeon.boss_name}</SLText>
          )}
          {!accessible && (
            <SLText style={[styles.footerItem, { color: colors.textMuted }]}>
              Requires {dungeon.rank}-Rank
            </SLText>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function GatesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { profile } = useProfile();
  const playerRankIdx = profile ? RANK_ORDER.indexOf(profile.rank) : 0;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <SLText variant="caption" style={styles.headerSub}>DUNGEON GATE SYSTEM</SLText>
        <SLText variant="title" style={styles.headerTitle}>GATES</SLText>
      </View>

      <SystemMessage message="Complete daily missions to clear dungeon floors. Defeat the boss to earn XP and advance." />
      <View style={{ height: 16 }} />

      {DUNGEON_TEMPLATES.map(dungeon => {
        const accessible = playerRankIdx >= RANK_ORDER.indexOf(dungeon.rank);
        return (
          <DungeonCard
            key={dungeon.id}
            dungeon={dungeon}
            accessible={accessible}
            onPress={() => navigation.navigate('DungeonDetail', { dungeonId: dungeon.id })}
          />
        );
      })}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 48 },
  header: { marginBottom: 16 },
  headerSub: { color: colors.textDim, marginBottom: 2 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: 3, color: colors.text },

  dungeonCard: {
    flexDirection: 'row', backgroundColor: colors.surface, borderWidth: 1,
    borderRadius: 12, padding: 12, marginBottom: 10, gap: 12, alignItems: 'center',
  },
  gatePortal: {
    width: 64, height: 64, borderRadius: 32, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  gateInner: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
  },
  gateRank: { fontSize: 20, fontWeight: '900' },
  dungeonInfo: { flex: 1 },
  dungeonTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  rankBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  rankBadgeText: { fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  statusLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  dungeonName: { fontSize: 14, fontWeight: '800', marginBottom: 3 },
  dungeonDesc: { fontSize: 10, color: colors.textMuted, lineHeight: 14, marginBottom: 6 },
  dungeonFooter: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  footerItem: { fontSize: 9, color: colors.textDim },
});
