import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  Animated,
  Pressable,
  useWindowDimensions,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useImageAnalysis } from '@fastshot/ai';
import { Colors, getVerdictColor } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';
import { DEMO_EXAMPLES } from '@/constants/demos';
import type { AnalysisResult } from '@/store/types';

const STATUS_MESSAGES = [
  { text: 'Scanning for red flags...', icon: 'flag-outline' as const },
  { text: 'Checking language patterns...', icon: 'text-outline' as const },
  { text: 'Analyzing payment requests...', icon: 'card-outline' as const },
  { text: 'Evaluating urgency signals...', icon: 'time-outline' as const },
  { text: 'Calculating scam score...', icon: 'calculator-outline' as const },
];

const AI_PROMPT = `You are a scam detection expert. Analyze this screenshot of a message, listing, or conversation for potential scam indicators.

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks):
{"scamScore":<number 0-100>,"verdict":"<scam|uncertain|safe>","redFlags":["flag1","flag2"],"explanation":"<2-3 sentence explanation>","suggestedReply":"<safe reply>","nextSteps":["step1","step2","step3"]}

Guidelines:
- scamScore 0-30 = "safe", 31-65 = "uncertain", 66-100 = "scam"
- Look for: urgency, too-good-to-be-true offers, unusual payment methods, poor grammar, suspicious links, pressure tactics, impersonation
- suggestedReply should be polite but protective
- nextSteps should be 2-3 actionable recommendations`;

