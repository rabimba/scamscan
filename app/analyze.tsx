import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Animated,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useImageAnalysis } from '@fastshot/ai';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';
import { DEMO_EXAMPLES } from '@/constants/demos';
import type { AnalysisResult } from '@/store/types';

const STATUS_MESSAGES = [
  'Scanning for red flags...',
  'Checking language patterns...',
  'Analyzing payment requests...',
  'Evaluating urgency signals...',
  'Calculating scam score...',
];

const AI_PROMPT = `You are a scam detection expert. Analyze this screenshot of a message, listing, or conversation for potential scam indicators.

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks):
{"scamScore":<number 0-100>,"verdict":"<scam|uncertain|safe>","redFlags":["flag1","flag2"],"explanation":"<2-3 sentence explanation>","suggestedReply":"<safe reply>","nextSteps":["step1","step2","step3"]}

Guidelines:
- scamScore 0-30 = "safe", 31-65 = "uncertain", 66-100 = "scam"
- Look for: urgency, too-good-to-be-true offers, unusual payment methods, poor grammar, suspicious links, pressure tactics, impersonation
- suggestedReply should be polite but protective
- nextSteps should be 2-3 actionable recommendations`;

function DemoPreview({ demoId, maxWidth }: { demoId: string | null; maxWidth: number }) {
  const demo = DEMO_EXAMPLES.find((d) => d.id === demoId);
  const color =
    demoId === 'demo-scam'
      ? Colors.danger
      : demoId === 'demo-uncertain'
        ? Colors.amber
        : Colors.safe;

  return (
    <View
      style={{
        width: maxWidth,
        height: 200,
        borderRadius: 16,
        borderCurve: 'continuous',
        backgroundColor: Colors.card,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        overflow: 'hidden',
      }}
    >
      {/* Decorative header bar */}
      <View
        style={{
          height: 4,
          backgroundColor: color,
          opacity: 0.6,
        }}
      />
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: 20,
        }}
      >
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: `${color}20`,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons
            name={
              demoId === 'demo-scam'
                ? 'alert-circle'
                : demoId === 'demo-uncertain'
                  ? 'help-circle'
                  : 'checkmark-circle'
            }
            size={32}
            color={color}
          />
        </View>
        <Text
          style={{
            fontFamily: Fonts.semiBold,
            fontSize: 16,
            color: Colors.textPrimary,
          }}
        >
          {demo?.label ?? 'Demo Screenshot'}
        </Text>
        <Text
          style={{
            fontFamily: Fonts.regular,
            fontSize: 13,
            color: Colors.textSecondary,
            textAlign: 'center',
          }}
        >
          {demo?.description ?? ''}
        </Text>
      </View>
    </View>
  );
}

