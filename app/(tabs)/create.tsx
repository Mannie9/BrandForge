import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Animated as RNAnimated,
  Clipboard, Alert, Modal, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useStore } from '@/lib/store';
import { generateAllContent, generateReelScript, generateThread, generateCarousel } from '@/lib/gemini';
import { SkeletonCard } from '@/components/SkeletonCard';
import { MatchBadge } from '@/components/MatchBadge';
import { NPUBadge } from '@/components/NPUBadge';
import { Config } from '@/constants/config';

const LOADING_TEXTS = [
  'Analyzing trend context...',
  'Retrieving your brand voice...',
  'Generating in your style...',
  "Applying Varun's hooks...",
];

const SECTION_COLORS: Record<string, string> = {
  hook: Colors.warning,
  context: Colors.accent,
  what_happened: Colors.success,
  why_it_matters: '#8B5CF6',
  bigger_trend: '#EC4899',
  opinion: Colors.danger,
  cta: Colors.textMuted,
};

const SECTION_LABELS: Record<string, string> = {
  hook: 'HOOK · 0–5s',
  context: 'CONTEXT · 5–15s',
  what_happened: 'WHAT HAPPENED · 15–25s',
  why_it_matters: 'WHY IT MATTERS · 25–40s',
  bigger_trend: 'BIGGER TREND · 40–50s',
  opinion: 'OPINION · 50–55s',
  cta: 'CTA · 55–60s',
};