// Pulsing dot spinner component
function PulsingSpinner({ color }: { color: string }) {
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animateDot = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
          Animated.timing(dot, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
        ])
      );

    animateDot(dot1, 0).start();
    animateDot(dot2, 150).start();
    animateDot(dot3, 300).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
      {[dot1, dot2, dot3].map((dot, i) => (
        <Animated.View
          key={i}
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: color,
            opacity: dot,
            transform: [
              {
                scale: dot.interpolate({
                  inputRange: [0.3, 1],
                  outputRange: [0.8, 1.2],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}

function DemoPreview({
  demoId,
  maxWidth,
}: {
  demoId: string | null;
  maxWidth: number;
}) {
  const demo = DEMO_EXAMPLES.find((d) => d.id === demoId);
  const color = demoId
    ? getVerdictColor(
        demoId === 'demo-scam'
          ? 'scam'
          : demoId === 'demo-uncertain'
            ? 'uncertain'
            : 'safe'
      )
    : Colors.primary;

  return (
    <View
      style={{
        width: maxWidth,
        height: 180,
        borderRadius: 16,
        borderCurve: 'continuous',
        backgroundColor: Colors.card,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        overflow: 'hidden',
      }}
    >
      {/* Color accent bar */}
      <View
        style={{
          height: 4,
          backgroundColor: color,
          opacity: 0.7,
        }}
      />
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          padding: 20,
        }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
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
            size={28}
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
            lineHeight: 18,
          }}
          numberOfLines={2}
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
  const [isRetrying, setIsRetrying] = useState(false);

  // Store demo info locally so retry works even after state clear
  const demoIdRef = useRef(store.demoId);
  const isDemoRef = useRef(store.isDemoMode);
  const imageRef = useRef(store.currentImage);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const messageAnim = useRef(new Animated.Value(1)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const errorFadeAnim = useRef(new Animated.Value(0)).current;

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

  // Continuous spinner rotation
  useEffect(() => {
    const spin = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    );
    spin.start();
    return () => spin.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cycle status messages
  useEffect(() => {
    if (error || analysisDone) return;

    const interval = setInterval(() => {
      Animated.timing(messageAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        setMessageIndex((prev) => {
          const next = prev + 1;
          return next >= STATUS_MESSAGES.length ? prev : next;
        });
        Animated.timing(messageAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }).start();
      });
    }, 2200);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error, analysisDone]);

  // Progress bar animation — slow fill to 85%, then snap to 100% on done
  useEffect(() => {
    if (error) return;
    Animated.timing(progressAnim, {
      toValue: analysisDone ? 1 : 0.85,
      duration: analysisDone ? 300 : 10000,
      useNativeDriver: false,
      easing: analysisDone ? Easing.ease : Easing.out(Easing.cubic),
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisDone, error]);

  // Run analysis
  const runAnalysis = useCallback(async () => {
    let cancelled = false;

    try {
      if (isDemoRef.current && demoIdRef.current) {
        // Demo mode: simulate processing with delay
        await new Promise((resolve) => setTimeout(resolve, 3000));

        if (cancelled) return;

        const demo = DEMO_EXAMPLES.find((d) => d.id === demoIdRef.current);
        if (!demo) {
          setError("Couldn't find this demo example. Tap to go back and try another.");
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
        }, 600);
      } else if (imageRef.current) {
        // Real mode: call AI API
        const response = await analyzeImage({
          imageUrl: imageRef.current,
          prompt: AI_PROMPT,
        });

        if (cancelled) return;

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
          imageUri: imageRef.current,
          scamScore: Number(parsed.scamScore) || 50,
          verdict:
            (parsed.verdict as 'scam' | 'uncertain' | 'safe') || 'uncertain',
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
        }, 600);
      } else {
        setError("No image to analyze. Tap below to go back and pick one.");
      }
    } catch (err) {
      if (cancelled) return;
      console.error('Analysis error:', err);
      setError("Couldn't analyze this one — something went wrong on our end.");
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRetrying]);

  useEffect(() => {
    runAnalysis();
  }, [runAnalysis]);

  // Show error with a fade-in
  useEffect(() => {
    if (error) {
      Animated.timing(errorFadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  const handleGoBack = () => {
    store.clearCurrentAnalysis();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleRetry = () => {
    // Reset everything for a fresh retry
    setError(null);
    setAnalysisDone(false);
    setMessageIndex(0);
    progressAnim.setValue(0);
    errorFadeAnim.setValue(0);

    // Re-store the demo mode info if it was a demo
    if (isDemoRef.current && demoIdRef.current) {
      store.setDemoMode(true, demoIdRef.current);
    }

    // Trigger re-run
    setIsRetrying((prev) => !prev);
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
      {/* Back button — always visible */}
      <Pressable
        onPress={handleGoBack}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={({ pressed }) => ({
          paddingHorizontal: 20,
          paddingVertical: 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          alignSelf: 'flex-start',
          opacity: pressed ? 0.6 : 1,
          minHeight: 44,
        })}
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
          gap: 28,
        }}
      >
        {/* Image preview card */}
        {store.currentImage ? (
          <View
            style={{
              width: maxWidth,
              height: 200,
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
          // ─── Friendly error card ───────────────────────────────────
          <Animated.View
            style={{
              opacity: errorFadeAnim,
              transform: [
                {
                  translateY: errorFadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 0],
                  }),
                },
              ],
              width: maxWidth,
            }}
          >
            <View
              style={{
                backgroundColor: Colors.card,
                borderRadius: 20,
                borderCurve: 'continuous',
                borderWidth: 1,
                borderColor: `${Colors.danger}30`,
                padding: 28,
                alignItems: 'center',
                gap: 16,
              }}
            >
              {/* Error icon */}
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: `${Colors.danger}15`,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons
                  name="cloud-offline-outline"
                  size={32}
                  color={Colors.danger}
                />
              </View>

              <Text
                style={{
                  fontFamily: Fonts.bold,
                  fontSize: 20,
                  color: Colors.textPrimary,
                  textAlign: 'center',
                }}
              >
                Oops!
              </Text>

              <Text
                selectable
                style={{
                  fontFamily: Fonts.regular,
                  fontSize: 15,
                  color: Colors.textSecondary,
                  textAlign: 'center',
                  lineHeight: 22,
                }}
              >
                {error}
              </Text>

              {/* Action buttons */}
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 4 }}>
                <Pressable
                  onPress={handleGoBack}
                  style={({ pressed }) => ({
                    flex: 1,
                    borderWidth: 1.5,
                    borderColor: Colors.cardBorder,
                    paddingVertical: 14,
                    borderRadius: 14,
                    borderCurve: 'continuous',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 48,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                    backgroundColor: pressed ? Colors.cardHighlight : 'transparent',
                  })}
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
                  style={({ pressed }) => ({
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 7,
                    backgroundColor: pressed
                      ? Colors.primaryDark
                      : Colors.primary,
                    paddingVertical: 14,
                    borderRadius: 14,
                    borderCurve: 'continuous',
                    minHeight: 48,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  })}
                >
                  <Ionicons name="refresh" size={18} color="#FFFFFF" />
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      fontSize: 15,
                      color: '#FFFFFF',
                    }}
                  >
                    Try Again
                  </Text>
                </Pressable>
              </View>
            </View>
          </Animated.View>
        ) : (
          // ─── Loading state ─────────────────────────────────────────
          <View style={{ alignItems: 'center', gap: 24, width: maxWidth }}>
            {/* Pulsing dots */}
            <PulsingSpinner color={Colors.primary} />

            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 28,
                color: Colors.textPrimary,
                textAlign: 'center',
              }}
            >
              Analyzing...
            </Text>

            {/* Progress bar */}
            <View
              style={{
                width: '100%',
                height: 6,
                backgroundColor: `${Colors.primary}20`,
                borderRadius: 3,
                overflow: 'hidden',
              }}
            >
              <Animated.View
                style={{
                  height: '100%',
                  width: progressWidth,
                  borderRadius: 3,
                  backgroundColor: Colors.primary,
                  boxShadow: `0 0 12px ${Colors.primaryGlow}`,
                }}
              />
            </View>

            {/* Sequential status messages with checkmarks */}
            <View style={{ gap: 12, alignItems: 'flex-start', width: '100%' }}>
              {STATUS_MESSAGES.map((msg, i) => {
                const isCompleted = i < messageIndex;
                const isCurrent = i === messageIndex;
                const isPending = i > messageIndex;

                return (
                  <Animated.View
                    key={msg.text}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      opacity: isPending
                        ? 0.25
                        : isCurrent
                          ? messageAnim
                          : 1,
                    }}
                  >
                    {/* Status icon */}
                    {isCompleted ? (
                      <View
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 11,
                          backgroundColor: `${Colors.safe}20`,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons
                          name="checkmark"
                          size={14}
                          color={Colors.safe}
                        />
                      </View>
                    ) : isCurrent ? (
                      <View
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 11,
                          backgroundColor: `${Colors.primary}20`,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons
                          name={msg.icon}
                          size={13}
                          color={Colors.primary}
                        />
                      </View>
                    ) : (
                      <View
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 11,
                          backgroundColor: Colors.card,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons
                          name="ellipse-outline"
                          size={10}
                          color={Colors.textMuted}
                        />
                      </View>
                    )}

                    {/* Message text */}
                    <Text
                      style={{
                        fontFamily: isCurrent
                          ? Fonts.semiBold
                          : isCompleted
                            ? Fonts.medium
                            : Fonts.regular,
                        fontSize: 15,
                        color: isPending
                          ? Colors.textMuted
                          : isCurrent
                            ? Colors.textPrimary
                            : Colors.safe,
                      }}
                    >
                      {msg.text}
                    </Text>
                  </Animated.View>
                );
              })}
            </View>
          </View>
        )}
      </View>
    </Animated.View>
  );
}
