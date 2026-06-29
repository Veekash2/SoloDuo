import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';
import { SLText } from './SLText';
import { AttributeKey } from '../types';

const ATTR_COLORS: Record<AttributeKey, string> = {
  str: colors.str,
  agi: colors.agi,
  int: colors.int,
  vit: colors.vit,
  end: colors.end,
  sen: colors.sen,
};

const ATTR_LABELS: Record<AttributeKey, string> = {
  str: 'STR',
  agi: 'AGI',
  int: 'INT',
  vit: 'VIT',
  end: 'END',
  sen: 'SEN',
};

interface StatBarProps {
  attr: AttributeKey;
  value: number;
  maxValue?: number;
  showBar?: boolean;
  compact?: boolean;
}

export function StatBar({ attr, value, maxValue = 100, showBar = true, compact = false }: StatBarProps) {
  const color = ATTR_COLORS[attr];
  const pct = Math.min(value / maxValue, 1);

  if (compact) {
    return (
      <View style={styles.compact}>
        <SLText style={[styles.compactValue, { color }]}>{value}</SLText>
        <SLText style={styles.compactLabel}>{ATTR_LABELS[attr]}</SLText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <SLText style={styles.label}>{ATTR_LABELS[attr]}</SLText>
        <SLText style={[styles.value, { color }]}>{value}</SLText>
      </View>
      {showBar && (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  label: { fontSize: 9, color: colors.textDim, letterSpacing: 2, textTransform: 'uppercase' },
  value: { fontSize: 11, fontWeight: '800' },
  track: { height: 4, backgroundColor: colors.border, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
  compact: { alignItems: 'center', flex: 1 },
  compactValue: { fontSize: 15, fontWeight: '900', lineHeight: 18 },
  compactLabel: { fontSize: 7, color: colors.textDim, letterSpacing: 1, textTransform: 'uppercase', marginTop: 1 },
});
