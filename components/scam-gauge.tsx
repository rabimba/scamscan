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

export function ScamGauge({ score, verdict, size = 220, animated = true }: ScamGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(animated ? 0 : score);
  const strokeWidth = 14;
  const center = size / 2;
  const radius = (size - strokeWidth * 2) / 2;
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
    const duration = 1500;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * score));
      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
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
        {/* Glow effect behind gauge */}
        <View
          style={{
            position: 'absolute',
            width: size * 0.7,
            height: size * 0.7,
            borderRadius: size * 0.35,
            backgroundColor: glow,
            opacity: 0.4,
          }}
        />

        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Track */}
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
          />

          {/* Progress */}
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

        {/* Score text in center */}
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
              fontSize: size * 0.28,
              color: Colors.textPrimary,
              fontVariant: ['tabular-nums'],
              lineHeight: size * 0.32,
            }}
          >
            {animatedScore}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              fontSize: 11,
              color: Colors.textSecondary,
              letterSpacing: 2,
              marginTop: 2,
            }}
          >
            SCAM SCORE
          </Text>
        </View>
      </View>

      {/* Verdict badge */}
      <View
        style={{
          marginTop: -8,
          backgroundColor: verdictColor,
          paddingHorizontal: 16,
          paddingVertical: 6,
          borderRadius: 20,
          borderCurve: 'continuous',
        }}
      >
        <Text
          style={{
            fontFamily: Fonts.bold,
            fontSize: 13,
            color: '#FFFFFF',
            letterSpacing: 1,
          }}
        >
          {verdictLabel}
        </Text>
      </View>
    </View>
  );
}
