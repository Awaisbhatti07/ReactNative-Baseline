import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import CustomButton, { ButtonVariant } from '@/components/common/Buttons/Button';
import Toast from './Toast';
import { useToast } from './useToast';

export default function ToastExample() {
  const { colors } = useTheme();

  // useToast provides toastProps (spread onto <Toast />) and showToast (called on button press).
  // All state management — visible flag, label, colors, duration — is handled inside the hook.
  const { toastProps, showToast } = useToast();

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <YStack flex={1} justifyContent="center" alignItems="center">

          {/* ── Example 1: Default dark toast ─────────────────────────────────────
              No backgroundColor or position passed — Toast uses its default dark
              semi-transparent pill at the top of the screen. Good for neutral messages. */}
          <CustomButton
            title="Default Toast"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            textColor={colors.textOnPrimary}
            width="80%"
            onPress={() =>
              showToast({ label: 'This is a Toast message' })
            }
          />

          <YStack height={16} />

          {/* ── Example 2: Success toast ───────────────────────────────────────────
              backgroundColor overrides the default dark pill with the theme success color.
              Position defaults to 'top'. Use for positive confirmations (save, upload, etc.). */}
          <CustomButton
            title="Success Toast"
            variant={ButtonVariant.Background}
            backgroundColor={colors.success}
            textColor={colors.textOnPrimary}
            width="80%"
            onPress={() =>
              showToast({
                label:           'Changes saved successfully!',
                backgroundColor: colors.success,
              })
            }
          />

          <YStack height={16} />

          {/* ── Example 3: Error toast (bottom) ───────────────────────────────────
              position: 'bottom' moves the pill to the bottom of the screen — useful when
              the top of the screen is occupied by a header or navigation bar.
              Red background signals a failure state clearly. */}
          <CustomButton
            title="Error Toast"
            variant={ButtonVariant.Background}
            backgroundColor={colors.error}
            textColor={colors.textOnPrimary}
            width="80%"
            onPress={() =>
              showToast({
                label:           'Something went wrong. Please try again.',
                backgroundColor: colors.error,
                position:        'bottom',
              })
            }
          />

          <YStack height={16} />

          {/* ── Example 4: Warning toast (bottom, longer duration) ─────────────────
              duration: 3500 gives the user extra time to read a longer warning message.
              Stroke variant on the trigger button visually matches the warning color
              without using a filled background — purely a style choice for the example. */}
          <CustomButton
            title="Warning Toast (Bottom)"
            variant={ButtonVariant.Stroke}
            borderColor={colors.warning}
            textColor={colors.warning}
            width="80%"
            onPress={() =>
              showToast({
                label:           'Check your internet connection.',
                backgroundColor: colors.warning,
                position:        'bottom',
                duration:        3500,
              })
            }
          />

        </YStack>

        {/* Toast is placed outside the center View so it is not constrained by flex layout.
            It uses absolute positioning internally, so placement in the JSX tree doesn't
            affect its visual position — it always floats above everything. */}
        <Toast {...toastProps} />

      </SafeAreaView>
    </SafeAreaProvider>
  );
}