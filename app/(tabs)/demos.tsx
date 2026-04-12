import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, ScrollView, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, getVerdictColor } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { DEMO_EXAMPLES } from '@/constants/demos';
import { useAppStore } from '@/store/useAppStore';
import type { DemoExample } from '@/store/types';

const VERDICT_LABELS: Record<string, string> = {
  scam: 'LIKELY SCAM',
  uncertain: 'UNCERTAIN',
  safe: 'LOOKS SAFE',
};

const VERDICT_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  scam: 'alert-circle',
  uncertain: 'help-circle',
  safe: 'checkmark-circle',
};

// Renders a rich thumbnail preview for each demo type
function DemoThumbnail({ demo }: { demo: DemoExample }) {
  const color = getVerdictColor(demo.preseededResult.verdict);
  const isScam = demo.id === 'demo-scam';
  const isUncertain = demo.id === 'demo-uncertain';

  if (isScam) {
    return (
      <View
        style={{
          width: 86,
          height: 108,
          backgroundColor: '#1E1028',
          borderRadius: 12,
          borderCurve: 'continuous',
          padding: 8,
          justifyContent: 'center',
          gap: 5,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: `${color}30`,
        }}
      >
        <View
          style={{
            backgroundColor: color,
            borderRadius: 6,
            borderCurve: 'continuous',
            paddingHorizontal: 4,
            paddingVertical: 3,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.bold,
              fontSize: 7,
              color: '#FFF',
              textAlign: 'center',
            }}
          >
            You won $5,000!
          </Text>
        </View>
        <Text
          style={{
            fontFamily: Fonts.regular,
            fontSize: 6,
            color: Colors.textSecondary,
            textAlign: 'center',
          }}
        >
          Click link to claim
        </Text>
        <View
          style={{
            backgroundColor: '#2A1A3A',
            borderRadius: 4,
            borderCurve: 'continuous',
            paddingVertical: 2,
            marginTop: 2,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.medium,
              fontSize: 5.5,
              color: Colors.primary,
              textAlign: 'center',
            }}
          >
            bit.ly/w1n-n0w
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 }}>
          <Ionicons name="time-outline" size={8} color={color} />
          <Text style={{ fontFamily: Fonts.medium, fontSize: 5, color }}>
            Expires in 2min!
          </Text>
        </View>
      </View>
    );
  }

  if (isUncertain) {
    return (
      <View
        style={{
          width: 86,
          height: 108,
          backgroundColor: '#1A1A28',
          borderRadius: 12,
          borderCurve: 'continuous',
          padding: 8,
          justifyContent: 'space-between',
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: `${color}30`,
        }}
      >
        <View
          style={{
            backgroundColor: '#252538',
            borderRadius: 6,
            borderCurve: 'continuous',
            height: 46,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="laptop-outline" size={22} color={Colors.textMuted} />
        </View>
        <View style={{ gap: 3 }}>
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              fontSize: 6.5,
              color: Colors.textSecondary,
            }}
          >
            MacBook Pro $200
          </Text>
          <Text
            style={{
              fontFamily: Fonts.regular,
              fontSize: 5.5,
              color: Colors.textMuted,
            }}
          >
            Barely used, no pics...
          </Text>
        </View>
      </View>
    );
  }

  // Likely Safe
  return (
    <View
      style={{
        width: 86,
        height: 108,
        backgroundColor: '#141E1A',
        borderRadius: 12,
        borderCurve: 'continuous',
        padding: 8,
        justifyContent: 'space-between',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: `${color}30`,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 3,
        }}
      >
        <View
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor: color,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="checkmark" size={9} color="#FFF" />
        </View>
        <Text
          style={{
            fontFamily: Fonts.semiBold,
            fontSize: 6,
            color,
          }}
        >
          Verified
        </Text>
      </View>
      <View
        style={{
          backgroundColor: '#1A2E24',
          borderRadius: 6,
          borderCurve: 'continuous',
          height: 38,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name="storefront-outline" size={18} color={color} />
      </View>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontFamily: Fonts.medium,
            fontSize: 6,
            color: Colors.textSecondary,
          }}
        >
          Standard payment
        </Text>
        <View style={{ flexDirection: 'row', gap: 2 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Ionicons key={i} name="star" size={6} color={color} />
          ))}
        </View>
      </View>
    </View>
  );
}

