/*
 * BannerNotification
 *
 * Renders banners from BannerContext as animated cards that slide in from the top.
 * Each banner auto-dismisses after a configurable duration and shows a progress bar.
 *
 * Setup — place <BannerHost /> once as the LAST child inside <BannerProvider> in App.tsx:
 *
 * <BannerProvider>
 *   <YourNavigator />
 *   <BannerHost />
 * </BannerProvider>
 *
 * Then trigger banners from any screen using useBanner():
 *
 * const { show } = useBanner();
 *
 * // Standard auto-dismiss banner
 * show({ type: 'success', title: 'Saved!', message: 'Your changes were saved.', duration: 4000 });
 *
 * // Persistent banner — stays until the user manually closes it
 * show({ type: 'error', title: 'Error', message: 'Something went wrong.', duration: 0 });
 *
 * // Banner with an inline action link
 * show({
 *   type: 'error',
 *   title: 'Upload Failed',
 *   message: 'Tap to retry.',
 *   actionLabel: 'Retry',
 *   onAction: () => retryUpload(),
 *   duration: 0,
 * });
 */

import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    Pressable,
    StatusBar,
} from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { Colors } from '@/theme/colors';
import { useBanner } from './BannerContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

// The four supported banner types — each maps to its own icon, accent, background, and border color
export type BannerType = 'success' | 'info' | 'warning' | 'error';

export interface BannerConfig {
    id: string;           // generated internally by BannerContext — do not pass this manually
    type: BannerType;
    title: string;
    message: string;
    // Auto-dismiss delay in ms. Pass 0 to keep the banner visible until the user closes it. Default: 4000
    duration?: number;
    // Optional label rendered as an inline underlined link at the end of the message
    actionLabel?: string;
    // Called when the user taps actionLabel
    onAction?: () => void;
    // ── Customization overrides ───────────────────────────────────────────
    /** Icon circle diameter. Default: 40 */
    iconCircleSize?: number;
    /** Override the single-character icon per type (✓, i, !, ✕) */
    iconChar?: string;
    /** Font size of the icon character. Default: 16 */
    iconFontSize?: number;
    /** Font color of the icon character. Default: '#FFFFFF' */
    iconColor?: string;
    /** Progress bar height in px. Default: 3 */
    progressBarHeight?: number;
    /** Close button hit-area size. Default: 28 */
    closeButtonSize?: number;
    /** Close icon font size. Default: 11 */
    closeIconFontSize?: number;
}

// ─────────────────────────────────────────────────────────────
// Color key mappings
// ─────────────────────────────────────────────────────────────

// Maps each BannerType to the correct Colors key for the accent (icon circle background)
const TYPE_ACCENT_KEY: Record<BannerType, keyof Pick<Colors, 'success' | 'warning' | 'error' | 'info'>> = {
    success: 'success',
    info:    'info',
    warning: 'warning',
    error:   'error',
};

// Maps each BannerType to its themed card background color
const TYPE_BG_KEY: Record<
    BannerType,
    keyof Pick<Colors, 'bannerSuccessBg' | 'bannerInfoBg' | 'bannerWarningBg' | 'bannerErrorBg'>
> = {
    success: 'bannerSuccessBg',
    info:    'bannerInfoBg',
    warning: 'bannerWarningBg',
    error:   'bannerErrorBg',
};

// Maps each BannerType to its themed card border color
const TYPE_BORDER_KEY: Record<
    BannerType,
    keyof Pick<Colors, 'bannerSuccessBorder' | 'bannerInfoBorder' | 'bannerWarningBorder' | 'bannerErrorBorder'>
> = {
    success: 'bannerSuccessBorder',
    info:    'bannerInfoBorder',
    warning: 'bannerWarningBorder',
    error:   'bannerErrorBorder',
};

// Single character icon displayed inside the colored accent circle for each type
const TYPE_ICON: Record<BannerType, string> = {
    success: '✓',
    info:    'i',
    warning: '!',
    error:   '✕',
};