export default function AnalyzeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const store = useAppStore();

  const [messageIndex, setMessageIndex] = useState(0);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const messageAnim = useRef(new Animated.Value(1)).current;

  const { analyzeImage, data: aiData } = useImageAnalysis();

  // Fade in on mount
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cycle status messages
  useEffect(() => {
    const interval = setInterval(() => {
      Animated.timing(messageAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        setMessageIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
        Animated.timing(messageAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      });
    }, 2000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Progress bar animation
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: analysisDone ? 1 : 0.85,
      duration: analysisDone ? 300 : 8000,
      useNativeDriver: false,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisDone]);

  // Run analysis
  useEffect(() => {
    let cancelled = false;

    const runAnalysis = async () => {
      try {
        if (store.isDemoMode && store.demoId) {
          // Demo mode: simulate delay and use pre-seeded results
          await new Promise((resolve) => setTimeout(resolve, 3000));

          if (cancelled) return;

          const demo = DEMO_EXAMPLES.find((d) => d.id === store.demoId);
          if (!demo) {
            setError('Demo example not found.');
            return;
          }

          const result: AnalysisResult = {
            id: `analysis-${Date.now()}`,
            imageUri: '',
            analyzedAt: Date.now(),
            ...demo.preseededResult,
          };

          store.setCurrentAnalysis(result);
          store.addToHistory(result);
          setAnalysisDone(true);

          setTimeout(() => {
            if (!cancelled) router.replace('/results');
          }, 500);
        } else if (store.currentImage) {
          // Real mode: call AI API
          const response = await analyzeImage({
            imageUrl: store.currentImage,
            prompt: AI_PROMPT,
          });

          if (cancelled) return;

          // Use direct return value or hook data as fallback
          const rawResponse = response ?? aiData;

          let parsed: Record<string, unknown>;
          try {
            const responseStr =
              typeof rawResponse === 'string'
                ? rawResponse
                : String(rawResponse ?? '');
            const jsonMatch = responseStr.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              parsed = JSON.parse(jsonMatch[0]);
            } else {
              throw new Error('No JSON found in response');
            }
          } catch {
            // Fallback: create a basic result
            parsed = {
              scamScore: 50,
              verdict: 'uncertain',
              redFlags: ['Unable to fully analyze the image'],
              explanation:
                'The analysis was partially completed. The image may not contain enough context for a definitive assessment. Please try with a clearer screenshot.',
              suggestedReply:
                'I need more information before proceeding. Can you provide more details?',
              nextSteps: [
                'Try with a clearer screenshot',
                'Ask for more context',
                'Proceed with caution',
              ],
            };
          }

          const result: AnalysisResult = {
            id: `analysis-${Date.now()}`,
            imageUri: store.currentImage,
            scamScore: Number(parsed.scamScore) || 50,
            verdict: (parsed.verdict as 'scam' | 'uncertain' | 'safe') || 'uncertain',
            redFlags: Array.isArray(parsed.redFlags)
              ? (parsed.redFlags as string[])
              : [],
            explanation: String(parsed.explanation || ''),
            suggestedReply: String(parsed.suggestedReply || ''),
            nextSteps: Array.isArray(parsed.nextSteps)
              ? (parsed.nextSteps as string[])
              : [],
            analyzedAt: Date.now(),
          };

          store.setCurrentAnalysis(result);
          store.addToHistory(result);
          setAnalysisDone(true);

          setTimeout(() => {
            if (!cancelled) router.replace('/results');
          }, 500);
        } else {
          setError('No image selected for analysis.');
        }
      } catch (err) {
        if (cancelled) return;
        console.error('Analysis error:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Analysis failed. Please try again.'
        );
      }
    };

    runAnalysis();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoBack = () => {
    store.clearCurrentAnalysis();
    router.back();
  };

  const handleRetry = () => {
    setError(null);
    setAnalysisDone(false);
    progressAnim.setValue(0);
    // Re-trigger by navigating
    router.replace('/analyze');
  };

  const maxWidth = Math.min(width - 48, 400);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={{
        flex: 1,
        backgroundColor: Colors.background,
        opacity: fadeAnim,
        paddingTop: insets.top,
      }}
    >
      {/* Back button */}
      <Pressable
        onPress={handleGoBack}
        style={{
          paddingHorizontal: 20,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Ionicons name="chevron-back" size={24} color={Colors.textSecondary} />
        <Text
          style={{
            fontFamily: Fonts.medium,
            fontSize: 16,
            color: Colors.textSecondary,
          }}
        >
          Back
        </Text>
      </Pressable>

      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 24,
          gap: 32,
        }}
      >
        {/* Image preview card */}
        {store.currentImage ? (
          <View
            style={{
              width: maxWidth,
              height: 220,
              borderRadius: 16,
              borderCurve: 'continuous',
              overflow: 'hidden',
              backgroundColor: Colors.card,
              borderWidth: 1,
              borderColor: Colors.cardBorder,
            }}
          >
            <Image
              source={{ uri: store.currentImage }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
            />
          </View>
        ) : store.isDemoMode ? (
          <DemoPreview demoId={store.demoId} maxWidth={maxWidth} />
        ) : null}

        {error ? (
          // Error state
          <View style={{ alignItems: 'center', gap: 16, maxWidth }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: Colors.dangerGlow,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons
                name="alert-circle"
                size={36}
                color={Colors.danger}
              />
            </View>
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 22,
                color: Colors.textPrimary,
                textAlign: 'center',
              }}
            >
              Analysis Failed
            </Text>
            <Text
              selectable
              style={{
                fontFamily: Fonts.regular,
                fontSize: 14,
                color: Colors.textSecondary,
                textAlign: 'center',
                lineHeight: 20,
              }}
            >
              {error}
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Pressable
                onPress={handleGoBack}
                style={{
                  borderWidth: 1.5,
                  borderColor: Colors.cardBorder,
                  paddingHorizontal: 20,
                  paddingVertical: 12,
                  borderRadius: 12,
                  borderCurve: 'continuous',
                }}
              >
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    fontSize: 15,
                    color: Colors.textPrimary,
                  }}
                >
                  Go Back
                </Text>
              </Pressable>
              <Pressable
                onPress={handleRetry}
                style={{
                  backgroundColor: Colors.primary,
                  paddingHorizontal: 20,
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
                  Retry
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          // Loading state
          <View style={{ alignItems: 'center', gap: 24, maxWidth }}>
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 32,
                color: Colors.textPrimary,
              }}
            >
              Analyzing...
            </Text>

            {/* Progress bar */}
            <View
              style={{
                width: '100%',
                height: 8,
                backgroundColor: Colors.card,
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <Animated.View
                style={{
                  height: '100%',
                  width: progressWidth,
                  backgroundColor: Colors.primary,
                  borderRadius: 4,
                }}
              />
            </View>

            {/* Status messages */}
            <View style={{ gap: 10, alignItems: 'flex-start', width: '100%' }}>
              {STATUS_MESSAGES.map((msg, i) => (
                <Animated.View
                  key={msg}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    opacity:
                      i <= messageIndex
                        ? i === messageIndex
                          ? messageAnim
                          : 1
                        : 0.3,
                  }}
                >
                  {i < messageIndex ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={Colors.safe}
                    />
                  ) : i === messageIndex ? (
                    <Ionicons
                      name="ellipse"
                      size={18}
                      color={Colors.primary}
                    />
                  ) : (
                    <Ionicons
                      name="ellipse-outline"
                      size={18}
                      color={Colors.textMuted}
                    />
                  )}
                  <Text
                    style={{
                      fontFamily:
                        i === messageIndex ? Fonts.semiBold : Fonts.regular,
                      fontSize: 15,
                      color:
                        i <= messageIndex
                          ? Colors.textPrimary
                          : Colors.textMuted,
                    }}
                  >
                    {msg}
                  </Text>
                </Animated.View>
              ))}
            </View>
          </View>
        )}
      </View>
    </Animated.View>
  );
}
