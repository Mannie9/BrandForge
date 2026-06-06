import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';

interface MatchBadgeProps {
  score: number;
  short?: boolean;
}

export function MatchBadge({ score, short = false }: MatchBadgeProps) {
  let bg: string = Colors.surface;
  let color: string = Colors.textMuted;
  let borderColor: string = Colors.border;

  if (score >= 90) {
    bg = Colors.successLight;
    color = Colors.success;
    borderColor = Colors.success + '40';
  } else if (score >= 70) {
    bg = Colors.warningLight;
    color = Colors.warning;
    borderColor = Colors.warning + '40';
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor }]}>
      <Text style={[styles.text, { color }]}>
        {score}%{!short ? ' match' : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