export default function CreateScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ trend?: string; summary?: string; type?: string }>();
  const { generatedContent, setGeneratedContent, showToast } = useStore();

  const trend = params.trend ?? '';
  const summary = params.summary ?? '';
  const type = params.type ?? 'all';
  const cacheKey = `${trend}__${type}`;

  const [phase, setPhase] = useState<'animation' | 'loading' | 'done'>('animation');
  const [loadingTextIdx, setLoadingTextIdx] = useState(0);
  const [progress] = useState(new RNAnimated.Value(0));
  const [activeTab, setActiveTab] = useState(0);
  const [content, setContent] = useState<any>(null);
  const [postModal, setPostModal] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    // Cycle loading text
    const interval = setInterval(() => {
      setLoadingTextIdx(i => (i + 1) % LOADING_TEXTS.length);
    }, 750);

    // Progress bar
    RNAnimated.timing(progress, { toValue: 1, duration: 3000, useNativeDriver: false }).start();

    // After 3s start generating
    const timer = setTimeout(async () => {
      clearInterval(interval);
      setPhase('loading');

      // Check cache
      if (generatedContent[cacheKey]) {
        setContent(generatedContent[cacheKey]);
        setPhase('done');
        return;
      }

      try {
        let result: any;
        if (type === 'all' || !type) {
          result = await generateAllContent(trend, summary);
        } else if (type === 'reel') {
          result = { reel: await generateReelScript(trend, summary) };
        } else if (type === 'thread') {
          result = { thread: await generateThread(trend, summary) };
        } else if (type === 'carousel') {
          result = { carousel: await generateCarousel(trend, summary) };
        }
        const cached = { ...result, generatedAt: Date.now() };
        setGeneratedContent(cacheKey, cached);
        setContent(cached);
        setPhase('done');
      } catch (e) {
        showToast('Generation failed. Check your Gemini API key.', 'error');
        setPhase('done');
      }
    }, 3000);

    return () => { clearTimeout(timer); clearInterval(interval); };
  }, [trend, type]);

  const progressWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  if (phase === 'animation' || phase === 'loading') {
    return (
      <View style={[styles.screen, styles.centerScreen, { paddingTop: insets.top }]}>
        <View style={styles.orb}>
          <LinearGradient colors={[Colors.accent, '#8B5CF6']} style={styles.orbGrad} />
        </View>
        <Text style={styles.loadingText}>{LOADING_TEXTS[loadingTextIdx]}</Text>
        <View style={styles.progressTrack}>
          <RNAnimated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        {phase === 'loading' && <ActivityIndicator style={{ marginTop: 16 }} color={Colors.accent} />}
      </View>
    );
  }

  const TABS = [
    { label: 'Reel Script', key: 'reel' },
    { label: 'X Thread', key: 'thread' },
    { label: 'Carousel', key: 'carousel' },
  ];

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    showToast('Copied to clipboard!', 'success');
  };

  const postThread = async () => {
    setPosting(true);
    // Twitter posting via direct API
    const tweets = content?.thread?.tweets ?? [];
    try {
      let prevId: string | null = null;
      for (const tweet of tweets) {
        const body: any = { text: tweet.content };
        if (prevId) body.reply = { in_reply_to_tweet_id: prevId };
        const res = await fetch('https://api.twitter.com/2/tweets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `OAuth oauth_consumer_key="${Config.TWITTER_CLIENT_ID}", oauth_token="${Config.TWITTER_ACCESS_TOKEN}"`,
          },
          body: JSON.stringify(body),
        });
        
        const d = await res.json();
        if (!res.ok) {
          throw new Error(d.detail || 'Twitter API Error');
        }
        
        prevId = d?.data?.id ?? null;
        await new Promise(r => setTimeout(r, 500));
      }
      setPostModal(false);
      setPosting(false);
      showToast('Thread posted to X! 🎉', 'success');
    } catch (err: any) {
      setPosting(false);
      console.log('X Posting Error:', err);
      showToast('Posting failed. Make sure tokens have Write access.', 'error');
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.createHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.createTitle} numberOfLines={1}>{trend || 'Content Creation'}</Text>
          <View style={styles.contextRow}>
            {content?.context && <MatchBadge score={content.context.matchScore ?? 85} short />}
            <NPUBadge size="sm" />
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {TABS.map((tab, i) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === i && styles.tabActive]}
            onPress={() => setActiveTab(i)}
          >
            <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.tabContent}>
        {/* REEL TAB */}
        {activeTab === 0 && (
          <>
            {!content?.reel ? (
              <View style={{ gap: 12 }}><SkeletonCard height={80} /><SkeletonCard height={80} /><SkeletonCard height={80} /></View>
            ) : (
              <>
                {Object.entries(SECTION_LABELS).map(([key, label]) => (
                  content.reel[key] && (
                    <Animated.View key={key} entering={FadeIn.duration(400)} style={[styles.scriptSection, { borderLeftColor: SECTION_COLORS[key] }]}>
                      <Text style={[styles.scriptSectionLabel, { color: SECTION_COLORS[key] }]}>{label}</Text>
                      <Text style={styles.scriptText}>{content.reel[key]}</Text>
                    </Animated.View>
                  )
                ))}

                {content.reel.suggested_hashtags && (
                  <View style={styles.hashtagSection}>
                    <Text style={styles.hashLabel}>Suggested Hashtags</Text>
                    <View style={styles.hashRow}>
                      {content.reel.suggested_hashtags.map((tag: string) => (
                        <TouchableOpacity key={tag} style={styles.hashPill} onPress={() => copyToClipboard(tag)}>
                          <Text style={styles.hashText}>{tag}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

                <TouchableOpacity style={styles.copyBtn} onPress={() => copyToClipboard(content.reel.full_script ?? '')}>
                  <Ionicons name="copy-outline" size={16} color={Colors.textSecondary} />
                  <Text style={styles.copyBtnText}>Copy Script</Text>
                </TouchableOpacity>
              </>
            )}
          </>
        )}

        {/* THREAD TAB */}
        {activeTab === 1 && (
          <>
            {!content?.thread ? (
              <View style={{ gap: 12 }}><SkeletonCard height={100} /><SkeletonCard height={100} /></View>
            ) : (
              <>
                {content.thread.tweets?.map((tweet: any, i: number) => (
                  <Animated.View key={i} entering={FadeInDown.delay(i * 60).duration(300)} style={styles.tweetCard}>
                    <View style={styles.tweetHeader}>
                      <View style={styles.tweetAvatar}><Text style={styles.tweetAvatarText}>VM</Text></View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.tweetName}>Varun Maya</Text>
                        <Text style={styles.tweetHandle}>@varunmayaa</Text>
                      </View>
                      <Text style={styles.tweetNum}>{i + 1} / {content.thread.tweets.length}</Text>
                    </View>
                    <Text style={styles.tweetContent}>{tweet.content}</Text>
                    <Text style={[styles.charCount, tweet.char_count > 280 && { color: Colors.danger }]}>
                      {tweet.char_count ?? tweet.content?.length ?? 0} / 280
                    </Text>
                  </Animated.View>
                ))}

                <View style={styles.postBox}>
                  <Text style={styles.postBoxTitle}>Ready to post this thread?</Text>
                  <TouchableOpacity style={styles.postBtn} onPress={() => setPostModal(true)}>
                    <LinearGradient colors={[Colors.accent, Colors.accentHover]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.postBtnGrad}>
                      <Text style={styles.postBtnText}>Post to X</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </>
        )}

        {/* CAROUSEL TAB */}
        {activeTab === 2 && (
          <>
            {!content?.carousel ? (
              <View style={{ gap: 12 }}><SkeletonCard height={300} /></View>
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.slidesRow}>
                  {content.carousel.slides?.map((slide: any, i: number) => (
                    <View key={i} style={styles.slideCard}>
                      {slide.type === 'hook' ? (
                        <LinearGradient colors={[Colors.accentLight, '#fff']} style={styles.slideInner}>
                          <Text style={styles.slideEmoji}>{slide.emoji}</Text>
                          <Text style={styles.slideHeadline}>{slide.headline}</Text>
                          <Text style={styles.slideSubtext}>{slide.subtext}</Text>
                          <Text style={styles.slideHandle}>@varunmayaa</Text>
                        </LinearGradient>
                      ) : slide.type === 'cta' ? (
                        <LinearGradient colors={[Colors.accent, Colors.accentHover]} style={styles.slideInner}>
                          <Text style={styles.slideEmoji}>{slide.emoji}</Text>
                          <Text style={[styles.slideHeadline, { color: '#fff' }]}>{slide.headline}</Text>
                          <Text style={[styles.slideSubtext, { color: 'rgba(255,255,255,0.8)' }]}>{slide.subtext}</Text>
                          <Text style={[styles.slideSubtext, { color: 'rgba(255,255,255,0.9)', fontStyle: 'italic', marginTop: 8 }]}>{slide.question}</Text>
                        </LinearGradient>
                      ) : (
                        <View style={[styles.slideInner, { backgroundColor: '#fff' }]}>
                          <Text style={styles.slideEmoji}>{slide.emoji}</Text>
                          <Text style={[styles.slideNum]}>0{slide.number}</Text>
                          <Text style={[styles.slideHeadline, { fontSize: 18 }]}>{slide.headline}</Text>
                          {slide.bullets?.map((b: string, bi: number) => (
                            <View key={bi} style={styles.bullet}>
                              <View style={styles.bulletDot} />
                              <Text style={styles.bulletText}>{b}</Text>
                            </View>
                          ))}
                          <Text style={[styles.slideHandle, { marginTop: 'auto' }]}>@varunmayaa</Text>
                        </View>
                      )}
                    </View>
                  ))}
                </ScrollView>

                <TouchableOpacity style={styles.copyBtn} onPress={() => {
                  const allText = content.carousel.slides?.map((s: any, i: number) =>
                    `Slide ${i + 1}:\n${s.headline}\n${s.bullets?.join('\n') ?? s.subtext ?? ''}`
                  ).join('\n\n');
                  copyToClipboard(allText ?? '');
                }}>
                  <Ionicons name="copy-outline" size={16} color={Colors.textSecondary} />
                  <Text style={styles.copyBtnText}>Copy All Slide Text</Text>
                </TouchableOpacity>
              </>
            )}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Post Confirmation Modal */}
      <Modal visible={postModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Post to X?</Text>
            <Text style={styles.modalSub}>This will post a {content?.thread?.tweets?.length ?? 6}-tweet thread to @varunmayaa</Text>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {content?.thread?.tweets?.map((tw: any, i: number) => (
                <Text key={i} style={styles.modalTweet}>{i + 1}. {tw.content}</Text>
              ))}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setPostModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={postThread} disabled={posting}>
                {posting ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.confirmText}>Post Now</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  centerScreen: { alignItems: 'center', justifyContent: 'center' },
  orb: { width: 80, height: 80, borderRadius: 40, overflow: 'hidden', marginBottom: 24 },
  orbGrad: { flex: 1 },
  loadingText: { fontSize: 15, color: Colors.textSecondary, marginBottom: 20, textAlign: 'center', paddingHorizontal: 40 },
  progressTrack: { width: 220, height: 4, backgroundColor: Colors.border, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: 4, backgroundColor: Colors.accent, borderRadius: 2 },

  createHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 10, gap: 12 },
  createTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  contextRow: { flexDirection: 'row', gap: 8, marginTop: 4 },

  tabBar: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 16, margin: 16, padding: 4 },
  tab: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 12 },
  tabActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 13, color: Colors.textMuted, fontWeight: '500' },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '600' },

  tabContent: { paddingHorizontal: 16, paddingBottom: 40 },

  scriptSection: { borderLeftWidth: 3, paddingLeft: 14, marginBottom: 16 },
  scriptSectionLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  scriptText: { fontSize: 15, color: Colors.textPrimary, lineHeight: 24 },

  hashtagSection: { marginVertical: 16 },
  hashLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8 },
  hashRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hashPill: { backgroundColor: Colors.accentLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  hashText: { fontSize: 12, color: Colors.accent, fontWeight: '500' },

  copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 20, justifyContent: 'center', marginTop: 8 },
  copyBtnText: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary },

  tweetCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 10 },
  tweetHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  tweetAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  tweetAvatarText: { fontSize: 13, fontWeight: '700', color: Colors.accent },
  tweetName: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  tweetHandle: { fontSize: 12, color: Colors.textMuted },
  tweetNum: { fontSize: 11, color: Colors.textMuted },
  tweetContent: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22 },
  charCount: { fontSize: 11, color: Colors.textMuted, textAlign: 'right', marginTop: 8 },

  postBox: { backgroundColor: Colors.accentLight, borderRadius: 16, padding: 16, marginTop: 8, borderWidth: 1, borderColor: Colors.accentLight },
  postBoxTitle: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 12, textAlign: 'center' },
  postBtn: { borderRadius: 12, overflow: 'hidden' },
  postBtnGrad: { height: 48, alignItems: 'center', justifyContent: 'center' },
  postBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },

  slidesRow: { gap: 12, paddingRight: 16, paddingBottom: 8 },
  slideCard: { width: 200, height: 340, borderRadius: 20, overflow: 'hidden', borderWidth: 2, borderColor: Colors.borderStrong, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
  slideInner: { flex: 1, padding: 16, justifyContent: 'flex-start' },
  slideEmoji: { fontSize: 28, marginBottom: 8 },
  slideHeadline: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  slideSubtext: { fontSize: 13, color: Colors.textSecondary },
  slideHandle: { fontSize: 11, color: Colors.accent, marginTop: 8 },
  slideNum: { fontSize: 24, fontWeight: '800', color: Colors.accent, marginBottom: 8 },
  bullet: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 6 },
  bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.accent, marginTop: 6 },
  bulletText: { flex: 1, fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '80%' },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 6 },
  modalSub: { fontSize: 14, color: Colors.textMuted, marginBottom: 16 },
  modalScroll: { maxHeight: 200, marginBottom: 20 },
  modalTweet: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20, marginBottom: 10 },
  modalActions: { flexDirection: 'row', gap: 10 },
  cancelBtn: { flex: 1, backgroundColor: Colors.surface, borderRadius: 12, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  cancelText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  confirmBtn: { flex: 1, backgroundColor: Colors.accent, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  confirmText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});
