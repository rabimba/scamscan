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

// ─── Flag metadata mapping ──────────────────────────────────────────────────
// Maps common red-flag phrases to a category chip label, icon, and one-line
// explanation so each flag renders as its own rich card.

const FLAG_RULES: {
  pattern: RegExp;
  icon: keyof typeof Ionicons.glyphMap;
  category: string;
  explanation: string;
}[] = [
  {
    pattern: /urgency|pressure|rush|hurry|fast|immediate|limited.time|act now/i,
    icon: 'time-outline',
    category: 'Urgency',
    explanation: 'Creates artificial time pressure to rush your decision',
  },
  {
    pattern: /payment|zelle|cashapp|venmo|wire|bitcoin|crypto|gift.card|money/i,
    icon: 'card-outline',
    category: 'Payment',
    explanation: 'Requests non-standard or irreversible payment methods',
  },
  {
    pattern: /profile|image|photo|avatar|generic|identity/i,
    icon: 'person-outline',
    category: 'Identity',
    explanation: 'Sender identity appears unverified or fabricated',
  },
  {
    pattern: /too.good|unrealistic|amazing|incredible|unbelievable/i,
    icon: 'gift-outline',
    category: 'Too Good',
    explanation: 'Offer seems unrealistically good to be legitimate',
  },
  {
    pattern: /link|url|bit\.ly|click|website|redirect/i,
    icon: 'link-outline',
    category: 'Suspicious Link',
    explanation: 'Contains links to unknown or suspicious destinations',
  },
  {
    pattern: /detail|information|vague|lack|missing/i,
    icon: 'document-text-outline',
    category: 'Vague Details',
    explanation: 'Missing important details or specifics about the offer',
  },
  {
    pattern: /price|cheap|low.cost|discount|free|bargain/i,
    icon: 'pricetag-outline',
    category: 'Pricing',
    explanation: 'Price seems suspiciously low for the item or service',
  },
  {
    pattern: /review|verification|verify|rating|trust|proof|no proof/i,
    icon: 'shield-outline',
    category: 'No Proof',
    explanation: 'Lacks verification, reviews, or trust indicators',
  },
  {
    pattern: /grammar|spelling|language|typo|broken/i,
    icon: 'text-outline',
    category: 'Language',
    explanation: 'Contains grammar or spelling errors common in scams',
  },
  {
    pattern: /impersonat|pretend|fake|fraud|phishing/i,
    icon: 'people-outline',
    category: 'Impersonation',
    explanation: 'May be impersonating a known person or organization',
  },
];

function getFlagMeta(flag: string) {
  for (const rule of FLAG_RULES) {
    if (rule.pattern.test(flag)) {
      return {
        icon: rule.icon,
        category: rule.category,
        explanation: rule.explanation,
      };
    }
  }
  return {
    icon: 'alert-circle-outline' as keyof typeof Ionicons.glyphMap,
    category: 'Red Flag',
    explanation: 'This element raised concerns during analysis',
  };
}

function extractCategories(flags: string[]): string[] {
  const seen = new Set<string>();
  const categories: string[] = [];
  for (const flag of flags) {
    const { category } = getFlagMeta(flag);
    if (!seen.has(category)) {
      seen.add(category);
      categories.push(category);
    }
  }
  return categories;
}

// ─── Next-step emoji mapping ────────────────────────────────────────────────

function getStepEmoji(step: string): string {
  const l = step.toLowerCase();
  if (l.includes('proof') || l.includes('ask')) return '\u{1F50D}';
  if (l.includes('block')) return '\u{1F6AB}';
  if (l.includes('report')) return '\u{1F6A8}';
  if (l.includes('profile') || l.includes('check')) return '\u{1F464}';
  if (l.includes('caution') || l.includes('proceed')) return '\u{26A1}';
  if (l.includes('payment') || l.includes('platform')) return '\u{1F4B3}';
  if (l.includes('receipt') || l.includes('save')) return '\u{1F4DD}';
  if (l.includes('meet') || l.includes('public')) return '\u{1F4CD}';
  return '\u{27A1}';
}

