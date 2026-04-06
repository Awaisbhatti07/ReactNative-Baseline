/**
 * SideDrawer.tsx
 * Sliding side-menu panel rendered inside AppShell.
 *
 * Menu structure:
 *   Flat items       → Dashboard, Notifications
 *   Requests (group) → My Contracts, Settings
 *   Explore  (group) → Profile, Search Dealers, Help / FAQs
 *   Bottom           → Logout (always visible)
 *
 * State management:
 *   - All collapsible sections start COLLAPSED every time the drawer opens.
 *   - The active item is resolved from the real current route each time the
 *     drawer opens — so the correct screen is always highlighted.
 *   - If the active item belongs to a collapsible section, that section is
 *     automatically expanded (only that one, everything else stays collapsed).
 *
 * startsAtTop prop:
 *   true  → drawer is at root level (push mode) — needs insets.top to clear status bar.
 *   false → drawer is inside content view (overlay mode) — already below header.
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Image,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { Icons } from '@/assets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDrawer }         from './DrawerContext';
import { useTheme }          from '@/theme/ThemeContext';
import { useLogoutConfirm }  from '@/network/services/NetworkProvider';
import { navigationRef }     from '@/navigation/NavigationService';
import { CommonActions }     from '@react-navigation/native';

// ─── Constants ────────────────────────────────────────────────────────────────

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const DRAWER_WIDTH = Math.min(Math.round(SCREEN_WIDTH * 0.75), 310);

// ─── Types ────────────────────────────────────────────────────────────────────

interface MenuItem {
  id:      string;
  label:   string;
  icon:    string;
  target:  string;
  params?: Record<string, string>;
}

interface FlatSection {
  kind:  'flat';
  items: MenuItem[];
}

interface CollapsibleSection {
  kind:      'collapsible';
  id:        string;
  title:     string;
  titleIcon: string;
  children:  MenuItem[];
}

type DrawerSection = FlatSection | CollapsibleSection;

// ─── Menu definition ──────────────────────────────────────────────────────────

const DRAWER_SECTIONS: DrawerSection[] = [
  {
    kind: 'flat',
    items: [
      { id: 'dashboard',     label: 'Dashboard',     icon: '⊞', target: 'HomeTab' },
      { id: 'notifications', label: 'Notifications', icon: '🔔', target: 'Notifications' },
    ],
  },
  {
    kind:      'collapsible',
    id:        'requests',
    title:     'Requests',
    titleIcon: '📋',
    children: [
      { id: 'my-contracts', label: 'My Contracts', icon: '📄', target: 'HomeTab' },
      { id: 'settings',     label: 'Settings',     icon: '⚙',  target: 'SettingsTab' },
    ],
  },
  {
    kind:      'collapsible',
    id:        'explore',
    title:     'Explore',
    titleIcon: '🔍',
    children: [
      { id: 'profile', label: 'Profile',        icon: '◉', target: 'ProfileTab' },
      { id: 'dealer',  label: 'Search Dealers', icon: '◎', target: 'SearchResults', params: { query: 'dealer' } },
      { id: 'faq',     label: 'Help / FAQs',    icon: '?',  target: 'Modal', params: { title: 'FAQs', content: 'Frequently asked questions about the app.' } },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Maps every possible leaf route name (what getCurrentRoute() actually returns)
 * to the correct drawer menu item id.
 *
 * Why we can't just match item.target:
 *   - Tab items target tab names  ("ProfileTab", "HomeTab", "SettingsTab")
 *   - But getCurrentRoute() returns the LEAF screen name inside the stack
 *     ("Profile", "Home", "ContractDetail", "Settings", "Notifications", …)
 * So we maintain an explicit map here.
 */
const ROUTE_TO_MENU_ID: Record<string, string> = {
  // Flat items
  Home:           'dashboard',
  ContractDetail: 'my-contracts',
  Notifications:  'notifications',
  SearchResults:  'dealer',
  Modal:          'faq',
  // Collapsible → Requests
  Settings:       'settings',
  // Collapsible → Explore
  Profile:        'profile',
  // Full-screen / modal contract detail screens (pushed above tabs)
  ContractDetailFullScreen: 'my-contracts',
  ContractDetailModal:      'my-contracts',
};

