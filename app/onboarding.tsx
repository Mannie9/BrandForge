import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated as RNAnimated,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useStore } from '@/lib/store';
import { getTwinProfile } from '@/lib/twinData';

const STEPS = [
  { text: 'Connecting to Instagram profile', duration: 1500, result: '1.2M followers · AI & Tech Creator · Since 2019' },
  { text: 'Analyzing your content style', duration: 2000, result: 'AI Educator · Conversational English · Curious tone' },
  { text: 'Transcribing Reels library', duration: 2000, result: '8 Reels processed · 4,200+ words analyzed' },
  { text: 'Building voice fingerprint', duration: 1500, result: 'Tone: Curious + Educational · 95% English · 5% Hindi' },
  { text: 'Indexing brand knowledge base', duration: 1500, result: '8 content vectors · RAG index active' },
  { text: 'Calibrating trend radar', duration: 1500, result: '20 high-match topics · 847 sources monitored' },
  { text: 'Digital Twin ready ✓', duration: 500, result: 'Twin confidence: 97%' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAuthenticated, setTwinProfile } = useStore();
  const [stepStatuses, setStepStatuses] = useState<Array<'pending' | 'active' | 'done'>>(() =>
    STEPS.map(() => 'pending')
  );
  const [currentStep, setCurrentStep] = useState(0);
  const [showButton, setShowButton] = useState(false);
  const [done, setDone] = useState(false);

  const ringRotation = useRef(new RNAnimated.Value(0)).current;
  const ringAnimation = useRef<RNAnimated.CompositeAnimation | null>(null);

  useEffect(() => {
    ringAnimation.current = RNAnimated.loop(
      RNAnimated.timing(ringRotation, { toValue: 1, duration: 3000, useNativeDriver: true })
    );
    ringAnimation.current.start();
    runSteps();
    return () => ringAnimation.current?.stop();
  }, []);

  const runSteps = async () => {
    for (let i = 0; i < STEPS.length; i++) {
      setStepStatuses(prev => prev.map((s, idx) => idx === i ? 'active' : s));
      setCurrentStep(i);
      await new Promise(r => setTimeout(r, STEPS[i].duration));
      setStepStatuses(prev => prev.map((s, idx) => idx === i ? 'done' : s));
    }
    setDone(true);
    setAuthenticated(true);
    setTwinProfile(getTwinProfile() as any);
    setTimeout(() => setShowButton(true), 300);
    setTimeout(() => router.replace('/(tabs)'), 3000);
  };

  const spin = ringRotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Logo small */}
      <View style={styles.logoSmall}>
        <Text style={styles.brandBold}>Brand</Text>
        <Text style={styles.brandAccent}>Forge</Text>
      </View>

      {/* Avatar with rotating ring */}
      <View style={styles.avatarSection}>
        <RNAnimated.View style={[styles.ring, { transform: [{ rotate: spin }] }, done && styles.ringDone]} />
        <View style={[styles.avatar, done && styles.avatarDone]}>
          <Text style={styles.avatarInitials}>VM</Text>
        </View>
      </View>

      <Text style={styles.title}>Building your Digital Twin</Text>
      <Text style={styles.subtitle}>This takes about 15 seconds</Text>

      {/* Steps */}
      <View style={styles.stepsList}>
        {STEPS.map((step, i) => {
          const status = stepStatuses[i];
          return (
            <Animated.View key={i} style={styles.stepRow}>
              {/* Icon */}
              <View style={styles.stepIcon}>
                {status === 'pending' && <View style={styles.pendingCircle} />}
                {status === 'active' && (
                  <View style={styles.activeCircle}>
                    <RNAnimated.View style={[styles.spinDot]} />
                  </View>
                )}
                {status === 'done' && (
                  <View style={styles.doneCircle}>
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  </View>
                )}
              </View>

              <View style={styles.stepContent}>
                <Text style={[styles.stepText, status === 'done' && styles.stepTextDone]}>
                  {step.text}
                </Text>
                {status === 'done' && (
                  <Animated.Text entering={FadeIn.duration(300)} style={styles.stepResult}>
                    {step.result}
                  </Animated.Text>
                )}
              </View>
            </Animated.View>
          );
        })}
      </View>

      {/* CTA Button */}
      {showButton && (
        <Animated.View entering={FadeInDown.duration(400)} style={styles.btnWrap}>
          <TouchableOpacity
            style={styles.dashboardBtn}
            onPress={() => router.replace('/(tabs)')}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[Colors.accent, Colors.accentHover]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnGradient}
            >
              <Text style={styles.btnText}>Open Dashboard →</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { alignItems: 'center', paddingHorizontal: 24 },
  logoSmall: { flexDirection: 'row', marginBottom: 32 },
  brandBold: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  brandAccent: { fontSize: 22, fontWeight: '700', color: Colors.accent },

  avatarSection: { alignItems: 'center', justifyContent: 'center', width: 100, height: 100, marginBottom: 24 },
  ring: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: 'transparent',
    borderTopColor: Colors.accent,
    borderRightColor: Colors.accentLight,
  },
  ringDone: { borderTopColor: Colors.success, borderRightColor: Colors.successLight },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.accentLight,
    borderWidth: 2,
    borderColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarDone: { borderColor: Colors.success, backgroundColor: Colors.successLight },
  avatarInitials: { fontSize: 26, fontWeight: '700', color: Colors.accent, fontVariant: ['tabular-nums'] },

  title: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary, marginBottom: 6, textAlign: 'center' },
  subtitle: { fontSize: 14, color: Colors.textMuted, marginBottom: 36, textAlign: 'center' },

  stepsList: { width: '100%', maxWidth: 380, gap: 18 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  stepIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', marginTop: 2 },

  pendingCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: Colors.border },
  activeCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  spinDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.accent },
  doneCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },

  stepContent: { flex: 1, paddingTop: 4 },
  stepText: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  stepTextDone: { color: Colors.textSecondary },
  stepResult: { fontSize: 12, color: Colors.textMuted, marginTop: 3 },

  btnWrap: { width: '100%', maxWidth: 380, marginTop: 36 },
  dashboardBtn: { borderRadius: 14, overflow: 'hidden' },
  btnGradient: { height: 54, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 16, fontWeight: '600', color: '#fff' },
});
