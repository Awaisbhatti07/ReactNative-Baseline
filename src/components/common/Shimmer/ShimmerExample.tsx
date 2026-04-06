import React, { useState } from 'react';
import {
  Image, ScrollView,
  TouchableOpacity, Switch,
} from 'react-native';
import { Text, XStack, YStack } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import Shimmer from '../Shimmer/Shimmer';
import { Fonts } from '@/assets';

export default function ShimmerExample() {
  const { colors, isDark, toggle } = useTheme();

  // Single loading flag shared across all examples so one button toggles everything at once
  const [loading, setLoading] = useState(true);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bgBase }}
      contentContainerStyle={{ padding: 20, paddingBottom: 60, gap: 8 }}
    >
      <Text fontSize={24} fontWeight="700" marginBottom={4} color={colors.textPrimary}>
        Shimmer Demo
      </Text>

      {/* Toggle row: button to flip loading state + dark/light mode switch for theme preview */}
      <XStack alignItems="center" justifyContent="space-between" marginBottom={8}>
        <TouchableOpacity
          style={{ paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, alignSelf: 'flex-start', backgroundColor: colors.primary }}
          onPress={() => setLoading(v => !v)}
        >
          <Text fontWeight="700" fontSize={14} color={colors.textOnPrimary}>
            {loading ? 'Loaded ✓' : 'Show Shimmer'}
          </Text>
        </TouchableOpacity>
        <Switch
          value={isDark}
          onValueChange={toggle}
          thumbColor={colors.primary}
          trackColor={{ false: colors.border, true: colors.bgHighlight }}
        />
      </XStack>

      {/* ── Example 1: Profile Card ────────────────────────────────────────────
          Demonstrates shimmer over a horizontal row layout with an avatar and text.
          No extra props needed — Shimmer measures the card automatically. */}
      <Text
        fontSize={28}
        fontFamily={Fonts.boldItalic}
        letterSpacing={1}
        marginTop={20}
        marginBottom={6}
        textTransform="uppercase"
        color={colors.textSecondary}
      >
        Profile Card
      </Text>
      <Shimmer isLoading={loading}>
        <XStack alignItems="center" padding={16} borderRadius={14} gap={14} backgroundColor={colors.bgCard} style={{ elevation: 2 }}>
          <Image source={{ uri: 'https://i.pravatar.cc/80' }} style={{ width: 56, height: 56, borderRadius: 28 }} />
          <YStack flex={1}>
            <Text fontSize={16} fontWeight="700" color={colors.textPrimary}>
              Sarah Johnson
            </Text>
            <Text fontSize={13} marginTop={2} color={colors.textSecondary}>
              Product Designer · San Francisco
            </Text>
          </YStack>
        </XStack>
      </Shimmer>

      {/* ── Example 2: Text Block ──────────────────────────────────────────────
          Shows that Shimmer adapts to variable-height text content — no fixed height needed.
          The overlay grows to match however many lines the text produces. */}
      <Text
        fontSize={28}
        fontFamily={Fonts.boldItalic}
        letterSpacing={1}
        marginTop={20}
        marginBottom={6}
        textTransform="uppercase"
        color={colors.textSecondary}
      >
        Text Block
      </Text>
      <Shimmer isLoading={loading}>
        <YStack padding={16} borderRadius={12} backgroundColor={colors.bgCard}>
          <Text fontSize={14} lineHeight={22} marginBottom={8} color={colors.textSecondary}>
            This is a paragraph of content that could be of any length. The shimmer
            automatically covers it entirely — no matter how tall or wide it ends up.
          </Text>
          <Text fontSize={14} lineHeight={22} marginBottom={8} color={colors.textSecondary}>
            It works with any number of lines, any font size, any padding.
          </Text>
        </YStack>
      </Shimmer>

      {/* ── Example 3: Image Banner ────────────────────────────────────────────
          Shimmer works directly over an Image component — useful while remote images load.
          The overlay matches the image's fixed dimensions exactly. */}
      <Text
        fontSize={28}
        fontFamily={Fonts.boldItalic}
        letterSpacing={1}
        marginTop={20}
        marginBottom={6}
        textTransform="uppercase"
        color={colors.textSecondary}
      >
        Image Banner
      </Text>
      <Shimmer isLoading={loading}>
        <Image
          source={{ uri: 'https://picsum.photos/360/200' }}
          style={{ width: '100%', height: 160, borderRadius: 12 }}
        />
      </Shimmer>

      {/* ── Example 4: Full Content Card ──────────────────────────────────────
          A more complex card with an image, title, subtitle, and description.
          duration={900} makes the sweep faster than the default 1200ms — useful when
          you want a slightly more energetic loading feel. */}
      <Text
        fontSize={28}
        fontFamily={Fonts.boldItalic}
        letterSpacing={1}
        marginTop={20}
        marginBottom={6}
        textTransform="uppercase"
        color={colors.textSecondary}
      >
        Full Content Card
      </Text>
      <Shimmer isLoading={loading} duration={900}>
        <YStack borderRadius={14} overflow="hidden" backgroundColor={colors.bgCard} style={{ elevation: 2 }}>
          <Image
            source={{ uri: 'https://picsum.photos/340/160?random=2' }}
            style={{ width: '100%', height: 150 }}
          />
          <YStack padding={14} gap={4}>
            <Text fontSize={16} fontWeight="700" color={colors.textPrimary}>
              Article Title Goes Here
            </Text>
            <Text fontSize={12} color={colors.textSecondary}>
              5 min read · Technology
            </Text>
            <Text fontSize={13} lineHeight={20} marginTop={4} color={colors.textSecondary}>
              A short description of the article that spans a couple of lines.
            </Text>
          </YStack>
        </YStack>
      </Shimmer>

      {/* ── Example 5: List Items ──────────────────────────────────────────────
          Shows Shimmer used inside a mapped list — each row gets its own independent
          shimmer instance. shimmerStyle applies borderRadius to the overlay so it matches
          the card's rounded corners, preventing a rectangular shimmer over a rounded card. */}
      <Text
        fontSize={28}
        fontFamily={Fonts.boldItalic}
        letterSpacing={1}
        marginTop={20}
        marginBottom={6}
        textTransform="uppercase"
        color={colors.textSecondary}
      >
        List Items
      </Text>
      {[1, 2, 3].map(i => (
        <Shimmer key={i} isLoading={loading} shimmerStyle={{ borderRadius: 12, marginBottom: 10 }}>
          <XStack alignItems="center" padding={14} borderRadius={12} gap={12} marginBottom={10} backgroundColor={colors.bgCard}>
            <YStack width={44} height={44} borderRadius={22} backgroundColor={colors.bgNormal} />
            <YStack flex={1}>
              <Text fontSize={15} fontWeight="600" color={colors.textPrimary}>
                User Name {i}
              </Text>
              <Text fontSize={12} marginTop={2} color={colors.textSecondary}>
                Last message preview goes here...
              </Text>
            </YStack>
            <Text fontSize={11} color={colors.textPlaceholder}>
              12:0{i}
            </Text>
          </XStack>
        </Shimmer>
      ))}

      {/* ── Example 6: Manual Color Override ──────────────────────────────────
          baseColor and highlightColor are hardcoded here, bypassing the theme entirely.
          Use this pattern when a specific screen always has a dark background regardless
          of the user's theme preference. */}
      <Text
        fontSize={28}
        fontFamily={Fonts.boldItalic}
        letterSpacing={1}
        marginTop={20}
        marginBottom={6}
        textTransform="uppercase"
        color={colors.textSecondary}
      >
        Manual Override (always dark)
      </Text>
      <YStack backgroundColor="#1A1A1A" borderRadius={14} padding={16}>
        <Shimmer isLoading={loading} baseColor="#2A2A2A" highlightColor="#3D3D3D">
          <YStack padding={8} gap={6}>
            <Text fontSize={16} fontWeight="700" color="#fff">Dark mode content</Text>
            <Text fontSize={13} color="#888">Subtitle line underneath</Text>
          </YStack>
        </Shimmer>
      </YStack>

    </ScrollView>
  );
}