function resolveActiveIdFromRoute(routeName: string | undefined): string {
  if (!routeName) return 'dashboard';
  return ROUTE_TO_MENU_ID[routeName] ?? 'dashboard';
}

/** Return the collapsible section id that owns the given item id, or null. */
function findParentSectionId(activeItemId: string): string | null {
  for (const section of DRAWER_SECTIONS) {
    if (section.kind === 'collapsible') {
      if (section.children.some(c => c.id === activeItemId)) return section.id;
    }
  }
  return null;
}

// ─── MenuRow ──────────────────────────────────────────────────────────────────

interface MenuRowProps {
  item:       MenuItem;
  onPress:    () => void;
  colors:     ReturnType<typeof useTheme>['colors'];
  textStyles: ReturnType<typeof useTheme>['textStyles'];
  spacing:    ReturnType<typeof useTheme>['spacing'];
  radius:     ReturnType<typeof useTheme>['radius'];
  isChild?:   boolean;
  isActive?:  boolean;
}

function MenuRow({
  item, onPress, colors, textStyles, spacing, radius, isChild = false, isActive = false,
}: MenuRowProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.65}
      style={{
        flexDirection:    'row',
        alignItems:       'center',
        gap:              14,
        paddingVertical:  12,
        paddingRight:     spacing.lg,
        paddingLeft:      isChild ? spacing.lg + 12 : spacing.lg,
        backgroundColor:  isActive ? `${colors.primary}1F` : 'transparent',
        borderRadius:     isActive ? 8 : 0,
        marginHorizontal: isActive ? spacing.sm : 0,
      }}
    >
      <YStack
        width={36}
        height={36}
        alignItems="center"
        justifyContent="center"
        borderRadius={radius.sm}
        backgroundColor={isActive ? `${colors.primary}25` : colors.bgHighlight}
      >
        <Text fontSize={17} lineHeight={20} color={colors.primary}>
          {item.icon}
        </Text>
      </YStack>
      <Text
        {...textStyles.small}
        flex={1}
        color={isActive ? colors.primary : colors.textPrimary}
        fontWeight={isActive ? '600' : '400'}
      >
        {item.label}
      </Text>
      {isActive && (
        <YStack
          width={6}
          height={6}
          borderRadius={3}
          marginRight={4}
          backgroundColor={colors.primary}
        />
      )}
    </TouchableOpacity>
  );
}

// ─── CollapsibleMenuSection ───────────────────────────────────────────────────

interface CollapsibleMenuSectionProps {
  section:       CollapsibleSection;
  onItemPress:   (item: MenuItem) => void;
  activeId:      string;
  /** Controlled: true forces this section open (active child is inside it). */
  forceExpanded: boolean;
  colors:        ReturnType<typeof useTheme>['colors'];
  textStyles:    ReturnType<typeof useTheme>['textStyles'];
  spacing:       ReturnType<typeof useTheme>['spacing'];
  radius:        ReturnType<typeof useTheme>['radius'];
}

