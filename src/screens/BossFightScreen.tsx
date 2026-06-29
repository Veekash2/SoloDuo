import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';
import { SystemMessage } from '../components/SystemMessage';
import { useProfile } from '../hooks/useProfile';
import { supabase, PROFILE_ID } from '../lib/supabase';
import { DUNGEON_TEMPLATES } from '../lib/data';
import { RootStackParamList } from '../navigation';

type RouteProps = RouteProp<RootStackParamList, 'BossFight'>;

const RANK_COLORS: Record<string, string> = {
  E: '#9ca3af', D: '#10b981', C: '#3b82f6',
  B: '#8b5cf6', A: '#f59e0b', S: '#ef4444',
};

interface BattleLog { text: string; color: string; id: number }

function BossSilhouette({ rank, hp, maxHp }: { rank: string; hp: number; maxHp: number }) {
  const shimmer = useRef(new Animated.Value(1)).current;
  const pct = hp / maxHp;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(shimmer, { toValue: 0.7, duration: 2000, useNativeDriver: true }),
      Animated.timing(shimmer, { toValue: 1, duration: 2000, useNativeDriver: true }),
    ])).start();
  }, []);

  const color = RANK_COLORS[rank] || colors.blue500;
  const opacity = 0.3 + pct * 0.7;

  return (
    <Animated.View style={[styles.bossBody, { opacity: shimmer }]}>
      {/* Boss shape — imposing silhouette */}
      <View style={[styles.bossHead, { borderColor: color, backgroundColor: color + '33', opacity }]} />
      <View style={styles.bossShoulderRow}>
        <View style={[styles.bossShoulder, { borderColor: color, backgroundColor: color + '22', opacity }]} />
        <View style={[styles.bossTorso,    { borderColor: color, backgroundColor: color + '33', opacity }]} />
        <View style={[styles.bossShoulder, { borderColor: color, backgroundColor: color + '22', opacity }]} />
      </View>
      <View style={styles.bossLegRow}>
        <View style={[styles.bossLeg, { borderColor: color, backgroundColor: color + '22', opacity }]} />
        <View style={[styles.bossLeg, { borderColor: color, backgroundColor: color + '22', opacity }]} />
      </View>
      {/* Glow */}
      <View style={[styles.bossGlow, { shadowColor: color }]} />
    </Animated.View>
  );
}

function DamageFloat({ damage, isCrit, trigger }: { damage: number; isCrit: boolean; trigger: number }) {
  const y = useRef(new Animated.Value(0)).current;
  const op = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (trigger === 0) return;
    y.setValue(0); op.setValue(1);
    Animated.parallel([
      Animated.timing(y, { toValue: -60, duration: 900, useNativeDriver: true }),
      Animated.timing(op, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]).start();
  }, [trigger]);
  return (
    <Animated.View style={[styles.damageFloat, { transform: [{ translateY: y }], opacity: op }]}>
      <SLText style={[styles.damageText, { color: isCrit ? colors.gold : colors.str, fontSize: isCrit ? 28 : 22 }]}>
        {isCrit ? '✦ CRITICAL  ' : ''}-{damage}
      </SLText>
    </Animated.View>
  );
}