// ─────────────────────────────────────────────────────────────
// BannerItem
// ─────────────────────────────────────────────────────────────

interface BannerItemProps {
    banner: BannerConfig;
    onDismiss: (id: string) => void;
    maxWidth: number;
}

// Renders a single animated banner card. Handles its own slide-in, slide-out,
// progress bar, auto-dismiss timer, and manual close button independently.
const BannerItem: React.FC<BannerItemProps> = ({ banner, onDismiss, maxWidth }) => {
    const { colors, radius, spacing, textStyles, isDark } = useTheme();

    // Resolve the correct theme color tokens for this banner's type
    const accentColor  = colors[TYPE_ACCENT_KEY[banner.type]];
    const bannerBg     = colors[TYPE_BG_KEY[banner.type]];
    const bannerBorder = colors[TYPE_BORDER_KEY[banner.type]];
    const icon         = banner.iconChar ?? TYPE_ICON[banner.type];
    const duration     = banner.duration ?? 4000;
    const iconCircleSize    = banner.iconCircleSize ?? 40;
    const iconFontSize      = banner.iconFontSize ?? 16;
    const iconColor         = banner.iconColor ?? '#FFFFFF';
    const progressBarHeight = banner.progressBarHeight ?? 3;
    const closeButtonSize   = banner.closeButtonSize ?? 28;
    const closeIconFontSize = banner.closeIconFontSize ?? 11;

    // translateY — slides the banner in from above (-120) to its resting position (0)
    // opacity    — fades the banner in on entry and out on dismiss
    // progressAnim — drives the bottom progress bar from full (1) to empty (0) over `duration`
    const translateY    = useRef(new Animated.Value(-120)).current;
    const opacity       = useRef(new Animated.Value(0)).current;
    const progressAnim  = useRef(new Animated.Value(1)).current;

    // Slides the banner back up and fades it out, then removes it from the queue
    const dismiss = useCallback(() => {
        Animated.parallel([
            Animated.timing(translateY, { toValue: -120, duration: 280, useNativeDriver: true }),
            Animated.timing(opacity,    { toValue: 0,    duration: 280, useNativeDriver: true }),
        ]).start(() => onDismiss(banner.id));
    }, [banner.id, onDismiss, translateY, opacity]);

    useEffect(() => {
        // Entry animation — spring gives a natural bounce feel on slide-in
        Animated.parallel([
            Animated.spring(translateY, { toValue: 0, tension: 80, friction: 12, useNativeDriver: true }),
            Animated.timing(opacity,    { toValue: 1, duration: 250, useNativeDriver: true }),
        ]).start();

        // Auto-dismiss: start the progress bar drain and schedule the dismiss call.
        // When duration is 0, neither runs — the banner stays until manually closed.
        if (duration > 0) {
            Animated.timing(progressAnim, { toValue: 0, duration, useNativeDriver: false }).start();
            const timer = setTimeout(dismiss, duration);
            return () => clearTimeout(timer); // clear the timer if the banner is dismissed early
        }
    }, []);

    // Interpolates progressAnim (0 → 1) to a percentage width string for the progress bar
    const progressWidth = progressAnim.interpolate({
        inputRange:  [0, 1],
        outputRange: ['0%', '100%'],
    });

    // Memoize the static portion of the banner style so it isn't re-created on
    // every animation frame. Only the animated transform/opacity are inline.
    const bannerStaticStyle = useMemo(() => ({
        backgroundColor:   bannerBg,
        borderColor:       bannerBorder,
        maxWidth,
        borderRadius:      radius.lg,
        paddingVertical:   spacing.sm + 6,
        paddingHorizontal: spacing.md,
        gap:               spacing.sm + 4,
        ...Platform.select({
            ios: {
                shadowColor:   '#000',
                shadowOffset:  { width: 0, height: 4 } as const,
                shadowOpacity: 0.12,
                shadowRadius:  8,
            },
            android: {
                elevation: 24,
            },
        }),
    }), [bannerBg, bannerBorder, maxWidth, radius.lg, spacing.sm, spacing.md]);

    return (
        <Animated.View
            style={[
                {
                    width: '100%',
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1.5,
                    overflow: 'hidden',
                },
                bannerStaticStyle,
                { transform: [{ translateY }], opacity },
            ]}
        >
            {/* Colored circle with a single character icon indicating the banner type */}
            <YStack
                width={iconCircleSize}
                height={iconCircleSize}
                borderRadius={iconCircleSize / 2}
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
                backgroundColor={accentColor}
            >
                <Text style={{ fontSize: iconFontSize, fontWeight: '700', color: iconColor }}>{icon}</Text>
            </YStack>

            {/* Title and message block — message optionally ends with an inline action link */}
            <YStack flex={1}>
                <Text style={[textStyles.smallMd, { color: colors.textPrimary }]}>
                    {banner.title}
                </Text>
                <Text style={[textStyles.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                    {banner.message}
                    {/* Inline action link — rendered as a pressable underlined text node
                        inside the message Text so it wraps naturally with the content */}
                    {banner.actionLabel ? (
                        <Text
                            onPress={banner.onAction}
                            style={{ color: accentColor, textDecorationLine: 'underline' }}
                        >
                            {' '}{banner.actionLabel}
                        </Text>
                    ) : null}
                </Text>
            </YStack>

            {/* Manual close button — hitSlop enlarges the tap area without affecting layout */}
            <Pressable
                onPress={dismiss}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={({ pressed }) => [
                    {
                        width: closeButtonSize,
                        height: closeButtonSize,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                    },
                    {
                        borderRadius: radius.full,
                        // Subtle pressed feedback — slightly different tint for dark vs light theme
                        backgroundColor: pressed
                            ? colors.bgNormal
                            : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                    },
                ]}
            >
                <Text style={{ fontSize: closeIconFontSize, fontWeight: '700', color: colors.icon }}>✕</Text>
            </Pressable>

            {/* Auto-dismiss progress bar — shrinks from full width to zero over `duration` ms.
                opacity: 0.45 keeps it subtle so it doesn't distract from the message. */}
            {duration > 0 && (
                <Animated.View
                    style={[
                        {
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            height: progressBarHeight,
                            borderRadius: 2,
                            opacity: 0.45,
                        },
                        { width: progressWidth, backgroundColor: accentColor },
                    ]}
                />
            )}
        </Animated.View>
    );
};

// ─────────────────────────────────────────────────────────────
// BannerHost
// ─────────────────────────────────────────────────────────────

// Absolutely positioned container that renders all active banners stacked vertically.
// Must be placed ONCE as the LAST child inside <BannerProvider> in App.tsx so it
// draws above all navigation headers and modal overlays.
//
// Uses useSafeAreaInsets() instead of SafeAreaView because position:absolute elements
// inside SafeAreaView get their children clipped at the safe area boundary.
export const BannerHost: React.FC = () => {
    const { spacing } = useTheme();
    const { banners, dismiss } = useBanner();
    const insets = useSafeAreaInsets();

    const { width } = Dimensions.get('window');
    // Tablets get a fixed max width so banners don't stretch awkwardly across a wide screen
    const isTablet = width >= 768;
    const maxWidth = isTablet ? 560 : width - spacing.md * 2;

    // Skip rendering entirely when there are no banners — avoids an invisible
    // full-screen View intercepting touches on the content below
    if (banners.length === 0) return null;

    return (
        <YStack
            position="absolute"
            top={0}
            left={0}
            right={0}
            zIndex={9999}
            elevation={9999}
            alignItems="center"
            paddingTop={insets.top + spacing.sm}
            paddingHorizontal={spacing.md}
            gap={spacing.sm + 2}
            pointerEvents="box-none"
        >
            {banners.map((banner) => (
                <BannerItem
                    key={banner.id}
                    banner={banner}
                    onDismiss={dismiss}
                    maxWidth={maxWidth}
                />
            ))}
        </YStack>
    );
};