// Individual demo card component with entrance animation
function DemoCard({
  demo,
  index,
  onAnalyze,
}: {
  demo: DemoExample;
  index: number;
  onAnalyze: (demo: DemoExample) => void;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    const delay = index * 120;
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verdict = demo.preseededResult.verdict;
  const color = getVerdictColor(verdict);
  const score = demo.preseededResult.scamScore;

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <View
        style={{
          backgroundColor: Colors.card,
          borderRadius: 18,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: Colors.cardBorder,
          overflow: 'hidden',
        }}
      >
        {/* Color accent top bar */}
        <View
          style={{
            height: 3,
            backgroundColor: color,
            opacity: 0.7,
          }}
        />

        <View
          style={{
            padding: 16,
            flexDirection: 'row',
            gap: 14,
          }}
        >
          {/* Thumbnail */}
          <DemoThumbnail demo={demo} />

          {/* Content */}
          <View style={{ flex: 1, gap: 10 }}>
            {/* Label badge + score */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  backgroundColor: `${color}18`,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 8,
                  borderCurve: 'continuous',
                  borderWidth: 1,
                  borderColor: `${color}30`,
                }}
              >
                <Ionicons name={VERDICT_ICONS[verdict]} size={14} color={color} />
                <Text
                  style={{
                    fontFamily: Fonts.bold,
                    fontSize: 11,
                    color,
                    letterSpacing: 0.5,
                  }}
                >
                  {VERDICT_LABELS[verdict]}
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: Fonts.bold,
                  fontSize: 13,
                  color,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {score}/100
              </Text>
            </View>

            {/* Title */}
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 17,
                color: Colors.textPrimary,
              }}
            >
              {demo.label}
            </Text>

            {/* Description */}
            <Text
              style={{
                fontFamily: Fonts.regular,
                fontSize: 13,
                color: Colors.textSecondary,
                lineHeight: 19,
              }}
            >
              {demo.description}
            </Text>

            {/* Analyze button */}
            <Pressable
              onPress={() => onAnalyze(demo)}
              style={({ pressed }) => ({
                alignSelf: 'stretch',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                backgroundColor: pressed ? Colors.primaryDark : Colors.primary,
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderRadius: 12,
                minHeight: 46,
                borderCurve: 'continuous',
                transform: [{ scale: pressed ? 0.97 : 1 }],
                boxShadow: pressed
                  ? `0 2px 8px ${Colors.primaryGlow}`
                  : `0 4px 16px ${Colors.primaryGlow}`,
              })}
            >
              <Ionicons name="scan" size={16} color="#FFFFFF" />
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  fontSize: 14,
                  color: '#FFFFFF',
                }}
              >
                Analyze This
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

export default function DemosScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const store = useAppStore();

  const handleAnalyzeDemo = (demo: DemoExample) => {
    // Reset all state cleanly before starting
    store.clearCurrentAnalysis();
    store.setDemoMode(true, demo.id);
    store.setCurrentImage(null);
    // Navigate immediately — zero friction
    router.push('/analyze');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: insets.top + 20,
        paddingBottom: insets.bottom + 40,
        gap: 18,
      }}
    >
      {/* Header */}
      <View style={{ gap: 6, marginBottom: 4 }}>
        <Text
          style={{
            fontFamily: Fonts.bold,
            fontSize: 32,
            color: Colors.textPrimary,
          }}
        >
          Try a Demo
        </Text>
        <Text
          style={{
            fontFamily: Fonts.regular,
            fontSize: 15,
            color: Colors.textSecondary,
            lineHeight: 22,
          }}
        >
          Tap any card to see how ScamSnap detects scams instantly.
        </Text>
      </View>

      {/* Demo Cards */}
      {DEMO_EXAMPLES.map((demo, index) => (
        <DemoCard
          key={demo.id}
          demo={demo}
          index={index}
          onAnalyze={handleAnalyzeDemo}
        />
      ))}
    </ScrollView>
  );
}