export function BossFightScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProps>();
  const { dungeonId } = route.params;
  const { profile, attributes, addXP } = useProfile();

  const dungeon = DUNGEON_TEMPLATES.find(d => d.id === dungeonId);
  const maxHp = dungeon?.boss_hp ?? 300;
  const xpReward = dungeon?.xp_reward ?? 500;

  const [hp, setHp] = useState(maxHp);
  const [phase, setPhase] = useState<'fight' | 'victory' | 'flee'>('fight');
  const [log, setLog] = useState<BattleLog[]>([
    { text: `${dungeon?.boss_name ?? 'Boss'} appears from the shadows...`, color: colors.str, id: 0 },
  ]);
  const [lastDamage, setLastDamage] = useState(0);
  const [isCrit, setIsCrit] = useState(false);
  const [floatTrigger, setFloatTrigger] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const hpAnim = useRef(new Animated.Value(1)).current;
  const screenFlash = useRef(new Animated.Value(0)).current;
  const cooldown = useRef(false);
  const logRef = useRef<ScrollView>(null);
  const logId = useRef(1);

  const rankColor = RANK_COLORS[dungeon?.rank ?? 'E'] || colors.blue500;
  const str = attributes?.str ?? 0;

  const addLog = useCallback((text: string, color = colors.text) => {
    const id = logId.current++;
    setLog(prev => [...prev.slice(-8), { text, color, id }]);
  }, []);

  const handleStrike = useCallback(() => {
    if (cooldown.current || phase !== 'fight') return;
    cooldown.current = true;

    const base  = Math.floor(str / 5) + 12;
    const bonus = Math.floor(Math.random() * 18);
    const crit  = Math.random() < 0.22;
    const dmg   = crit ? (base + bonus) * 2 : base + bonus;

    const newHp = Math.max(0, hp - dmg);
    setHp(newHp);
    setLastDamage(dmg);
    setIsCrit(crit);
    setStrikes(s => s + 1);
    setFloatTrigger(t => t + 1);

    // Animate HP bar
    Animated.timing(hpAnim, {
      toValue: newHp / maxHp,
      duration: 400,
      useNativeDriver: false,
    }).start();

    // Flash screen red briefly
    Animated.sequence([
      Animated.timing(screenFlash, { toValue: 0.15, duration: 80, useNativeDriver: true }),
      Animated.timing(screenFlash, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();

    addLog(
      crit
        ? `CRITICAL STRIKE — ${dmg} damage dealt!`
        : `Strike — ${dmg} damage dealt.`,
      crit ? colors.gold : colors.text
    );

    if (newHp <= 0) {
      setPhase('victory');
      addLog(`${dungeon?.boss_name ?? 'Boss'} has been defeated!`, rankColor);
      addLog(`+${xpReward.toLocaleString()} XP earned.`, colors.blue400);
      // Save to Supabase
      supabase.from('boss_fights').insert({
        profile_id: PROFILE_ID,
        boss_name: dungeon?.boss_name ?? 'Unknown',
        boss_max_hp: maxHp,
        damage_dealt: maxHp,
        outcome: 'victory',
        xp_earned: xpReward,
        ended_at: new Date().toISOString(),
      }).then(() => {});
      addXP(xpReward);
    } else {
      // Boss counter (visual only)
      setTimeout(() => {
        addLog(`${dungeon?.boss_name ?? 'Boss'} retaliates — brace yourself.`, colors.str);
      }, 350);
    }

    setTimeout(() => { cooldown.current = false; }, 600);
  }, [hp, phase, str, maxHp, xpReward, addLog, addXP, rankColor, dungeon]);

  const handleFlee = useCallback(() => {
    supabase.from('boss_fights').insert({
      profile_id: PROFILE_ID,
      boss_name: dungeon?.boss_name ?? 'Unknown',
      boss_max_hp: maxHp,
      damage_dealt: maxHp - hp,
      outcome: 'fled',
      xp_earned: 0,
      ended_at: new Date().toISOString(),
    }).then(() => {});
    navigation.goBack();
  }, [hp, maxHp, navigation, dungeon]);

  const hpPct = hpAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.root}>
      {/* Red flash overlay */}
      <Animated.View style={[styles.flashOverlay, { opacity: screenFlash }]} pointerEvents="none" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleFlee} style={styles.fleeBtn}>
          <SLText style={styles.fleeText}>FLEE ↩</SLText>
        </TouchableOpacity>
        <SLText style={[styles.bossTitle, { color: rankColor }]}>
          {dungeon?.boss_name?.toUpperCase() ?? 'BOSS'}
        </SLText>
        <SLText style={styles.strikesLabel}>{strikes} strikes</SLText>
      </View>

      {/* Boss HP bar */}
      <View style={styles.hpSection}>
        <View style={styles.hpTopRow}>
          <SLText style={styles.hpLabel}>BOSS HP</SLText>
          <SLText style={[styles.hpValue, { color: rankColor }]}>{hp.toLocaleString()} / {maxHp.toLocaleString()}</SLText>
        </View>
        <View style={styles.hpTrack}>
          <Animated.View style={[styles.hpFill, { width: hpPct, backgroundColor: rankColor }]} />
          {/* Segment lines */}
          {[0.25, 0.5, 0.75].map(p => (
            <View key={p} style={[styles.hpSegment, { left: `${p * 100}%` as any }]} />
          ))}
        </View>
      </View>

      {/* Boss silhouette */}
      <View style={styles.arenaArea}>
        <DamageFloat damage={lastDamage} isCrit={isCrit} trigger={floatTrigger} />
        <BossSilhouette rank={dungeon?.rank ?? 'E'} hp={hp} maxHp={maxHp} />
      </View>

      {/* Battle log */}
      <ScrollView
        ref={logRef}
        style={styles.logScroll}
        contentContainerStyle={styles.logContent}
        onContentSizeChange={() => logRef.current?.scrollToEnd({ animated: true })}
        showsVerticalScrollIndicator={false}
      >
        {log.map(entry => (
          <SLText key={entry.id} style={[styles.logEntry, { color: entry.color }]}>
            {'› '}{entry.text}
          </SLText>
        ))}
      </ScrollView>

      {/* Action area */}
      {phase === 'fight' && (
        <View style={styles.actionArea}>
          <SystemMessage message={`STR ${str}  ·  Base damage ${Math.floor(str / 5) + 12}–${Math.floor(str / 5) + 30}  ·  22% crit chance`} />
          <TouchableOpacity style={[styles.strikeBtn, { shadowColor: rankColor }]} onPress={handleStrike} activeOpacity={0.75}>
            <SLText style={styles.strikeBtnText}>⚔  STRIKE</SLText>
          </TouchableOpacity>
        </View>
      )}

      {phase === 'victory' && (
        <View style={styles.victoryPanel}>
          <SLText style={styles.victoryTitle}>VICTORY</SLText>
          <SLText style={styles.victoryXP}>+{xpReward.toLocaleString()} XP</SLText>
          <SLText style={styles.victoryStrikes}>{strikes} strikes  ·  {dungeon?.boss_name} defeated</SLText>
          <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.navigate('Tabs')} activeOpacity={0.85}>
            <SLText style={styles.doneBtnText}>RETURN TO BASE</SLText>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#010008' },
  flashOverlay: { ...StyleSheet.absoluteFill, backgroundColor: colors.str, zIndex: 10 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 52, paddingBottom: 8,
  },
  fleeBtn: {},
  fleeText: { fontSize: 9, color: colors.textDim, letterSpacing: 1.5, fontWeight: '800' },
  bossTitle: { fontSize: 16, fontWeight: '900', letterSpacing: 2 },
  strikesLabel: { fontSize: 9, color: colors.textDim, letterSpacing: 1 },

  hpSection: { paddingHorizontal: 16, marginBottom: 6 },
  hpTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  hpLabel: { fontSize: 8, color: colors.textDim, letterSpacing: 2, fontWeight: '800' },
  hpValue: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  hpTrack: {
    height: 14, backgroundColor: colors.surface, borderRadius: 3,
    overflow: 'hidden', borderWidth: 1, borderColor: colors.border,
    position: 'relative',
  },
  hpFill: { height: '100%', borderRadius: 2, shadowOpacity: 0.8, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  hpSegment: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(0,0,0,0.4)' },

  arenaArea: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  damageFloat: { position: 'absolute', top: '30%', alignSelf: 'center', zIndex: 5 },
  damageText: { fontWeight: '900', letterSpacing: 1 },

  bossBody: { alignItems: 'center', gap: 4 },
  bossHead: { width: 60, height: 65, borderRadius: 12, borderWidth: 2 },
  bossShoulderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 3 },
  bossShoulder: { width: 38, height: 48, borderRadius: 8, borderWidth: 1, marginTop: 4 },
  bossTorso: { width: 70, height: 80, borderRadius: 10, borderWidth: 2 },
  bossLegRow: { flexDirection: 'row', gap: 8 },
  bossLeg: { width: 30, height: 60, borderRadius: 8, borderWidth: 1 },
  bossGlow: {
    position: 'absolute', bottom: -10, width: 120, height: 20, borderRadius: 60,
    backgroundColor: 'transparent', shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 0 },
  },

  logScroll: { maxHeight: 100, marginHorizontal: 16, marginBottom: 8 },
  logContent: { paddingVertical: 4 },
  logEntry: { fontSize: 10, lineHeight: 16, letterSpacing: 0.3 },

  actionArea: { paddingHorizontal: 16, paddingBottom: 36, gap: 10 },
  strikeBtn: {
    backgroundColor: colors.str, borderRadius: 12, paddingVertical: 18,
    alignItems: 'center', shadowOpacity: 0.6, shadowRadius: 16, shadowOffset: { width: 0, height: 0 },
  },
  strikeBtnText: { fontSize: 16, fontWeight: '900', color: colors.text, letterSpacing: 3 },

  victoryPanel: {
    paddingHorizontal: 16, paddingBottom: 40, alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(0,0,8,0.95)',
  },
  victoryTitle: {
    fontSize: 36, fontWeight: '900', color: colors.gold,
    letterSpacing: 6,
    textShadowColor: colors.gold, textShadowRadius: 20, textShadowOffset: { width: 0, height: 0 },
  },
  victoryXP: { fontSize: 22, fontWeight: '900', color: colors.blue400 },
  victoryStrikes: { fontSize: 10, color: colors.textDim, letterSpacing: 1, marginBottom: 8 },
  doneBtn: {
    backgroundColor: colors.blue700, borderRadius: 10, paddingVertical: 14,
    paddingHorizontal: 32, width: '100%', alignItems: 'center',
  },
  doneBtnText: { fontSize: 13, fontWeight: '900', color: colors.text, letterSpacing: 2 },
});
