/**
 * PlaceholderScreen.tsx  (UPDATED — uses shared AppHeader via useHeaderConfig)
 */

import React from 'react';
import { TouchableOpacity } from 'react-native';
import { YStack, Text } from 'tamagui';
import { SafeAreaView }    from 'react-native-safe-area-context';
import { useNavigation }   from '@react-navigation/native';
import { useTheme }        from '@/theme/ThemeContext';
import { useHeaderConfig } from '@/navigation/drawer/HeaderContext';

interface Props {
  title:          string;
  /** Show the ☰ menu button? Default false — most placeholders are sub-screens */
  showMenuButton?: boolean;
}

function PlaceholderScreen({ title, showMenuButton = false }: Props) {
  const navigation = useNavigation();
  const { colors, spacing, radius, textStyles } = useTheme();

  useHeaderConfig({
    visible:        true,
    title,
    showMenuButton,
    rightIcon:      showMenuButton ? 'notifications' : 'none',
  });

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.bgBase }}
      edges={['bottom']}
    >
      <YStack flex={1} alignItems="center" justifyContent="center" padding={spacing.lg}>
        <Text style={[textStyles.h2, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
          {title}
        </Text>
        <Text style={[textStyles.body, { color: colors.textSecondary, marginBottom: spacing.xl }]}>
          This screen is coming soon.
        </Text>
        {navigation.canGoBack() && (
          <TouchableOpacity
            style={{
              backgroundColor:  colors.bgCard,
              borderRadius:     radius.md,
              borderColor:      colors.border,
              borderWidth:      1,
              paddingVertical:  spacing.sm + 4,
              paddingHorizontal: spacing.lg,
            }}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={[textStyles.button, { color: colors.primary }]}>← Go Back</Text>
          </TouchableOpacity>
        )}
      </YStack>
    </SafeAreaView>
  );
}

export default React.memo(PlaceholderScreen);
