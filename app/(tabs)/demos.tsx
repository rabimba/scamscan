import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { DEMO_EXAMPLES } from '@/constants/demos';
import { useAppStore } from '@/store/useAppStore';
import type { DemoExample } from '@/store/types';

// Renders a small thumbnail preview for each demo type
function DemoThumbnail({ demo }: { demo: DemoExample }) {
  const isScam = demo.id === 'demo-scam';
  const isUncertain = demo.id === 'demo-uncertain';

  if (isScam) {
    return (
      <View
        style={{
          width: 90,
          height: 110,
          backgroundColor: '#1E1028',
          borderRadius: 10,
          borderCurve: 'continuous',
          padding: 8,
          justifyContent: 'center',
          gap: 4,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            backgroundColor: Colors.danger,
            borderRadius: 6,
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
            You won!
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
      </View>
    );
  }

  if (isUncertain) {
    return (
      <View
        style={{
          width: 90,
          height: 110,
          backgroundColor: '#1A1A28',
          borderRadius: 10,
          borderCurve: 'continuous',
          padding: 8,
          justifyContent: 'space-between',
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            backgroundColor: '#252538',
            borderRadius: 6,
            height: 50,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="laptop-outline" size={24} color={Colors.textMuted} />
        </View>
        <Text
          style={{
            fontFamily: Fonts.medium,
            fontSize: 6.5,
            color: Colors.textSecondary,
          }}
        >
          Barely used laptop, cheap price...
        </Text>
      </View>
    );
  }

  // Likely Safe
  return (
    <View
      style={{
        width: 90,
        height: 110,
        backgroundColor: '#141E1A',
        borderRadius: 10,
        borderCurve: 'continuous',
        padding: 8,
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <View
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: Colors.safe,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="checkmark" size={10} color="#FFF" />
        </View>
        <Text
          style={{
            fontFamily: Fonts.semiBold,
            fontSize: 6.5,
            color: Colors.safe,
          }}
        >
          Verified Seller
        </Text>
      </View>
      <View
        style={{
          backgroundColor: '#1A2E24',
          borderRadius: 6,
          height: 40,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name="storefront-outline" size={20} color={Colors.safe} />
      </View>
      <Text
        style={{
          fontFamily: Fonts.regular,
          fontSize: 6,
          color: Colors.textSecondary,
        }}
      >
        Standard payment
      </Text>
    </View>
  );
}

export default function DemosScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const store = useAppStore();

  const handleAnalyzeDemo = (demo: DemoExample) => {
    store.clearCurrentAnalysis();
    store.setDemoMode(true, demo.id);
    store.setCurrentImage(null);
    router.push('/analyze');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: insets.top + 20,
        paddingBottom: 40,
        gap: 20,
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
          See how ScamSnap analyzes different types of messages.
        </Text>
      </View>

      {/* Demo Cards */}
      {DEMO_EXAMPLES.map((demo) => {
        return (
          <View
            key={demo.id}
            style={{
              backgroundColor: Colors.card,
              borderRadius: 18,
              borderCurve: 'continuous',
              borderWidth: 1,
              borderColor: Colors.cardBorder,
              padding: 16,
              flexDirection: 'row',
              gap: 14,
              alignItems: 'center',
            }}
          >
            {/* Thumbnail */}
            <DemoThumbnail demo={demo} />

            {/* Content */}
            <View style={{ flex: 1, gap: 8 }}>
              <View style={{ gap: 4 }}>
                <Text
                  style={{
                    fontFamily: Fonts.bold,
                    fontSize: 17,
                    color: Colors.textPrimary,
                  }}
                >
                  {demo.label}
                </Text>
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
              </View>

              <Pressable
                onPress={() => handleAnalyzeDemo(demo)}
                style={({ pressed }) => ({
                  alignSelf: 'flex-start',
                  backgroundColor: pressed
                    ? Colors.primaryDark
                    : Colors.primary,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 10,
                  minHeight: 44,
                  justifyContent: 'center',
                  borderCurve: 'continuous',
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    fontSize: 13,
                    color: '#FFFFFF',
                  }}
                >
                  Analyze This
                </Text>
              </Pressable>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}
