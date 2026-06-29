import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';
import { SLText } from './SLText';

interface SystemMessageProps {
  message: string;
}

export function SystemMessage({ message }: SystemMessageProps) {
  return (
    <View style={styles.container}>
      <SLText style={styles.prefix}>[ SYSTEM ]{'  '}</SLText>
      <SLText style={styles.message}>{message}</SLText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(29,78,216,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)',
    borderRadius: 6,
    padding: 8,
    paddingHorizontal: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  prefix: { fontSize: 10, fontWeight: '700', color: colors.blue500 },
  message: { fontSize: 10, color: colors.blue300, flex: 1 },
});