function CollapsibleMenuSection({
  section, onItemPress, activeId, forceExpanded,
  colors, textStyles, spacing, radius,
}: CollapsibleMenuSectionProps) {
  // Internal expanded state — starts collapsed, syncs with forceExpanded.
  const [isExpanded, setIsExpanded] = useState(false);
  const heightAnim = useRef(new Animated.Value(0)).current;

  // When forceExpanded flips to true (e.g. drawer opens on a child screen),
  // open this section. When it flips to false, collapse it back.
  useEffect(() => {
    const target = forceExpanded ? 1 : 0;
    setIsExpanded(forceExpanded);
    Animated.timing(heightAnim, {
      toValue:         target,
      duration:        220,
      useNativeDriver: false,
    }).start();
  // Re-run only when forceExpanded changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceExpanded]);

  const toggle = useCallback(() => {
    const next = !isExpanded;
    setIsExpanded(next);
    Animated.timing(heightAnim, {
      toValue:         next ? 1 : 0,
      duration:        220,
      useNativeDriver: false,
    }).start();
  }, [isExpanded, heightAnim]);

  const animatedMaxHeight = heightAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [0, section.children.length * 56],
  });

  return (
    <YStack>
      <TouchableOpacity
        onPress={toggle}
        activeOpacity={0.7}
        style={{
          flexDirection:    'row',
          alignItems:       'center',
          gap:              14,
          paddingVertical:  13,
          paddingHorizontal: spacing.lg,
        }}
      >
        <YStack
          width={36}
          height={36}
          alignItems="center"
          justifyContent="center"
          borderRadius={radius.sm}
          backgroundColor={colors.bgHighlight}
        >
          <Text fontSize={17} lineHeight={20} color={colors.primary}>
            {section.titleIcon}
          </Text>
        </YStack>
        <Text {...textStyles.smallMd} color={colors.textPrimary} flex={1} fontWeight="600">
          {section.title}
        </Text>
        <Image
          source={isExpanded ? Icons.collapse : Icons.expand}
          style={{ width: 18, height: 18, opacity: 0.6 }}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <Animated.View style={{ overflow: 'hidden', maxHeight: animatedMaxHeight }}>
        {section.children.map(child => (
          <MenuRow
            key={child.id}
            item={child}
            onPress={() => onItemPress(child)}
            colors={colors}
            textStyles={textStyles}
            spacing={spacing}
            radius={radius}
            isChild
            isActive={activeId === child.id}
          />
        ))}
      </Animated.View>
    </YStack>
  );
}

// ─── Divider ──────────────────────────────────────────────────────────────────

function Divider({
  colors, spacing,
}: {
  colors:  ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
}) {
  return (
    <YStack
      height={0.5}
      backgroundColor={colors.border}
      marginHorizontal={spacing.lg}
      marginVertical={4}
    />
  );
}

// ─── SideDrawer ───────────────────────────────────────────────────────────────

interface SideDrawerProps {
  startsAtTop?: boolean;
}

