import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

interface NPUBadgeProps {
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = { sm: 10, md: 12, lg: 14 };
const iconMap = { sm: 10, md: 12, lg: 13 };

export function NPUBadge({ size = 'md' }: NPUBadgeProps) {
  const fontSize = sizeMap[size];
  const iconSize = iconMap[size];

  return (
    <View style={styles.badge}>
      <Ionicons name="hardware-chip-outline" size={iconSize} color={Colors.npu} />
      <Text style={[styles.text, { fontSize }]}>iQOO NPU</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.npuLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  text: {
    color: Colors.npu,
    fontWeight: '600',
  },
});
