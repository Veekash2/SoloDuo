import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { SystemMessage } from '../components/SystemMessage';
import { useShadows } from '../hooks/useShadows';
import { Shadow } from '../types';

const RARITY_COLORS: Record<string, string> = {
  common: colors.textDim,
  rare: colors.blue400,
  legendary: colors.purple400,
};

const RARITY_BG: Record<string, string> = {
  common: 'rgba(107,114,128,0.1)',
  rare: 'rgba(59,130,246,0.1)',
  legendary: 'rgba(168,85,247,0.15)',
};

function ShadowSilhouette({ rarity }: { rarity: string }) {
  const color = RARITY_COLORS[rarity] || colors.textDim;
  return (
    <View style={[styles.silhouetteContainer, { borderColor: color + '44' }]}>
      {/* Shield/body silhouette */}
      <View style={[styles.shadowHead, { backgroundColor: color + '33', borderColor: color }]} />
      <View style={[styles.shadowBody, { backgroundColor: color + '22', borderColor: color }]} />
      {rarity === 'legendary' && (
        <View style={[styles.legendaryAura, { borderColor: color }]} />
      )}
    </View>
  );
}

function ShadowCard({ shadow }: { shadow: Shadow }) {
  const rarityColor = RARITY_COLORS[shadow.rarity] || colors.textDim;
  const rarityBg = RARITY_BG[shadow.rarity] || 'transparent';
  const isUnlocked = shadow.is_unlocked;

  return (
    <View style={[styles.card, { borderColor: rarityColor + '44', backgroundColor: isUnlocked ? rarityBg : colors.surface, opacity: isUnlocked ? 1 : 0.5 }]}>
      <ShadowSilhouette rarity={isUnlocked ? shadow.rarity : 'common'} />
      <View style={styles.cardInfo}>
        <View style={styles.cardTopRow}>
          <SLText style={[styles.cardName, { color: isUnlocked ? rarityColor : colors.textDim }]}>
            {isUnlocked ? shadow.name : '???'}
          </SLText>
          <View style={[styles.rarityBadge, { borderColor: rarityColor, backgroundColor: rarityColor + '22' }]}>
            <SLText style={[styles.rarityText, { color: rarityColor }]}>{shadow.rarity.toUpperCase()}</SLText>
          </View>
        </View>
        {isUnlocked ? (
          <>
            <SLText style={styles.shadowTitle}>{shadow.title}</SLText>
            <SLText style={styles.shadowAbility}>⚡ {shadow.ability}</SLText>
            <SLText style={styles.shadowPower}>Power: {shadow.power_level.toLocaleString()}</SLText>
          </>
        ) : (
          <SLText style={styles.lockedHint}>{shadow.unlock_condition}</SLText>
        )}
      </View>
    </View>
  );
}

export function ArmyScreen() {
  const { shadows, unlockedCount, loading } = useShadows();

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <SLText variant="caption" style={styles.headerSub}>SHADOW EXTRACTION</SLText>
        <SLText variant="title" style={styles.headerTitle}>SHADOW ARMY</SLText>
      </View>

      <View style={styles.armyCount}>
        <SLText style={styles.countNumber}>{unlockedCount}</SLText>
        <SLText style={styles.countLabel}>/ {shadows.length} SHADOWS EXTRACTED</SLText>
      </View>

      <SystemMessage message="Complete habit streaks and reach rank milestones to extract shadow soldiers." />
      <View style={{ height: 12 }} />

      {loading
        ? <SystemMessage message="Scanning shadow dimension..." />
        : shadows.map(shadow => (
            <ShadowCard key={shadow.id} shadow={shadow} />
          ))
      }

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 48 },
  header: { marginBottom: 10 },
  headerSub: { color: colors.textDim, marginBottom: 2 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: 3, color: colors.text },

  armyCount: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 12,
  },
  countNumber: { fontSize: 36, fontWeight: '900', color: colors.purple400 },
  countLabel: { fontSize: 11, color: colors.textDim, letterSpacing: 1 },

  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 12,
    alignItems: 'center',
  },
  silhouetteContainer: {
    width: 56,
    height: 70,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    position: 'relative',
  },
  shadowHead: {
    width: 20,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
  },
  shadowBody: {
    width: 28,
    height: 30,
    borderRadius: 6,
    borderWidth: 1,
  },
  legendaryAura: {
    position: 'absolute',
    width: 52,
    height: 66,
    borderRadius: 8,
    borderWidth: 1,
    opacity: 0.4,
  },
  cardInfo: { flex: 1 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardName: { fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  rarityBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  rarityText: { fontSize: 7, fontWeight: '900', letterSpacing: 1 },
  shadowTitle: { fontSize: 10, color: colors.textDim, marginBottom: 4 },
  shadowAbility: { fontSize: 10, color: colors.blue300, marginBottom: 2 },
  shadowPower: { fontSize: 9, color: colors.textMuted },
  lockedHint: { fontSize: 9, color: colors.textMuted, lineHeight: 14 },
});
