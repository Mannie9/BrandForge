import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInLeft } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useStore } from '@/lib/store';

const { width } = Dimensions.get('window');

const SOCIAL_BUTTONS = [
  {
    id: 'instagram',
    label: 'Continue with Instagram',
    colors: ['#833AB4', '#FD1D1D', '#F77737'] as const,
    icon: 'logo-instagram',
  },
  {
    id: 'twitter',
    label: 'Continue with X',
    colors: ['#000000', '#1a1a1a'] as const,
    icon: 'logo-twitter',
  },
  {
    id: 'threads',
    label: 'Continue with Threads',
    colors: ['#000000', '#222222'] as const,
    icon: 'chatbubble-ellipses',
  },
];

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { setAuthenticated } = useStore();

  const handleLogin = (id: string) => {
    setLoadingId(id);
    setTimeout(() => {
      setLoadingId(null);
      router.replace('/onboarding');
    }, 1500);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Wordmark */}
      <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.logoRow}>
        <Text style={styles.brandBold}>Brand</Text>
        <Text style={styles.brandAccent}>Forge</Text>
        <Ionicons name="flash" size={22} color={Colors.accent} style={{ marginLeft: 4, marginTop: 2 }} />
      </Animated.View>

      <Animated.Text entering={FadeInDown.delay(180).duration(500)} style={styles.tagline}>
        Your AI-powered digital twin
      </Animated.Text>

      {/* Card */}
      <Animated.View entering={FadeInDown.delay(280).duration(500)} style={styles.card}>
        <Text style={styles.cardLabel}>CONNECT YOUR ACCOUNTS</Text>

        <View style={{ gap: 10, marginTop: 20 }}>
          {SOCIAL_BUTTONS.map((btn, i) => (
            <Animated.View key={btn.id} entering={FadeInLeft.delay(360 + i * 60).duration(400)}>
              <TouchableOpacity
                style={styles.socialBtn}
                onPress={() => handleLogin(btn.id)}
                activeOpacity={0.8}
                disabled={loadingId !== null}
              >
                <LinearGradient
                  colors={btn.colors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.iconBg}
                >
                  <Ionicons name={btn.icon as any} size={18} color="#fff" />
                </LinearGradient>
                <Text style={styles.socialLabel}>{btn.label}</Text>
                {loadingId === btn.id ? (
                  <ActivityIndicator size="small" color={Colors.textMuted} />
                ) : (
                  <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                )}
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </Animated.View>

      <Animated.Text entering={FadeInDown.delay(600).duration(400)} style={styles.disclaimer}>
        By connecting, BrandForge reads your public content to build your digital twin. Your data is processed locally.
      </Animated.Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { alignItems: 'center', paddingHorizontal: 20 },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  brandBold: { fontSize: 36, fontWeight: '700', color: Colors.textPrimary },
  brandAccent: { fontSize: 36, fontWeight: '700', color: Colors.accent },
  tagline: { fontSize: 15, color: Colors.textSecondary, marginBottom: 40, textAlign: 'center' },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  iconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  disclaimer: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 18,
    marginTop: 24,
  },
});