// ─── Section header ─────────────────────────────────────────────────────────

function SectionHeader({
  icon,
  title,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
      <Ionicons name={icon} size={20} color={Colors.textPrimary} />
      <Text
        style={{
          fontFamily: Fonts.bold,
          fontSize: 18,
          color: Colors.textPrimary,
        }}
      >
        {title}
      </Text>
    </View>
  );
}

// ─── Animated section wrapper ───────────────────────────────────────────────

function StaggerSection({
  anim,
  children,
  style,
}: {
  anim: Animated.Value;
  children: React.ReactNode;
  style?: object;
}) {
  return (
    <Animated.View
      style={[
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [28, 0],
              }),
            },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

// ─── Main screen ────────────────────────────────────────────────────────────

const SECTION_COUNT = 6;

export default function ResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const store = useAppStore();
  const analysis = store.currentAnalysis;

  const [copied, setCopied] = useState(false);

  // Staggered cascade — one Animated.Value per section
  const sectionAnims = useRef(
    Array.from({ length: SECTION_COUNT }, () => new Animated.Value(0))
  ).current;

  useEffect(() => {
    Animated.stagger(
      110,
      sectionAnims.map((a) =>
        Animated.timing(a, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        })
      )
    ).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleCopy = async () => {
    if (!analysis?.suggestedReply) return;
    try {
      await Clipboard.setStringAsync(analysis.suggestedReply);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      Alert.alert('Error', 'Failed to copy to clipboard.');
    }
  };

  const handleAnalyzeAnother = () => {
    store.clearCurrentAnalysis();
    // Always navigate to home — never rely on canGoBack since we used replace()
    // from the analyze screen, so the back stack may be unreliable
    router.replace('/');
  };

  // ── Empty state ─────────────────────────────────────────────────────────

  if (!analysis) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: insets.top,
          paddingHorizontal: 24,
          gap: 20,
        }}
      >
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: Colors.card,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: Colors.cardBorder,
          }}
        >
          <Ionicons name="scan-outline" size={32} color={Colors.textMuted} />
        </View>
        <Text
          style={{
            fontFamily: Fonts.semiBold,
            fontSize: 17,
            color: Colors.textSecondary,
            textAlign: 'center',
          }}
        >
          No analysis results yet
        </Text>
        <Text
          style={{
            fontFamily: Fonts.regular,
            fontSize: 14,
            color: Colors.textMuted,
            textAlign: 'center',
            lineHeight: 20,
          }}
        >
          Head back and scan a screenshot to get started.
        </Text>
        <Pressable
          onPress={handleAnalyzeAnother}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            backgroundColor: pressed ? Colors.primaryDark : Colors.primary,
            paddingHorizontal: 28,
            paddingVertical: 14,
            borderRadius: 14,
            borderCurve: 'continuous',
            minHeight: 48,
          })}
        >
          <Ionicons name="home-outline" size={18} color="#FFFFFF" />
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

  // ── Derived data ────────────────────────────────────────────────────────

  const verdictColor = getVerdictColor(analysis.verdict);
  const verdictGlow = getVerdictGlow(analysis.verdict);
  const maxWidth = Math.min(width - 40, 500);
  const hasFlags = analysis.redFlags.length > 0;
  const categories = hasFlags ? extractCategories(analysis.redFlags) : [];

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingBottom: insets.bottom + 40,
        paddingHorizontal: 20,
        gap: 22,
        alignItems: 'center',
      }}
    >
      <View style={{ width: '100%', maxWidth, gap: 22 }}>
        {/* ━━━ Section 0: Hero gauge + severity chips ━━━━━━━━━━━━━━━━━━━━ */}
        <StaggerSection anim={sectionAnims[0]}>
          <View style={{ alignItems: 'center', gap: 18 }}>
            {/* Ambient glow behind gauge */}
            <View style={{ alignItems: 'center' }}>
              <View
                style={{
                  position: 'absolute',
                  top: 28,
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  backgroundColor: verdictGlow,
                  opacity: 0.18,
                }}
              />
              <ScamGauge
                score={analysis.scamScore}
                verdict={analysis.verdict}
                size={250}
                animated
              />
            </View>

            {/* Severity category chips */}
            {categories.length > 0 && (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 8,
                  justifyContent: 'center',
                  paddingHorizontal: 8,
                }}
              >
                {categories.map((cat) => (
                  <View
                    key={cat}
                    style={{
                      backgroundColor: `${verdictColor}14`,
                      borderRadius: 20,
                      borderCurve: 'continuous',
                      paddingHorizontal: 14,
                      paddingVertical: 7,
                      borderWidth: 1,
                      borderColor: `${verdictColor}30`,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: Fonts.semiBold,
                        fontSize: 12,
                        color: verdictColor,
                        letterSpacing: 0.3,
                      }}
                    >
                      {cat}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </StaggerSection>

        {/* ━━━ Section 1: Why This Was Flagged ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {hasFlags && (
          <StaggerSection anim={sectionAnims[1]}>
            <View style={{ gap: 14 }}>
              <SectionHeader icon="warning-outline" title="Why This Was Flagged" />
              <View style={{ gap: 10 }}>
                {analysis.redFlags.map((flag, i) => {
                  const meta = getFlagMeta(flag);
                  return (
                    <View
                      key={i}
                      style={{
                        backgroundColor: Colors.card,
                        borderRadius: 14,
                        borderCurve: 'continuous',
                        borderWidth: 1,
                        borderColor: Colors.cardBorder,
                        borderLeftWidth: 3,
                        borderLeftColor: verdictColor,
                        padding: 14,
                        flexDirection: 'row',
                        gap: 12,
                        alignItems: 'center',
                      }}
                    >
                      {/* Icon box */}
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 11,
                          borderCurve: 'continuous',
                          backgroundColor: `${verdictColor}14`,
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Ionicons
                          name={meta.icon}
                          size={20}
                          color={verdictColor}
                        />
                      </View>

                      {/* Title + explanation */}
                      <View style={{ flex: 1, gap: 3 }}>
                        <Text
                          selectable
                          style={{
                            fontFamily: Fonts.semiBold,
                            fontSize: 14,
                            color: Colors.textPrimary,
                            lineHeight: 20,
                          }}
                        >
                          {flag}
                        </Text>
                        <Text
                          style={{
                            fontFamily: Fonts.regular,
                            fontSize: 13,
                            color: Colors.textSecondary,
                            lineHeight: 18,
                          }}
                        >
                          {meta.explanation}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </StaggerSection>
        )}

        {/* ━━━ Section 2: What we found — glassmorphism card ━━━━━━━━━━━━ */}
        <StaggerSection anim={sectionAnims[2]}>
          <View style={{ gap: 14 }}>
            <SectionHeader icon="sparkles-outline" title="What we found" />
            <View
              style={{
                backgroundColor: 'rgba(108, 60, 225, 0.06)',
                borderRadius: 16,
                borderCurve: 'continuous',
                borderWidth: 1,
                borderColor: 'rgba(108, 60, 225, 0.13)',
                padding: 18,
                gap: 10,
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.04)',
              }}
            >
              {/* Subtle AI badge */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  alignSelf: 'flex-start',
                  backgroundColor: 'rgba(108, 60, 225, 0.12)',
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 8,
                  borderCurve: 'continuous',
                  marginBottom: 2,
                }}
              >
                <Ionicons
                  name="hardware-chip-outline"
                  size={13}
                  color={Colors.primaryLight}
                />
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    fontSize: 11,
                    color: Colors.primaryLight,
                    letterSpacing: 0.5,
                  }}
                >
                  AI Analysis
                </Text>
              </View>
              <Text
                selectable
                style={{
                  fontFamily: Fonts.regular,
                  fontSize: 15,
                  color: Colors.textPrimary,
                  lineHeight: 24,
                }}
              >
                {analysis.explanation}
              </Text>
            </View>
          </View>
        </StaggerSection>

        {/* ━━━ Section 3: Suggested Safe Reply ━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {analysis.suggestedReply ? (
          <StaggerSection anim={sectionAnims[3]}>
            <View style={{ gap: 14 }}>
              <SectionHeader
                icon="chatbubble-ellipses-outline"
                title="Suggested Safe Reply"
              />
              <View
                style={{
                  backgroundColor: Colors.card,
                  borderRadius: 16,
                  borderCurve: 'continuous',
                  borderWidth: 1,
                  borderColor: Colors.cardBorder,
                  padding: 18,
                  gap: 16,
                }}
              >
                <Text
                  selectable
                  style={{
                    fontFamily: Fonts.regular,
                    fontSize: 15,
                    color: Colors.textPrimary,
                    lineHeight: 24,
                  }}
                >
                  {`\u201C${analysis.suggestedReply}\u201D`}
                </Text>

                {/* Prominent copy button */}
                <Pressable
                  onPress={handleCopy}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    paddingVertical: 13,
                    borderRadius: 12,
                    borderCurve: 'continuous',
                    minHeight: 48,
                    backgroundColor: copied
                      ? `${Colors.safe}18`
                      : pressed
                        ? Colors.primaryDark
                        : Colors.primary,
                    borderWidth: copied ? 1 : 0,
                    borderColor: copied ? `${Colors.safe}40` : 'transparent',
                    opacity: pressed && !copied ? 0.92 : 1,
                  })}
                >
                  <Ionicons
                    name={copied ? 'checkmark-circle' : 'copy-outline'}
                    size={18}
                    color={copied ? Colors.safe : '#FFFFFF'}
                  />
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      fontSize: 15,
                      color: copied ? Colors.safe : '#FFFFFF',
                    }}
                  >
                    {copied ? 'Copied \u2713' : 'Copy Reply'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </StaggerSection>
        ) : null}

        {/* ━━━ Section 4: Recommended Actions ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {analysis.nextSteps.length > 0 && (
          <StaggerSection anim={sectionAnims[4]}>
            <View style={{ gap: 14 }}>
              <SectionHeader icon="rocket-outline" title="Recommended Actions" />
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                {analysis.nextSteps.map((step, i) => {
                  const emoji = getStepEmoji(step);
                  return (
                    <Pressable
                      key={i}
                      style={({ pressed }) => ({
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                        backgroundColor: pressed
                          ? Colors.cardHighlight
                          : Colors.card,
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        borderRadius: 14,
                        borderCurve: 'continuous',
                        borderWidth: 1,
                        borderColor: pressed
                          ? Colors.textMuted
                          : Colors.cardBorder,
                        minHeight: 48,
                        opacity: pressed ? 0.85 : 1,
                      })}
                    >
                      <Text style={{ fontSize: 16 }}>{emoji}</Text>
                      <Text
                        style={{
                          fontFamily: Fonts.medium,
                          fontSize: 14,
                          color: Colors.textPrimary,
                        }}
                      >
                        {step}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </StaggerSection>
        )}

        {/* ━━━ Section 5: CTA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <StaggerSection anim={sectionAnims[5]} style={{ marginTop: 4 }}>
          <Pressable
            onPress={handleAnalyzeAnother}
            style={({ pressed }) => ({
              width: '100%',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              backgroundColor: pressed ? Colors.primaryDark : Colors.primary,
              paddingVertical: 18,
              borderRadius: 16,
              borderCurve: 'continuous',
              opacity: pressed ? 0.92 : 1,
              boxShadow: `0 6px 28px ${Colors.primaryGlow}`,
            })}
          >
            <Ionicons name="scan-outline" size={20} color="#FFFFFF" />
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
        </StaggerSection>
      </View>
    </ScrollView>
  );
}
