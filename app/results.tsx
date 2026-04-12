import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Animated,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, getVerdictColor, getVerdictGlow } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';
import { ScamGauge } from '@/components/scam-gauge';

const NEXT_STEP_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  'Ask for Proof': 'search',
  'Block Seller': 'ban',
  'Report to Platform': 'flag',
  'Check Seller Profile': 'person-circle',
  'Meet in Public Place': 'location',
  'Proceed with Caution': 'alert-circle',
  'Use Platform Payment': 'card',
  'Save Receipt': 'document-text',
  'Try with a clearer screenshot': 'camera',
  'Ask for more context': 'chatbubble',
};

function getStepIcon(step: string): keyof typeof Ionicons.glyphMap {
  for (const [key, icon] of Object.entries(NEXT_STEP_ICONS)) {
    if (step.toLowerCase().includes(key.toLowerCase())) return icon;
  }
  // Fallback based on keywords
  if (step.toLowerCase().includes('block')) return 'ban';
  if (step.toLowerCase().includes('report')) return 'flag';
  if (step.toLowerCase().includes('proof') || step.toLowerCase().includes('ask'))
    return 'search';
  if (step.toLowerCase().includes('safe') || step.toLowerCase().includes('caution'))
    return 'alert-circle';
  return 'arrow-forward';
}