export default function SideDrawer({ startsAtTop = false }: SideDrawerProps) {
  const { isOpen, animValue, closeDrawer }               = useDrawer();
  const { colors, spacing, radius, textStyles, shadows } = useTheme();
  const confirmLogout = useLogoutConfirm();
  const insets        = useSafeAreaInsets();

  // ── Active item: resolved from the real current route each time drawer opens ──
  const [activeId, setActiveId] = useState<string>('dashboard');

  useEffect(() => {
    if (isOpen) {
      const routeName = navigationRef.isReady()
        ? navigationRef.getCurrentRoute()?.name
        : undefined;
      setActiveId(resolveActiveIdFromRoute(routeName));
    }
  }, [isOpen]);

  // The collapsible section (if any) that owns the current active item.
  const activeSectionId = findParentSectionId(activeId);

  // Overlay opacity
  const overlayOpacity = animValue.interpolate({
    inputRange:  [0, 1],
    outputRange: [0, 0.55],
  });

  // Panel slide-in
  const panelTranslateX = animValue.interpolate({
    inputRange:  [0, 1],
    outputRange: [-DRAWER_WIDTH, 0],
  });

  const handleItemPress = useCallback((item: MenuItem) => {
    setActiveId(item.id);
    closeDrawer();
    setTimeout(() => {
      if (navigationRef.isReady()) {
        navigationRef.dispatch(
          CommonActions.navigate({ name: item.target, params: item.params }),
        );
      }
    }, 120);
  }, [closeDrawer]);

  const handleLogout = useCallback(() => {
    closeDrawer();
    setTimeout(() => confirmLogout(), 120);
  }, [closeDrawer, confirmLogout]);

  if (!isOpen) return null;

  return (
    <YStack position="absolute" top={0} left={0} right={0} bottom={0} pointerEvents="box-none">

      {/* Scrim */}
      <TouchableWithoutFeedback onPress={closeDrawer}>
        <Animated.View
          style={[
            { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
            { backgroundColor: '#000', opacity: overlayOpacity },
          ]}
        />
      </TouchableWithoutFeedback>

      {/* Sliding panel */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            top:      0,
            bottom:   0,
            left:     0,
            overflow: 'hidden',
            ...Platform.select({
              ios:     { shadowColor: '#000', shadowOffset: { width: 6, height: 0 }, shadowOpacity: 0.22, shadowRadius: 20 },
              android: { elevation: 20 },
            }),
          },
          shadows.lg,
          {
            width:           DRAWER_WIDTH,
            backgroundColor: colors.bgCard,
            paddingTop:      startsAtTop ? insets.top : 0,
            transform:       [{ translateX: panelTranslateX }],
          },
        ]}
      >
        {/* ── Profile header ── */}
        <XStack
          alignItems="center"
          paddingHorizontal={spacing.lg}
          paddingVertical={spacing.md}
          borderBottomWidth={0.5}
          borderBottomColor={colors.border}
        >
          <YStack
            width={42}
            height={42}
            borderRadius={21}
            alignItems="center"
            justifyContent="center"
            backgroundColor={colors.primary}
          >
            <Text {...textStyles.bodyMd} color="#fff" lineHeight={22}>U</Text>
          </YStack>

          <YStack flex={1} marginLeft={spacing.md}>
            <Text {...textStyles.smallMd} color={colors.textPrimary}>
              My Account
            </Text>
            <Text {...textStyles.caption} color={colors.textSecondary} marginTop={2}>
              Tap to view profile
            </Text>
          </YStack>

          <TouchableOpacity
            onPress={closeDrawer}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{
              width:           30,
              height:          30,
              borderRadius:    15,
              alignItems:      'center',
              justifyContent:  'center',
              backgroundColor: colors.bgNormal,
            }}
            activeOpacity={0.7}
          >
            <Text fontSize={13} fontWeight="600" lineHeight={16} color={colors.textSecondary}>✕</Text>
          </TouchableOpacity>
        </XStack>

        {/* ── Menu ── */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: 4, paddingBottom: spacing.md }}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {DRAWER_SECTIONS.map((section, idx) => {
            const isLast = idx === DRAWER_SECTIONS.length - 1;

            if (section.kind === 'flat') {
              return (
                <YStack key={`flat-${idx}`}>
                  {section.items.map(item => (
                    <MenuRow
                      key={item.id}
                      item={item}
                      onPress={() => handleItemPress(item)}
                      colors={colors}
                      textStyles={textStyles}
                      spacing={spacing}
                      radius={radius}
                      isActive={activeId === item.id}
                    />
                  ))}
                  {!isLast && <Divider colors={colors} spacing={spacing} />}
                </YStack>
              );
            }

            return (
              <YStack key={section.id}>
                <CollapsibleMenuSection
                  section={section}
                  onItemPress={handleItemPress}
                  activeId={activeId}
                  forceExpanded={activeSectionId === section.id}
                  colors={colors}
                  textStyles={textStyles}
                  spacing={spacing}
                  radius={radius}
                />
                {!isLast && <Divider colors={colors} spacing={spacing} />}
              </YStack>
            );
          })}

          {/* Logout */}
          <Divider colors={colors} spacing={spacing} />
          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.65}
            style={{
              flexDirection:     'row',
              alignItems:        'center',
              gap:               14,
              paddingVertical:   12,
              paddingHorizontal: spacing.lg,
            }}
          >
            <YStack
              width={36}
              height={36}
              alignItems="center"
              justifyContent="center"
              borderRadius={radius.sm}
              backgroundColor={`${colors.error}18`}
            >
              <Text fontSize={17} lineHeight={20} color={colors.error}>↩</Text>
            </YStack>
            <Text {...textStyles.small} color={colors.error} flex={1}>
              Logout
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* ── Version footer ── */}
        <Text
          {...textStyles.caption}
          color={colors.textSecondary}
          textAlign="center"
          paddingVertical={spacing.sm}
          borderTopWidth={0.5}
          borderTopColor={colors.border}
          marginHorizontal={spacing.lg}
        >
          v1.0.0
        </Text>
      </Animated.View>

    </YStack>
  );
}
