import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, LayoutAnimation, Clipboard,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useStore } from '@/lib/store';
import { analyzeComments } from '@/lib/gemini';
import { SkeletonCard } from '@/components/SkeletonCard';

const MOCK_COMMENTS = [
  { text: "Your AI content is so useful! Which tool do you recommend for beginners?", username: "techlearner99", platform: "instagram" },
  { text: "This is wrong. ChatGPT is way better than Claude stop spreading misinformation", username: "aicritiq22", platform: "x" },
  { text: "Love this breakdown! I've been using Cursor for 2 weeks now and productivity is up 3x", username: "devfounder", platform: "x" },
  { text: "Hey Varun, collaboration opportunity for our AI startup? DM please", username: "startup_founder_in", platform: "instagram" },
  { text: "Can you do a video on how to use AI for content creation as a solo creator?", username: "solocreator2026", platform: "instagram" },
  { text: "Your analysis of Anthropic funding was spot on. Great content as always 🙌", username: "ai_enthusiast_blr", platform: "x" },
];

const CATEGORY_CONFIG = {
  critical: { label: 'Critical', icon: 'alert-circle', bg: Colors.dangerLight, color: Colors.danger, border: Colors.danger + '30', sub: 'Needs attention' },
  high_value: { label: 'High Value', icon: 'star', bg: Colors.successLight, color: Colors.success, border: Colors.success + '30', sub: 'Potential leads' },
  question: { label: 'Questions', icon: 'help-circle', bg: Colors.accentLight, color: Colors.accent, border: Colors.accent + '30', sub: 'From your audience' },
  praise: { label: 'Praise', icon: 'heart', bg: Colors.warningLight, color: Colors.warning, border: Colors.warning + '30', sub: 'Keep it up' },
};

const PRIORITY_COLORS: Record<string, string> = { high: Colors.danger, medium: Colors.warning, low: Colors.border };

export default function CommentsScreen() {
  const insets = useSafeAreaInsets();
  const { showToast } = useStore();
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<any[]>([]);
  const [summary, setSummary] = useState({ critical_count: 0, high_value_count: 0, question_count: 0, praise_count: 0 });
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    setLoading(true);
    try {
      const result = await analyzeComments(MOCK_COMMENTS);
      const enriched = (result.analyzed_comments ?? []).map((r: any, i: number) => ({
        ...r,
        ...MOCK_COMMENTS[i],
      }));
      setComments(enriched);
      setSummary(result.summary ?? {});
    } catch {
      showToast('Using demo comments', 'info');
      setComments(MOCK_COMMENTS.map((c, i) => ({
        ...c, index: i + 1, category: ['question', 'critical', 'praise', 'high_value', 'question', 'praise'][i],
        sentiment: ['positive', 'negative', 'positive', 'positive', 'positive', 'positive'][i],
        priority: ['high', 'high', 'medium', 'medium', 'low', 'low'][i],
        suggested_reply: `Thanks for your comment! ${c.username}, appreciate your engagement.`,
      })));
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIds(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const summaryEntries = [
    { key: 'critical', count: summary.critical_count },
    { key: 'high_value', count: summary.high_value_count },
    { key: 'question', count: summary.question_count },
    { key: 'praise', count: summary.praise_count },
  ];

  const filtered = activeFilter ? comments.filter(c => c.category === activeFilter) : comments;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Comment Intelligence</Text>
        <Text style={styles.headerSub}>AI-analyzed insights from your content</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Summary Grid */}
        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.grid}>
          {summaryEntries.map(({ key, count }) => {
            const cfg = CATEGORY_CONFIG[key as keyof typeof CATEGORY_CONFIG];
            const isActive = activeFilter === key;
            return (
              <TouchableOpacity
                key={key}
                style={[styles.summaryCard, { backgroundColor: cfg.bg, borderColor: cfg.border }, isActive && styles.summaryCardActive]}
                onPress={() => setActiveFilter(activeFilter === key ? null : key)}
                activeOpacity={0.8}
              >
                <Ionicons name={cfg.icon as any} size={20} color={cfg.color} />
                <Text style={[styles.summaryCount, { color: cfg.color }]}>{count}</Text>
                <Text style={styles.summaryLabel}>{cfg.label}</Text>
                <Text style={styles.summarySub}>{cfg.sub}</Text>
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {/* Comment List */}
        {loading ? (
          <View style={{ gap: 12 }}>
            {[1, 2, 3, 4].map(i => <SkeletonCard key={i} height={100} />)}
          </View>
        ) : (
          filtered.map((comment, i) => {
            const cfg = CATEGORY_CONFIG[comment.category as keyof typeof CATEGORY_CONFIG] ?? CATEGORY_CONFIG.question;
            const expanded = expandedIds.has(i);
            return (
              <Animated.View key={i} entering={FadeInDown.delay(i * 60).duration(300)} style={[styles.commentCard, { borderLeftColor: PRIORITY_COLORS[comment.priority] ?? Colors.border }]}>
                <View style={styles.commentTop}>
                  <View style={[styles.platformBadge, { backgroundColor: comment.platform === 'x' ? '#000' : '#E1306C' }]}>
                    <Ionicons name={comment.platform === 'x' ? 'logo-twitter' : 'logo-instagram'} size={11} color="#fff" />
                  </View>
                  <Text style={styles.commentUser}>@{comment.username}</Text>
                  <View style={[styles.catBadge, { backgroundColor: cfg.bg }]}>
                    <Text style={[styles.catBadgeText, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                </View>

                <Text style={styles.commentText}>{comment.text}</Text>

                <TouchableOpacity style={styles.replyTrigger} onPress={() => toggleExpand(i)}>
                  <Text style={styles.replyTriggerText}>💡 Suggested reply</Text>
                  <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={14} color={Colors.accent} />
                </TouchableOpacity>

                {expanded && (
                  <View style={styles.replyBox}>
                    <Text style={styles.replyText}>{comment.suggested_reply}</Text>
                    <TouchableOpacity
                      style={styles.replyBtn}
                      onPress={() => {
                        Clipboard.setString(comment.suggested_reply ?? '');
                        showToast('Reply copied!', 'success');
                      }}
                    >
                      <Ionicons name="copy-outline" size={13} color={Colors.textSecondary} />
                      <Text style={styles.replyBtnText}>Copy reply</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </Animated.View>
            );
          })
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  headerSub: { fontSize: 14, color: Colors.textMuted, marginTop: 2 },
  content: { paddingHorizontal: 20, paddingTop: 8, gap: 12 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  summaryCard: { width: '47%', borderRadius: 16, padding: 14, borderWidth: 1, gap: 3 },
  summaryCardActive: { transform: [{ scale: 1.02 }], borderWidth: 2 },
  summaryCount: { fontSize: 24, fontWeight: '700' },
  summaryLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  summarySub: { fontSize: 11, color: Colors.textMuted },

  commentCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border, borderLeftWidth: 3 },
  commentTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  platformBadge: { width: 22, height: 22, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  commentUser: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  catBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  catBadgeText: { fontSize: 11, fontWeight: '600' },
  commentText: { fontSize: 14, color: Colors.textSecondary, lineHeight: 21, marginBottom: 12 },

  replyTrigger: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  replyTriggerText: { fontSize: 13, color: Colors.accent, fontWeight: '500' },
  replyBox: { backgroundColor: Colors.accentLight, borderRadius: 12, padding: 14, marginTop: 10 },
  replyText: { fontSize: 14, color: Colors.textPrimary, lineHeight: 21, fontStyle: 'italic', marginBottom: 10 },
  replyBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  replyBtnText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
});