export default function ResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const store = useAppStore();
  const analysis = store.currentAnalysis;

  const [copied, setCopied] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = async () => {
    if (!analysis?.suggestedReply) return;
    try {
      await Clipboard.setStringAsync(analysis.suggestedReply);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      Alert.alert('Error', 'Failed to copy to clipboard.');
    }
  };

  const handleAnalyzeAnother = () => {
    store.clearCurrentAnalysis();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (!analysis) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: insets.top,
          gap: 16,
        }}
      >
        <Ionicons name="alert-circle" size={48} color={Colors.textMuted} />
        <Text
          style={{
            fontFamily: Fonts.medium,
            fontSize: 16,
            color: Colors.textSecondary,
          }}
        >
          No analysis results found.
        </Text>
        <Pressable
          onPress={handleAnalyzeAnother}
          style={{
            backgroundColor: Colors.primary,
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 12,
            borderCurve: 'continuous',
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              fontSize: 15,
              color: '#FFFFFF',
            }}
          >
            Go Home
          </Text>
        </Pressable>
      </View>
    );
  }

  const verdictColor = getVerdictColor(analysis.verdict);
  const verdictGlow = getVerdictGlow(analysis.verdict);
  const maxWidth = Math.min(width - 48, 480);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 32,
        paddingHorizontal: 20,
        gap: 24,
        alignItems: 'center',
      }}
    >
      <Animated.View
        style={{
          width: '100%',
          maxWidth,
          alignItems: 'center',
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
          gap: 24,
        }}
      >
        {/* Gauge with glow background */}
        <View style={{ alignItems: 'center', paddingTop: 8 }}>
          <View
            style={{
              position: 'absolute',
              top: 20,
              width: 200,
              height: 200,
              borderRadius: 100,
              backgroundColor: verdictGlow,
              opacity: 0.2,
            }}
          />
          <ScamGauge
            score={analysis.scamScore}
            verdict={analysis.verdict}
            animated
          />
        </View>

        {/* Red Flags */}
        {analysis.redFlags.length > 0 && (
          <View
            style={{
              width: '100%',
              backgroundColor: Colors.card,
              borderRadius: 16,
              borderCurve: 'continuous',
              padding: 18,
              gap: 12,
              borderWidth: 1,
              borderColor: Colors.cardBorder,
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 17,
                color: Colors.textPrimary,
              }}
            >
              Top Red Flags
            </Text>
            <View style={{ gap: 10 }}>
              {analysis.redFlags.map((flag, i) => (
                <View
                  key={i}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <Ionicons name="warning" size={16} color={Colors.amber} />
                  <Text
                    selectable
                    style={{
                      fontFamily: Fonts.medium,
                      fontSize: 14,
                      color: Colors.textPrimary,
                      flex: 1,
                    }}
                  >
                    {flag}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Explanation */}
        <View
          style={{
            width: '100%',
            backgroundColor: Colors.card,
            borderRadius: 16,
            borderCurve: 'continuous',
            padding: 18,
            gap: 10,
            borderWidth: 1,
            borderColor: Colors.cardBorder,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.bold,
              fontSize: 17,
              color: Colors.textPrimary,
            }}
          >
            {analysis.verdict === 'safe'
              ? 'Why it looks safe'
              : 'Why it looks suspicious'}
          </Text>
          <Text
            selectable
            style={{
              fontFamily: Fonts.regular,
              fontSize: 14,
              color: Colors.textSecondary,
              lineHeight: 22,
            }}
          >
            {analysis.explanation}
          </Text>
        </View>

        {/* Suggested Reply */}
        {analysis.suggestedReply && (
          <View
            style={{
              width: '100%',
              backgroundColor: Colors.card,
              borderRadius: 16,
              borderCurve: 'continuous',
              padding: 18,
              gap: 12,
              borderWidth: 1,
              borderColor: Colors.cardBorder,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={{
                  fontFamily: Fonts.bold,
                  fontSize: 17,
                  color: Colors.textPrimary,
                }}
              >
                Suggested Safe Reply
              </Text>
              <Pressable
                onPress={handleCopy}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: 8,
                  minHeight: 44,
                  borderCurve: 'continuous',
                  backgroundColor: pressed
                    ? Colors.cardHighlight
                    : 'transparent',
                })}
              >
                <Ionicons
                  name={copied ? 'checkmark' : 'copy-outline'}
                  size={15}
                  color={copied ? Colors.safe : Colors.textSecondary}
                />
                <Text
                  style={{
                    fontFamily: Fonts.medium,
                    fontSize: 13,
                    color: copied ? Colors.safe : Colors.textSecondary,
                  }}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </Text>
              </Pressable>
            </View>
            <View
              style={{
                backgroundColor: Colors.backgroundLight,
                borderRadius: 12,
                borderCurve: 'continuous',
                padding: 14,
                borderWidth: 1,
                borderColor: Colors.cardBorder,
              }}
            >
              <Text
                selectable
                style={{
                  fontFamily: Fonts.regular,
                  fontSize: 14,
                  color: Colors.textPrimary,
                  lineHeight: 22,
                }}
              >
                {analysis.suggestedReply}
              </Text>
            </View>
          </View>
        )}

        {/* Next Steps */}
        {analysis.nextSteps.length > 0 && (
          <View
            style={{
              width: '100%',
              gap: 12,
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 17,
                color: Colors.textPrimary,
              }}
            >
              Next Steps
            </Text>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              {analysis.nextSteps.map((step, i) => {
                const icon = getStepIcon(step);
                return (
                  <View
                    key={i}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 7,
                      backgroundColor: Colors.card,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 24,
                      minHeight: 44,
                      borderCurve: 'continuous',
                      borderWidth: 1,
                      borderColor: Colors.cardBorder,
                    }}
                  >
                    <Ionicons name={icon} size={16} color={verdictColor} />
                    <Text
                      style={{
                        fontFamily: Fonts.medium,
                        fontSize: 13,
                        color: Colors.textPrimary,
                      }}
                    >
                      {step}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Analyze Another button */}
        <Pressable
          onPress={handleAnalyzeAnother}
          style={({ pressed }) => ({
            width: '100%',
            backgroundColor: pressed ? Colors.primaryDark : Colors.primary,
            paddingVertical: 18,
            borderRadius: 16,
            borderCurve: 'continuous',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.9 : 1,
            marginTop: 8,
            boxShadow: `0 4px 24px ${Colors.primaryGlow}`,
          })}
        >
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              fontSize: 17,
              color: '#FFFFFF',
            }}
          >
            Analyze Another
          </Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}
