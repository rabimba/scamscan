import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';

// Floating particle positions for ambient atmosphere
const PARTICLES = [
  { x: -120, y: -200, size: 4, duration: 4200 },
  { x: 95, y: -160, size: 3, duration: 3600 },
  { x: -65, y: 130, size: 5, duration: 5000 },
  { x: 145, y: 70, size: 3, duration: 3800 },
  { x: -105, y: 40, size: 4, duration: 4600 },
  { x: 55, y: -95, size: 3, duration: 3400 },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const store = useAppStore();

  // Shield pulse
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.25)).current;

  // Concentric ring pulses
  const ring1Anim = useRef(new Animated.Value(0.14)).current;
  const ring2Anim = useRef(new Animated.Value(0.07)).current;
  const ring3Anim = useRef(new Animated.Value(0.03)).current;

  // Floating particles
  const particleAnims = useRef(
    PARTICLES.map(() => new Animated.Value(0))
  ).current;

  // Content entrance
  const entranceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance fade-in
    Animated.timing(entranceAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();

    // Shield breathing pulse
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.07,
          duration: 2400,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2400,
          useNativeDriver: true,
        }),
      ])
    );

    // Glow intensity oscillation
    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 2400,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.2,
          duration: 2400,
          useNativeDriver: true,
        }),
      ])
    );

    // Ring pulse animations at staggered rates
    const ring1 = Animated.loop(
      Animated.sequence([
        Animated.timing(ring1Anim, {
          toValue: 0.24,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(ring1Anim, {
          toValue: 0.1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );

    const ring2 = Animated.loop(
      Animated.sequence([
        Animated.timing(ring2Anim, {
          toValue: 0.14,
          duration: 2800,
          useNativeDriver: true,
        }),
        Animated.timing(ring2Anim, {
          toValue: 0.04,
          duration: 2800,
          useNativeDriver: true,
        }),
      ])
    );

    const ring3 = Animated.loop(
      Animated.sequence([
        Animated.timing(ring3Anim, {
          toValue: 0.08,
          duration: 3400,
          useNativeDriver: true,
        }),
        Animated.timing(ring3Anim, {
          toValue: 0.02,
          duration: 3400,
          useNativeDriver: true,
        }),
      ])
    );

    // Particle floating loops
    const particleLoops = particleAnims.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: PARTICLES[i].duration,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: PARTICLES[i].duration,
            useNativeDriver: true,
          }),
        ])
      )
    );

    pulse.start();
    glow.start();
    ring1.start();
    ring2.start();
    ring3.start();
    particleLoops.forEach((l) => l.start());

    return () => {
      pulse.stop();
      glow.stop();
      ring1.stop();
      ring2.stop();
      ring3.stop();
      particleLoops.forEach((l) => l.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSnapAnalyze = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        store.clearCurrentAnalysis();
        store.setCurrentImage(result.assets[0].uri);
        store.setDemoMode(false);
        router.push('/analyze');
      }
    } catch (err) {
      console.error('Image picker error:', err);
    }
  };

  const handleTryDemos = () => {
    router.navigate('/demos');
  };

  const maxWidth = Math.min(width - 48, 400);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingTop: insets.top + 20,
        paddingBottom: 40,
        gap: 36,
      }}
    >
      {/* Background ambient glow orbs — multiple layered for depth */}
      <View
        style={{
          position: 'absolute',
          top: '10%',
          width: 360,
          height: 360,
          borderRadius: 180,
          backgroundColor: 'rgba(108, 60, 225, 0.1)',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: '28%',
          left: -50,
          width: 220,
          height: 220,
          borderRadius: 110,
          backgroundColor: 'rgba(90, 45, 197, 0.06)',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: '38%',
          right: -60,
          width: 180,
          height: 180,
          borderRadius: 90,
          backgroundColor: 'rgba(139, 92, 246, 0.05)',
        }}
      />

      <Animated.View
        style={{
          opacity: entranceAnim,
          alignItems: 'center',
          gap: 38,
          width: '100%',
          transform: [
            {
              translateY: entranceAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
          ],
        }}
      >
        {/* ─── Headline + Tagline ────────────────────────────────────── */}
        <View style={{ alignItems: 'center', gap: 14, maxWidth }}>
          <Text
            style={{
              fontFamily: Fonts.bold,
              fontSize: 44,
              color: Colors.textPrimary,
              textAlign: 'center',
              lineHeight: 52,
              letterSpacing: -0.8,
            }}
          >
            Is this a scam?
          </Text>
          <Text
            style={{
              fontFamily: Fonts.medium,
              fontSize: 17,
              color: Colors.textSecondary,
              textAlign: 'center',
              lineHeight: 26,
              letterSpacing: 0.15,
            }}
          >
            Check the screenshot before you trust it.
          </Text>
        </View>

        {/* ─── Shield Hero with rings + particles ────────────────────── */}
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            width: 280,
            height: 280,
          }}
        >
          {/* Floating particles */}
          {PARTICLES.map((p, i) => (
            <Animated.View
              key={i}
              style={{
                position: 'absolute',
                left: 140 + p.x,
                top: 140 + p.y,
                width: p.size,
                height: p.size,
                borderRadius: p.size / 2,
                backgroundColor: Colors.primaryLight,
                opacity: particleAnims[i].interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.12, 0.45, 0.12],
                }),
                transform: [
                  {
                    translateY: particleAnims[i].interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -14],
                    }),
                  },
                ],
              }}
            />
          ))}

          {/* Ring 3 — outermost, faintest */}
          <Animated.View
            style={{
              position: 'absolute',
              width: 260,
              height: 260,
              borderRadius: 130,
              borderWidth: 1,
              borderColor: Colors.primary,
              opacity: ring3Anim,
            }}
          />

          {/* Ring 2 — middle */}
          <Animated.View
            style={{
              position: 'absolute',
              width: 210,
              height: 210,
              borderRadius: 105,
              borderWidth: 1.5,
              borderColor: Colors.primary,
              opacity: ring2Anim,
            }}
          />

          {/* Ring 1 — inner, strongest */}
          <Animated.View
            style={{
              position: 'absolute',
              width: 165,
              height: 165,
              borderRadius: 82.5,
              borderWidth: 2,
              borderColor: Colors.primary,
              opacity: ring1Anim,
            }}
          />

          {/* Glow backdrop behind shield */}
          <Animated.View
            style={{
              opacity: glowAnim,
              position: 'absolute',
              width: 200,
              height: 200,
              borderRadius: 100,
              backgroundColor: Colors.primary,
            }}
          />

          {/* Shield icon — pulsing */}
          <Animated.View
            style={{
              transform: [{ scale: pulseAnim }],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name="shield-checkmark"
              size={108}
              color={Colors.primaryLight}
            />
          </Animated.View>
        </View>

        {/* ─── Action Buttons ────────────────────────────────────────── */}
        <View style={{ width: '100%', maxWidth, gap: 14 }}>
          {/* Primary CTA — premium, bold, glowing */}
          <Pressable
            onPress={handleSnapAnalyze}
            style={({ pressed }) => ({
              backgroundColor: pressed ? Colors.primaryDark : Colors.primary,
              paddingVertical: 21,
              borderRadius: 18,
              borderCurve: 'continuous',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              transform: [{ scale: pressed ? 0.97 : 1 }],
              boxShadow: pressed
                ? `0 4px 16px ${Colors.primaryGlow}`
                : `0 8px 36px ${Colors.primaryGlow}, 0 2px 12px rgba(108, 60, 225, 0.25)`,
            })}
          >
            <Ionicons name="camera" size={24} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 19,
                color: '#FFFFFF',
                letterSpacing: 0.3,
              }}
            >
              Snap & Analyze
            </Text>
          </Pressable>

          {/* Secondary CTA — outlined */}
          <Pressable
            onPress={handleTryDemos}
            style={({ pressed }) => ({
              borderWidth: 1.5,
              borderColor: pressed ? Colors.textSecondary : Colors.cardBorder,
              backgroundColor: pressed ? Colors.card : 'transparent',
              paddingVertical: 18,
              borderRadius: 16,
              borderCurve: 'continuous',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            })}
          >
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 17,
                color: Colors.textPrimary,
              }}
            >
              Try Demo Examples
            </Text>
          </Pressable>
        </View>

        {/* ─── Trust indicator ───────────────────────────────────────── */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            opacity: 0.5,
          }}
        >
          <Ionicons name="lock-closed" size={13} color={Colors.textMuted} />
          <Text
            style={{
              fontFamily: Fonts.medium,
              fontSize: 12,
              color: Colors.textMuted,
              letterSpacing: 0.3,
            }}
          >
            Your screenshots are never stored
          </Text>
        </View>
      </Animated.View>
    </ScrollView>
  );
}
