import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';
import { SLText } from './SLText';
import { RANK_COLORS, getXPProgress } from '../lib/xp';
import { Rank } from '../types';

interface XPBarProps {
  totalXP: number;
  rank: Rank;
}

export function XPBar({ totalXP, rank }: XPBarProps) {
  const { current, required, percent } = getXPProgress(totalXP);
  const animWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animWidth, {
      toValue: percent,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [percent]);

  const rankColor = RANK_COLORS[rank];

  return (
    <View style={styles.container}>
      <View style={[styles.rankChip, { borderColor: rankColor }]}>
        <SLText style={[styles.rankText, { color: rankColor }]}>{rank}</SLText>
      </View>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            {
              width: animWidth.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
            },
          ]}
        />
      </View>
      <SLText style={styles.xpLabel}>{current.toLocaleString()}/{required.toLocaleString()}</SLText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rankChip: {
    backgroundColor: colors.blue900,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  rankText: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  track: {
    flex: 1,
    height: 7,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.blue500,
    borderRadius: 4,
    shadowColor: colors.blue400,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  xpLabel: { fontSize: 9, color: colors.textDim, minWidth: 60, textAlign: 'right' },
});
