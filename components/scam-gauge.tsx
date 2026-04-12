import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Fonts } from '@/constants/Typography';
import { Colors, getScoreColor, getScoreGlow } from '@/constants/Colors';

interface ScamGaugeProps {
  score: number;
  verdict: 'scam' | 'uncertain' | 'safe';
  size?: number;
  animated?: boolean;
}

const VERDICT_LABELS: Record<string, string> = {
  scam: 'LIKELY SCAM',
  uncertain: 'UNCERTAIN',
  safe: 'LOOKS SAFE',
};

export function ScamGauge({ score, verdict, size = 250, animated = true }: ScamGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(animated ? 0 : score);
  const strokeWidth = 16;
  const glowStrokeWidth = 44;
  const center = size / 2;
  const radius = (size - glowStrokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75; // 270 degrees
  const arcLength = circumference * arcFraction;

  useEffect(() => {
    if (!animated) {
      setAnimatedScore(score);
      return;
    }

    let rafId: number;
    const startTime = Date.now();
    const duration = 1600;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo for dramatic deceleration
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setAnimatedScore(Math.round(eased * score));
      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };

    // Small delay before starting so the section fades in first
    const timeout = setTimeout(() => {
      rafId = requestAnimationFrame(animate);
    }, 200);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(rafId);
    };
  }, [score, animated]);

  const progressLength = arcLength * (animatedScore / 100);
  const color = getScoreColor(animatedScore);
  const glow = getScoreGlow(animatedScore);
  const verdictLabel = VERDICT_LABELS[verdict];
  const verdictColor = getScoreColor(score);

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Diffused background glow */}
        <View
          style={{
            position: 'absolute',
            width: size * 0.65,
            height: size * 0.65,
            borderRadius: size * 0.325,
            backgroundColor: glow,
            opacity: 0.35,
          }}
        />

        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Track background */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={Colors.cardBorder}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(135, ${center}, ${center})`}
            opacity={0.6}
          />

          {/* Glow bloom behind progress — wider, softer */}
          {progressLength > 0 && (
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke={color}
              strokeWidth={glowStrokeWidth}
              fill="none"
              strokeDasharray={`${progressLength} ${circumference}`}
              strokeLinecap="round"
              transform={`rotate(135, ${center}, ${center})`}
              opacity={0.12}
            />
          )}

          {/* Progress arc */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${progressLength} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(135, ${center}, ${center})`}
          />
        </Svg>

        {/* Score + label centered */}
        <View
          style={{
            position: 'absolute',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            selectable
            style={{
              fontFamily: Fonts.bold,
              fontSize: size * 0.3,
              color: Colors.textPrimary,
              fontVariant: ['tabular-nums'],
              lineHeight: size * 0.34,
            }}
          >
            {animatedScore}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.bold,
              fontSize: 10,
              color: Colors.textMuted,
              letterSpacing: 2.5,
              marginTop: 4,
              textTransform: 'uppercase',
            }}
          >
            Scam Score
          </Text>
        </View>
      </View>

      {/* Verdict badge */}
      <View
        style={{
          marginTop: -6,
          backgroundColor: verdictColor,
          paddingHorizontal: 20,
          paddingVertical: 8,
          borderRadius: 24,
          borderCurve: 'continuous',
          boxShadow: `0 4px 20px ${glow}`,
        }}
      >
        <Text
          style={{
            fontFamily: Fonts.bold,
            fontSize: 13,
            color: '#FFFFFF',
            letterSpacing: 1.5,
          }}
        >
          {verdictLabel}
        </Text>
      </View>
    </View>
  );
}
