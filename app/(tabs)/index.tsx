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

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const store = useAppStore();

  // Shield pulse animation
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 0.6,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.3,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    pulse.start();
    glow.start();

    return () => {
      pulse.stop();
      glow.stop();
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
        gap: 32,
      }}
    >
      {/* Background ambient glow */}
      <View
        style={{
          position: 'absolute',
          top: '15%',
          width: 300,
          height: 300,
          borderRadius: 150,
          backgroundColor: Colors.primaryGlow,
          opacity: 0.15,
        }}
      />

      {/* Headline */}
      <View style={{ alignItems: 'center', gap: 12, maxWidth }}>
        <Text
          style={{
            fontFamily: Fonts.bold,
            fontSize: 38,
            color: Colors.textPrimary,
            textAlign: 'center',
            lineHeight: 46,
          }}
        >
          Is this a scam?
        </Text>
        <Text
          style={{
            fontFamily: Fonts.regular,
            fontSize: 16,
            color: Colors.textSecondary,
            textAlign: 'center',
            lineHeight: 24,
          }}
        >
          Upload a screenshot and get an{'\n'}instant scam analysis.
        </Text>
      </View>

      {/* Shield icon with pulse */}
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={{
            opacity: glowAnim,
            position: 'absolute',
            width: 180,
            height: 180,
            borderRadius: 90,
            backgroundColor: Colors.primary,
          }}
        />
        <Animated.View
          style={{
            transform: [{ scale: pulseAnim }],
            alignItems: 'center',
            justifyContent: 'center',
            width: 120,
            height: 120,
          }}
        >
          <Ionicons name="shield-checkmark" size={96} color={Colors.primary} />
        </Animated.View>
      </View>

      {/* Buttons */}
      <View style={{ width: '100%', maxWidth, gap: 14 }}>
        <Pressable
          onPress={handleSnapAnalyze}
          style={({ pressed }) => ({
            backgroundColor: pressed ? Colors.primaryDark : Colors.primary,
            paddingVertical: 18,
            borderRadius: 16,
            borderCurve: 'continuous',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            opacity: pressed ? 0.9 : 1,
            boxShadow: `0 4px 24px ${Colors.primaryGlow}`,
          })}
        >
          <Ionicons name="camera" size={22} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              fontSize: 17,
              color: '#FFFFFF',
            }}
          >
            Snap & Analyze
          </Text>
        </Pressable>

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
    </ScrollView>
  );
}
