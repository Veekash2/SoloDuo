import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';

interface SLTextProps extends TextProps {
  variant?: 'title' | 'heading' | 'body' | 'caption' | 'system';
  color?: string;
}

export function SLText({ variant = 'body', color, style, ...props }: SLTextProps) {
  return (
    <Text
      style={[styles[variant], color ? { color } : null, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: 2,
  },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 1,
  },
  body: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.text,
  },
  caption: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  system: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.blue300,
    letterSpacing: 0.5,
  },
});
