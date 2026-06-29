import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { StatBar } from '../components/StatBar';
import { XPBar } from '../components/XPBar';
import { SystemMessage } from '../components/SystemMessage';
import { useProfile } from '../hooks/useProfile';
import { useStory } from '../hooks/useStory';
import { AttributeKey } from '../types';
import { RANK_COLORS } from '../lib/xp';
import { RootStackParamList } from '../navigation';

const ATTR_KEYS: AttributeKey[] = ['str', 'agi', 'int', 'vit', 'end', 'sen'];

const ATTR_DESC: Record<AttributeKey, string> = {
  str: 'Physical power. Unlocked through strength training.',
  agi: 'Speed & agility. Earned from cardio & mobility work.',
  int: 'Mental acuity. Built by learning & reading habits.',
  vit: 'Vitality. Improved through sleep, hydration & health.',
  end: 'Endurance. Forged from consistency & long sessions.',
  sen: 'Sensory awareness. Sharpened by mindfulness & focus.',
};

export function HunterScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { profile, attributes, loading } = useProfile();
  const { unlockedCount, chapters } = useStory(
    profile?.total_xp ?? 0, profile?.rank ?? 'E', profile?.streak_days ?? 0
  );

  if (loading || !profile || !attributes) {
    return (
      <View style={styles.loadingContainer}>
        <SystemMessage message="Loading Hunter Profile..." />
      </View>
    );
  }

  const rankColor = RANK_COLORS[profile.rank];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <SLText variant="caption" style={styles.headerSub}>HUNTER PROFILE</SLText>
        <SLText variant="title" style={styles.headerTitle}>STATUS</SLText>
      </View>

      {/* Profile card */}
      <View style={styles.profileCard}>
        {/* Avatar placeholder */}
        <View style={styles.avatarArea}>
          <View style={styles.avatarCircle}>
            <SLText style={styles.avatarInitial}>J</SLText>
          </View>
          <View style={[styles.rankBadge, { borderColor: rankColor, backgroundColor: rankColor + '22' }]}>
            <SLText style={[styles.rankBadgeText, { color: rankColor }]}>RANK {profile.rank}</SLText>
          </View>
        </View>
        <View style={styles.profileInfo}>
          <SLText variant="heading" style={styles.hunterName}>SUNG JIN-WOO</SLText>
          <SLText style={styles.hunterTitle}>The Shadow Monarch</SLText>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <SLText style={styles.statValue}>{profile.streak_days}</SLText>
              <SLText style={styles.statLabel}>STREAK</SLText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <SLText style={styles.statValue}>{profile.total_xp.toLocaleString()}</SLText>
              <SLText style={styles.statLabel}>TOTAL XP</SLText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <SLText style={styles.statValue}>{profile.level}</SLText>
              <SLText style={styles.statLabel}>LEVEL</SLText>
            </View>
          </View>
        </View>
      </View>

      {/* XP progress */}
      <View style={styles.section}>
        <SLText variant="caption" style={styles.sectionLabel}>RANK PROGRESS</SLText>
        <View style={styles.card}>
          <XPBar totalXP={profile.total_xp} rank={profile.rank} />
        </View>
      </View>

      {/* Attributes detail */}
      <View style={styles.section}>
        <SLText variant="caption" style={styles.sectionLabel}>ATTRIBUTE PANEL</SLText>
        <View style={styles.card}>
          {ATTR_KEYS.map(k => (
            <View key={k} style={styles.attrRow}>
              <StatBar attr={k} value={(attributes as any)[k] ?? 0} maxValue={200} />
              <SLText style={styles.attrDesc}>{ATTR_DESC[k]}</SLText>
            </View>
          ))}
        </View>
      </View>

      {/* Story progress card */}
      <TouchableOpacity style={styles.storyCard} onPress={() => navigation.navigate('Story')} activeOpacity={0.85}>
        <View style={styles.storyLeft}>
          <SLText style={styles.storyLabel}>STORY PROGRESS</SLText>
          <SLText style={styles.storyTitle}>The Rise of Jin-Woo</SLText>
          <SLText style={styles.storyChapters}>{unlockedCount} / {chapters.length} chapters unlocked</SLText>
        </View>
        <SLText style={styles.storyArrow}>→</SLText>
      </TouchableOpacity>

      <SystemMessage message={`Hunter registered on ${new Date(profile.created_at).toLocaleDateString()}.`} />
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 48 },
  loadingContainer: { flex: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: 24 },
  header: { marginBottom: 16 },
  headerSub: { color: colors.textDim, marginBottom: 2 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: 3, color: colors.text },

  profileCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 16,
  },
  avatarArea: { alignItems: 'center', gap: 8 },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.blue900,
    borderWidth: 2,
    borderColor: colors.blue500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { fontSize: 28, fontWeight: '900', color: colors.blue300 },
  rankBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  rankBadgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  profileInfo: { flex: 1, justifyContent: 'space-between' },
  hunterName: { fontSize: 16, letterSpacing: 2 },
  hunterTitle: { fontSize: 10, color: colors.purple400, letterSpacing: 1, marginTop: 2, marginBottom: 10 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '900', color: colors.blue400 },
  statLabel: { fontSize: 7, color: colors.textDim, letterSpacing: 1.5, marginTop: 2 },
  statDivider: { width: 1, height: 28, backgroundColor: colors.border },

  section: { marginBottom: 14 },
  sectionLabel: { marginBottom: 8, color: colors.textDim },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
  },
  attrRow: { marginBottom: 10 },
  attrDesc: { fontSize: 9, color: colors.textMuted, marginTop: 2, lineHeight: 13 },
  storyCard: {
    backgroundColor: colors.surface, borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.3)', borderRadius: 10,
    padding: 14, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 14,
  },
  storyLeft: {},
  storyLabel: { fontSize: 7, color: colors.purple400, letterSpacing: 2, fontWeight: '800', marginBottom: 3 },
  storyTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginBottom: 3 },
  storyChapters: { fontSize: 10, color: colors.textDim },
  storyArrow: { fontSize: 18, color: colors.purple400 },
});
