import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useStore } from '@/lib/store';
import { NPUBadge } from '@/components/NPUBadge';
import { getTwinProfile } from '@/lib/twinData';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { postedThreads } = useStore();
  const profile = getTwinProfile();

  const STATS = [
    { label: 'Followers', value: profile.followers, icon: 'people-outline', color: Colors.accent },
    { label: 'Twin Confidence', value: `${profile.twin_confidence}%`, icon: 'analytics-outline', color: Colors.success },
    { label: 'Transcripts', value: `${profile.stats.transcripts}`, icon: 'document-text-outline', color: Colors.warning },
    { label: 'Words Analyzed', value: `${(profile.stats.totalWords / 1000).toFixed(1)}K`, icon: 'text-outline', color: '#8B5CF6' },
  ];

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: 32 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Header */}
      <Animated.View entering={FadeInDown.delay(0).duration(400)} style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>VM</Text>
        </View>
        <Text style={styles.name}>{profile.creator_name}</Text>
        <Text style={styles.handle}>{profile.handle}</Text>
        <Text style={styles.bio}>{profile.bio}</Text>
        <View style={styles.badgeRow}>
          <View style={styles.typePill}><Text style={styles.typePillText}>AI Educator</Text></View>
          <View style={styles.typePill}><Text style={styles.typePillText}>Entrepreneur</Text></View>
        </View>
      </Animated.View>

      {/* Stats Grid */}
      <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.statsGrid}>
        {STATS.map(({ label, value, icon, color }) => (
          <View key={label} style={styles.statCard}>
            <Ionicons name={icon as any} size={20} color={color} />
            <Text style={[styles.statVal, { color }]}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </Animated.View>

      {/* Content Pillars */}
      <Animated.View entering={FadeInDown.delay(160).duration(400)} style={styles.section}>
        <Text style={styles.sectionTitle}>Content Pillars</Text>
        {profile.pillars.map((pillar) => (
          <View key={pillar.name} style={styles.pillarRow}>
            <Text style={styles.pillarName}>{pillar.name}</Text>
            <View style={styles.pillarBarTrack}>
              <View style={[styles.pillarBar, { width: `${pillar.weight}%`, backgroundColor: Colors.accent }]} />
            </View>
            <Text style={styles.pillarPct}>{pillar.weight}%</Text>
          </View>
        ))}
      </Animated.View>

      {/* NPU + Tech */}
      <Animated.View entering={FadeInDown.delay(240).duration(400)} style={styles.npuCard}>
        <View style={styles.npuCardHeader}>
          <NPUBadge size="lg" />
          <Text style={styles.npuTitle}>On-Device Processing</Text>
        </View>
        <Text style={styles.npuDesc}>
          BrandForge runs your digital twin completely on the iQOO NPU. Your personal content, voice profile, and brand data never leave your device.
        </Text>
        {[['RAG Retrieval', '12ms'], ['Content Scoring', '8ms'], ['Style Matching', '5ms']].map(([k, v]) => (
          <View key={k} style={styles.npuMetric}>
            <Text style={styles.npuMetricLabel}>{k}</Text>
            <View style={styles.dots} />
            <Text style={styles.npuMetricVal}>{v}</Text>
          </View>
        ))}
      </Animated.View>

      {/* API Status */}
      <Animated.View entering={FadeInDown.delay(320).duration(400)} style={styles.section}>
        <Text style={styles.sectionTitle}>API Status</Text>
        {[
          { name: 'Gemini API', status: true, desc: 'Content generation' },
          { name: 'Tavily API', status: true, desc: 'Live trend search' },
          { name: 'Twitter API', status: true, desc: 'Thread posting' },
        ].map(({ name, status, desc }) => (
          <View key={name} style={styles.apiRow}>
            <View style={[styles.statusDot, { backgroundColor: status ? Colors.success : Colors.danger }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.apiName}>{name}</Text>
              <Text style={styles.apiDesc}>{desc}</Text>
            </View>
            <Text style={[styles.apiStatus, { color: status ? Colors.success : Colors.danger }]}>
              {status ? 'Connected' : 'Error'}
            </Text>
          </View>
        ))}
      </Animated.View>

      {/* Post History */}
      {postedThreads.length > 0 && (
        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.section}>
          <Text style={styles.sectionTitle}>Posted Threads ({postedThreads.length})</Text>
          {postedThreads.slice(0, 5).map((thread, i) => (
            <View key={i} style={styles.historyRow}>
              <Ionicons name="logo-twitter" size={14} color={Colors.textMuted} />
              <Text style={styles.historyText} numberOfLines={1}>{thread.trendTopic}</Text>
              <Text style={styles.historyTime}>{new Date(thread.postedAt).toLocaleDateString()}</Text>
            </View>
          ))}
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { paddingHorizontal: 20, gap: 20 },

  profileCard: { backgroundColor: Colors.surface, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.accentLight, borderWidth: 2, borderColor: Colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 24, fontWeight: '700', color: Colors.accent },
  name: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 2 },
  handle: { fontSize: 14, color: Colors.textMuted, marginBottom: 10 },
  bio: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: 14 },
  badgeRow: { flexDirection: 'row', gap: 8 },
  typePill: { backgroundColor: Colors.accentLight, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  typePillText: { fontSize: 12, color: Colors.accent, fontWeight: '600' },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47%', backgroundColor: Colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', gap: 4 },
  statVal: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 12, color: Colors.textMuted },

  section: { backgroundColor: Colors.surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  pillarRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pillarName: { fontSize: 13, color: Colors.textSecondary, width: 110 },
  pillarBarTrack: { flex: 1, height: 6, backgroundColor: Colors.border, borderRadius: 3, overflow: 'hidden' },
  pillarBar: { height: 6, borderRadius: 3 },
  pillarPct: { fontSize: 12, color: Colors.textMuted, width: 35, textAlign: 'right' },

  npuCard: { backgroundColor: Colors.npuLight, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.npu + '30', gap: 12 },
  npuCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  npuTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  npuDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19 },
  npuMetric: { flexDirection: 'row', alignItems: 'center' },
  npuMetricLabel: { fontSize: 13, color: Colors.textSecondary },
  dots: { flex: 1, borderBottomWidth: 1, borderStyle: 'dashed', borderBottomColor: Colors.border, marginHorizontal: 8 },
  npuMetricVal: { fontSize: 13, fontWeight: '700', color: Colors.accent },

  apiRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  apiName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  apiDesc: { fontSize: 12, color: Colors.textMuted },
  apiStatus: { fontSize: 12, fontWeight: '600' },

  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  historyText: { flex: 1, fontSize: 13, color: Colors.textSecondary },
  historyTime: { fontSize: 11, color: Colors.textMuted },
});
