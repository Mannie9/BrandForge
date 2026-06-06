import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, Animated as RNAnimated,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useStore } from '@/lib/store';
import { fetchTrends, Trend, timeAgo } from '@/lib/tavily';
import { SkeletonCard } from '@/components/SkeletonCard';
import { MatchBadge } from '@/components/MatchBadge';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'ai-tools', label: 'AI Tools' },
  { id: 'llms', label: 'LLMs' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'startups', label: 'Startups' },
  { id: 'india-tech', label: 'India Tech' },
];

function PulsingDot() {
  const scale = React.useRef(new RNAnimated.Value(1)).current;
  React.useEffect(() => {
    RNAnimated.loop(RNAnimated.sequence([
      RNAnimated.timing(scale, { toValue: 1.5, duration: 600, useNativeDriver: true }),
      RNAnimated.timing(scale, { toValue: 1, duration: 600, useNativeDriver: true }),
    ])).start();
  }, []);
  return <RNAnimated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.danger }, { transform: [{ scale }] }]} />;
}

function VelocityBadge({ velocity }: { velocity: string }) {
  const config = {
    Spiking: { bg: Colors.dangerLight, color: Colors.danger, icon: 'flame', label: 'Spiking' },
    Rising: { bg: Colors.warningLight, color: Colors.warning, icon: 'trending-up', label: 'Rising' },
    Stable: { bg: Colors.surface, color: Colors.textMuted, icon: 'remove', label: 'Stable' },
  }[velocity] ?? { bg: Colors.surface, color: Colors.textMuted, icon: 'remove', label: velocity };
  return (
    <View style={[styles.velBadge, { backgroundColor: config.bg }]}>
      <Ionicons name={config.icon as any} size={11} color={config.color} />
      <Text style={[styles.velText, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

export default function TrendsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { trends, setTrends, setTrendsLastFetched } = useStore();
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const load = async (f = filter, isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(false);
    try {
      const data = await fetchTrends(f);
      setTrends(data);
      setTrendsLastFetched(Date.now());
    } catch { setError(true); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(filter); }, [filter]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Trend Radar</Text>
          <View style={styles.liveRow}>
            <PulsingDot />
            <Text style={styles.liveText}>LIVE · Updated just now</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => load(filter)} style={styles.refreshBtn}>
          <Ionicons name="refresh-outline" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.id}
            style={[styles.pill, filter === f.id && styles.pillActive]}
            onPress={() => setFilter(f.id)}
            activeOpacity={0.8}
          >
            <Text style={[styles.pillText, filter === f.id && styles.pillTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Trends List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(filter, true)} tintColor={Colors.accent} />}
      >
        {loading && [1, 2, 3, 4, 5].map(i => <SkeletonCard key={i} height={180} style={{ marginBottom: 14 }} />)}

        {error && !loading && (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Couldn't load trends</Text>
            <Text style={styles.errorSub}>Check your Tavily API key</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => load(filter)}>
              <Text style={styles.retryText}>Try again</Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && !error && trends.map((trend) => (
          <TrendCard key={trend.id} trend={trend} router={router} />
        ))}

        <View style={{ height: 16 }} />
      </ScrollView>
    </View>
  );
}

function TrendCard({ trend, router }: { trend: Trend; router: any }) {
  const CONTENT_TYPES = [
    { label: '🎬 Reel Script', type: 'reel' },
    { label: '🧵 X Thread', type: 'thread' },
    { label: '📊 Carousel', type: 'carousel' },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.source}>{trend.source}</Text>
        <Text style={styles.timeAgo}>{timeAgo(trend.publishedAt)}</Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>{trend.title}</Text>

      <View style={styles.badgeRow}>
        <MatchBadge score={trend.matchScore} />
        <VelocityBadge velocity={trend.velocity} />
      </View>

      <Text style={styles.summary} numberOfLines={2}>{trend.summary}</Text>

      {trend.keywords.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.kws}>
          {trend.keywords.slice(0, 4).map(kw => (
            <View key={kw} style={styles.kwPill}>
              <Text style={styles.kwText}>#{kw}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {trend.whyItFits && (
        <View style={styles.whyBox}>
          <Text style={styles.whyLabel}>Why this fits you:</Text>
          <Text style={styles.whyText}>{trend.whyItFits}</Text>
        </View>
      )}

      <View style={styles.actions}>
        {CONTENT_TYPES.map(({ label, type }) => (
          <TouchableOpacity
            key={type}
            style={styles.actionBtn}
            activeOpacity={0.8}
            onPress={() => router.push({ pathname: '/(tabs)/create', params: { trend: trend.title, summary: trend.summary, type } })}
          >
            <Text style={styles.actionText}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        onPress={() => router.push({ pathname: '/(tabs)/create', params: { trend: trend.title, summary: trend.summary, type: 'all' } })}
      >
        <Text style={styles.createAll}>Create all three →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  liveText: { fontSize: 12, color: Colors.textMuted },
  refreshBtn: { padding: 8, marginTop: 4 },

  filters: { paddingHorizontal: 20, gap: 8, paddingBottom: 12 },
  pill: { height: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, justifyContent: 'center' },
  pillActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  pillText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  pillTextActive: { color: '#fff', fontWeight: '600' },

  list: { paddingHorizontal: 20, paddingTop: 4 },

  errorBox: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  errorTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  errorSub: { fontSize: 13, color: Colors.textMuted },
  retryBtn: { marginTop: 8, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary },

  card: { backgroundColor: Colors.surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border, marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  source: { fontSize: 12, color: Colors.textMuted },
  timeAgo: { fontSize: 12, color: Colors.textMuted },
  title: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, lineHeight: 22, marginBottom: 10 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  summary: { fontSize: 14, color: Colors.textSecondary, lineHeight: 21, marginBottom: 10 },

  kws: { marginBottom: 10 },
  kwPill: { backgroundColor: Colors.accentLight, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginRight: 6 },
  kwText: { fontSize: 11, color: Colors.accent, fontWeight: '500' },

  whyBox: { borderLeftWidth: 3, borderLeftColor: Colors.accentLight, paddingLeft: 12, marginBottom: 14 },
  whyLabel: { fontSize: 11, color: Colors.textMuted },
  whyText: { fontSize: 13, color: Colors.textSecondary, fontStyle: 'italic' },

  actions: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  actionBtn: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, paddingVertical: 9, alignItems: 'center' },
  actionText: { fontSize: 12, fontWeight: '500', color: Colors.textSecondary },
  createAll: { fontSize: 13, color: Colors.accent, textAlign: 'center', fontWeight: '500' },

  velBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  velText: { fontSize: 11, fontWeight: '600' },
});
