import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, getVerdictColor, getVerdictGlow } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import type { AnalysisResult } from '@/store/types';

const VERDICT_LABELS: Record<string, string> = {
  scam: 'LIKELY SCAM',
  uncertain: 'UNCERTAIN',
  safe: 'LOOKS SAFE',
};

interface ShareCardProps {
  analysis: AnalysisResult;
}

export function ShareCard({ analysis }: ShareCardProps) {
  const verdictColor = getVerdictColor(analysis.verdict);
  const verdictGlow = getVerdictGlow(analysis.verdict);
  const topFlags = analysis.redFlags.slice(0, 3);

  return (
    <View
      style={{
        backgroundColor: '#0C0C16',
        borderRadius: 24,
        borderCurve: 'continuous',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#1A1A2E',
        boxShadow: `0 8px 40px rgba(0, 0, 0, 0.5), 0 0 80px ${verdictGlow}`,
      }}
    >
      {/* Gradient-like overlays for depth */}
      <View
        style={{
          position: 'absolute',
          top: -40,
          right: -40,
          width: 200,
          height: 200,
          borderRadius: 100,
          backgroundColor: 'rgba(108, 60, 225, 0.07)',
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: -30,
          left: -30,
          width: 160,
          height: 160,
          borderRadius: 80,
          backgroundColor: `${verdictColor}08`,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          backgroundColor: 'rgba(255, 255, 255, 0.04)',
        }}
      />

      <View style={{ padding: 28, gap: 22 }}>
        {/* Header: Logo + branding */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                borderCurve: 'continuous',
                backgroundColor: Colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 16px ${Colors.primaryGlow}`,
              }}
            >
              <Ionicons name="shield-checkmark" size={19} color="#FFFFFF" />
            </View>
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 19,
                color: Colors.textPrimary,
                letterSpacing: 0.4,
              }}
            >
              ScamSnap
            </Text>
          </View>
          <View
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 8,
              borderCurve: 'continuous',
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 11,
                color: Colors.textMuted,
                letterSpacing: 0.5,
              }}
            >
              SCORE
            </Text>
          </View>
        </View>

        {/* Score + Verdict — the hero of the card */}
        <View style={{ alignItems: 'center', gap: 16, paddingVertical: 8 }}>
          {/* Score number with glow */}
          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
            <View
              style={{
                position: 'absolute',
                width: 100,
                height: 100,
                borderRadius: 50,
                backgroundColor: verdictGlow,
                opacity: 0.2,
              }}
            />
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 76,
                color: verdictColor,
                fontVariant: ['tabular-nums'],
                lineHeight: 84,
              }}
            >
              {analysis.scamScore}
            </Text>
          </View>

          {/* Verdict badge */}
          <View
            style={{
              backgroundColor: verdictColor,
              paddingHorizontal: 22,
              paddingVertical: 9,
              borderRadius: 24,
              borderCurve: 'continuous',
              boxShadow: `0 4px 20px ${verdictGlow}`,
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.bold,
                fontSize: 13,
                color: '#FFFFFF',
                letterSpacing: 2,
              }}
            >
              {VERDICT_LABELS[analysis.verdict]}
            </Text>
          </View>
        </View>

        {/* Red flags as bullet points */}
        {topFlags.length > 0 && (
          <View
            style={{
              gap: 11,
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 14,
              borderCurve: 'continuous',
              padding: 16,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.04)',
            }}
          >
            {topFlags.map((flag, i) => (
              <View
                key={i}
                style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 11 }}
              >
                <View
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 3.5,
                    backgroundColor: verdictColor,
                    marginTop: 6,
                    flexShrink: 0,
                  }}
                />
                <Text
                  style={{
                    fontFamily: Fonts.medium,
                    fontSize: 14,
                    color: '#B8B8CC',
                    lineHeight: 20,
                    flex: 1,
                  }}
                >
                  {flag}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Separator */}
        <View
          style={{
            height: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            marginHorizontal: 8,
          }}
        />

        {/* Footer branding */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Ionicons name="shield-checkmark" size={14} color={Colors.textMuted} />
          <Text
            style={{
              fontFamily: Fonts.medium,
              fontSize: 13,
              color: Colors.textMuted,
              letterSpacing: 0.6,
            }}
          >
            Analyzed by ScamSnap
          </Text>
        </View>
      </View>
    </View>
  );
}
