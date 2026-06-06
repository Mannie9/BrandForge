import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Animated as RNAnimated,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useStore } from '@/lib/store';
import { fetchTrends, Trend } from '@/lib/tavily';
import { SkeletonCard } from '@/components/SkeletonCard';
import { MatchBadge } from '@/components/MatchBadge';
import { NPUBadge } from '@/components/NPUBadge';

const CONTENT_MIX = [
  { label: 'AI News', pct: 30, color: Colors.accent },
  { label: 'AI Startups', pct: 20, color: Colors.success },
  { label: 'AI Tools', pct: 15, color: Colors.warning },
  { label: 'Future Tech', pct: 15, color: '#8B5CF6' },
  { label: 'Other', pct: 20, color: Colors.border },
];

function PulsingDot() {
  const scale = React.useRef(new RNAnimated.Value(1)).current;
  React.useEffect(() => {
    RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(scale, { toValue: 1.4, duration: 600, useNativeDriver: true }),
        RNAnimated.timing(scale, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <RNAnimated.View style={[styles.liveDot, { transform: [{ scale }] }]} />;
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { twinProfile, trends, setTrends, setTrendsLastFetched } = useStore();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadTrends = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await fetchTrends('all');
      setTrends(data);
      setTrendsLastFetched(Date.now());
    } catch (e) { }
    finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { if (trends.length === 0) loadTrends(); }, []);

  const getHour = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: 24 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadTrends(true)} tintColor={Colors.accent} />}
    >
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(0).duration(400)} style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getHour()} 👋</Text>
          <Text style={styles.name}>Varun Maya</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.bellBtn}>
            <Ionicons name="notifications-outline" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarText}>VM</Text>
          </View>
        </View>
      </Animated.View>

      {/* Twin Identity Card */}
      <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.card}>
        <View style={styles.twinRow}>
          <View>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitials}>VM</Text>
            </View>
            <View style={styles.liveBadge}>
              <View style={styles.liveGreenDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
          <View style={styles.twinInfo}>
            <Text style={styles.twinName}>Varun Maya</Text>
            <Text style={styles.twinHandle}>@varunmayaa</Text>
            <View style={styles.badgeRow}>
              <View style={styles.pillBlue}><Text style={styles.pillBlueText}>AI & Tech</Text></View>
              <View style={styles.pillGray}><Text style={styles.pillGrayText}>1.2M+</Text></View>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.statsRow}>
          {[['Posts', '847'], ['Followers', '1.2M'], ['Engagement', '4.2%']].map(([label, val], i) => (
            <React.Fragment key={label}>
              <View style={styles.statCol}>
                <Text style={styles.statLabel}>{label}</Text>
                <Text style={styles.statVal}>{val}</Text>
              </View>
              {i < 2 && <View style={styles.statDivider} />}
            </React.Fragment>
          ))}
        </View>

        <View style={styles.divider} />

        {/* NPU Row */}
        <View style={styles.npuRow}>
          <NPUBadge size="md" />
          <Text style={styles.npuLabel}>Processing locally · 12ms latency</Text>
        </View>
      </Animated.View>

      {/* Personality Cards */}
      <Animated.View entering={FadeInDown.delay(160).duration(400)}>
        <Text style={styles.sectionTitle}>Twin Personality</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizCards}>
          {/* Voice DNA */}
          <View style={[styles.horizCard, { minWidth: 170 }]}>
            <Text style={styles.horizCardLabel}>VOICE DNA</Text>
            {[['Tone', 'Curious + Educational'], ['Hook style', 'Question first'], ['Pace', 'Medium-fast']].map(([k, v]) => (
              <View key={k} style={styles.dnaRow}>
                <Text style={styles.dnaKey}>{k}</Text>
                <Text style={styles.dnaVal}>{v}</Text>
              </View>
            ))}
          </View>

          {/* Content Mix */}
          <View style={[styles.horizCard, { minWidth: 200 }]}>
            <Text style={styles.horizCardLabel}>CONTENT MIX</Text>
            <View style={styles.barChart}>
              {CONTENT_MIX.map(({ label, pct, color }) => (
                <View key={label} style={styles.barRow}>
                  <Text style={styles.barLabel}>{label}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
                  </View>
                  <Text style={styles.barPct}>{pct}%</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Language */}
          <View style={[styles.horizCard, { minWidth: 170 }]}>
            <Text style={styles.horizCardLabel}>LANGUAGE</Text>
            <Text style={styles.langPct}>95%</Text>
            <Text style={styles.langLabel}>English</Text>
            <View style={styles.langBar}>
              <View style={[styles.langFill, { width: '95%', backgroundColor: Colors.accent }]} />
              <View style={[styles.langFill, { width: '5%', backgroundColor: Colors.accentLight }]} />
            </View>
            <Text style={styles.langNote}>Conversational Indian English</Text>
          </View>
        </ScrollView>
      </Animated.View>

      {/* Live Trend Pulse */}
      <Animated.View entering={FadeInDown.delay(240).duration(400)}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trend Pulse</Text>
          <View style={styles.liveRow}>
            <PulsingDot />
            <Text style={styles.liveChip}>LIVE</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/trends')}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {loading ? (
          <View style={{ gap: 12 }}>
            {[1, 2, 3].map(i => <SkeletonCard key={i} height={76} />)}
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {trends.slice(0, 3).map((trend) => (
              <TouchableOpacity
                key={trend.id}
                style={styles.trendMini}
                onPress={() => router.push('/(tabs)/trends')}
                activeOpacity={0.8}
              >
                <View style={styles.trendMiniRow}>
                  <View style={styles.trendDot} />
                  <Text style={styles.trendMiniTitle} numberOfLines={1}>{trend.title}</Text>
                  <MatchBadge score={trend.matchScore} short />
                </View>
                <Text style={styles.trendMiniSource}>{trend.source} · {trend.velocity}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </Animated.View>

      {/* Quick Stats */}
      <Animated.View entering={FadeInDown.delay(320).duration(400)}>
        <View style={styles.quickStats}>
          {[['0', 'Posts today'], ['6', 'Trends caught'], ['97%', 'Twin accuracy']].map(([val, label]) => (
            <View key={label} style={styles.statCard}>
              <Text style={styles.statBig}>{val}</Text>
              <Text style={styles.statSmall}>{label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* NPU Performance Card */}
      <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.npuCard}>
        <View style={styles.npuCardHeader}>
          <Ionicons name="hardware-chip-outline" size={18} color={Colors.npu} />
          <Text style={styles.npuCardTitle}>On-Device Processing</Text>
          <NPUBadge size="sm" />
        </View>
        {[['RAG Retrieval', '12ms'], ['Style Matching', '8ms']].map(([k, v]) => (
          <View key={k} style={styles.npuMetric}>
            <Text style={styles.npuMetricLabel}>{k}</Text>
            <View style={styles.npuDots} />
            <Text style={styles.npuMetricVal}>{v}</Text>
          </View>
        ))}
        <Text style={styles.npuFooter}>Personal data never leaves your device</Text>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { paddingHorizontal: 20, gap: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: 13, color: Colors.textMuted },
  name: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bellBtn: { padding: 4 },
  avatarSmall: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 13, fontWeight: '700', color: Colors.accent },

  card: { backgroundColor: Colors.surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  twinRow: { flexDirection: 'row', gap: 16 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 18, fontWeight: '700', color: Colors.accent },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  liveGreenDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success },
  liveText: { fontSize: 10, fontWeight: '700', color: Colors.success },
  twinInfo: { flex: 1, gap: 3 },
  twinName: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  twinHandle: { fontSize: 13, color: Colors.textMuted },
  badgeRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  pillBlue: { backgroundColor: Colors.accentLight, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  pillBlueText: { fontSize: 11, fontWeight: '600', color: Colors.accent },
  pillGray: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  pillGrayText: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },

  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 14 },
  statsRow: { flexDirection: 'row' },
  statCol: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 11, color: Colors.textMuted, marginBottom: 4 },
  statVal: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  statDivider: { width: 1, backgroundColor: Colors.border },

  npuRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.npuLight, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  npuLabel: { fontSize: 12, color: Colors.textMuted },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.danger },
  liveChip: { fontSize: 11, fontWeight: '700', color: Colors.danger },
  seeAll: { fontSize: 13, color: Colors.accent, fontWeight: '500' },

  horizCards: { gap: 12, paddingRight: 4, paddingBottom: 4 },
  horizCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border },
  horizCardLabel: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 },
  dnaRow: { marginBottom: 8 },
  dnaKey: { fontSize: 11, color: Colors.textMuted },
  dnaVal: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  barChart: { gap: 8 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barLabel: { fontSize: 11, color: Colors.textMuted, width: 60 },
  barTrack: { flex: 1, height: 6, backgroundColor: Colors.border, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  barPct: { fontSize: 11, color: Colors.textMuted, width: 32, textAlign: 'right' },
  langPct: { fontSize: 32, fontWeight: '700', color: Colors.accent },
  langLabel: { fontSize: 14, color: Colors.textMuted, marginBottom: 10 },
  langBar: { flexDirection: 'row', height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  langFill: { height: 6 },
  langNote: { fontSize: 11, color: Colors.textMuted },

  trendMini: { backgroundColor: Colors.surface, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.border },
  trendMiniRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  trendDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.accent },
  trendMiniTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  trendMiniSource: { fontSize: 12, color: Colors.textMuted },

  quickStats: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, backgroundColor: Colors.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  statBig: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  statSmall: { fontSize: 11, color: Colors.textMuted, textAlign: 'center', marginTop: 2 },

  npuCard: { backgroundColor: Colors.npuLight, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.npu + '30' },
  npuCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  npuCardTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  npuMetric: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  npuMetricLabel: { fontSize: 13, color: Colors.textSecondary },
  npuDots: { flex: 1, borderBottomWidth: 1, borderBottomColor: Colors.border, borderStyle: 'dashed', marginHorizontal: 8 },
  npuMetricVal: { fontSize: 13, fontWeight: '700', color: Colors.accent, fontVariant: ['tabular-nums'] },
  npuFooter: { fontSize: 11, color: Colors.textMuted, marginTop: 4 },
});
