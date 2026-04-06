import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import CustomButton, { ButtonVariant } from '@/components/common/Buttons/Button';
import CustomAlertPopup from "../CustomAlertPopup/CustomAlertPopup";

export default function CustomAlertPopupExample() {
  const { colors } = useTheme();

  // Each popup is controlled independently so both can be opened without affecting each other
  const [successVisible, setSuccessVisible] = useState(false);
  const [errorVisible, setErrorVisible]     = useState(false);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <YStack flex={1} justifyContent="center" alignItems="center">

          {/* Trigger button for the success popup — uses green background to hint at the type */}
          <CustomButton
            title="Show Success Popup"
            variant={ButtonVariant.Background}
            backgroundColor={colors.success}
            textColor={colors.textOnPrimary}
            width="80%"
            onPress={() => setSuccessVisible(true)}
          />

          <YStack height={16} />

          {/* Trigger button for the error popup — uses red background to hint at the type */}
          <CustomButton
            title="Show Error Popup"
            variant={ButtonVariant.Background}
            backgroundColor={colors.error}
            textColor={colors.textOnPrimary}
            width="80%"
            onPress={() => setErrorVisible(true)}
          />
        </YStack>

        {/* ── Example 1: Success popup ────────────────────────────────────────────
            Two-button layout — primaryButton is the main CTA, secondaryButton is
            the cancel/dismiss option. Both close the popup via setSuccessVisible(false).
            onClose shows a ✕ icon in the top-right corner as an additional dismiss path. */}
        <CustomAlertPopup
          visible={successVisible}
          type="success"
          heading="Lorem Ipsum Dolor Sit Amet"
          description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris."
          primaryButton={{
            label:   'Lorem Primary',
            onPress: () => setSuccessVisible(false),
          }}
          secondaryButton={{
            label:   'Lorem Secondary',
            onPress: () => setSuccessVisible(false),
          }}
          onClose={() => setSuccessVisible(false)}
        />

        {/* ── Example 2: Error popup ──────────────────────────────────────────────
            Single-button layout — secondaryButton is omitted so only the primary CTA
            is shown. onClose still provides the ✕ corner button as an exit path.
            Use this pattern when the only meaningful action is to acknowledge the error. */}
        <CustomAlertPopup
          visible={errorVisible}
          type="error"
          heading="Lorem Ipsum Error"
          description="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
          primaryButton={{
            label:   'Lorem Action',
            onPress: () => setErrorVisible(false),
          }}
          onClose={() => setErrorVisible(false)}
        />

      </SafeAreaView>
    </SafeAreaProvider>
  );
}