/*
 * CustomAlertPopup
 *
 * A full-screen modal alert with a typed illustration ring (success / error),
 * heading, description, and one or two action buttons. All colors and spacing
 * are pulled from the theme — no color props needed.
 *
 * Usage — single-button success popup:
 *
 * <CustomAlertPopup
 *   visible={visible}
 *   type="success"
 *   heading="Payment Complete"
 *   description="Your payment was processed successfully."
 *   primaryButton={{ label: 'Done', onPress: () => setVisible(false) }}
 * />
 *
 * Usage — two-button error popup with a close icon:
 *
 * <CustomAlertPopup
 *   visible={visible}
 *   type="error"
 *   heading="Upload Failed"
 *   description="Something went wrong. Would you like to try again?"
 *   primaryButton={{ label: 'Retry',  onPress: () => retryUpload() }}
 *   secondaryButton={{ label: 'Cancel', onPress: () => setVisible(false) }}
 *   onClose={() => setVisible(false)}
 * />
 *
 * Notes:
 *   - primaryButton is always rendered as a solid Background button.
 *   - secondaryButton is optional — omit it for a single-button layout.
 *   - onClose is optional — when provided, a ✕ icon appears in the top-right corner.
 *   - Pass the same handler to onClose, secondaryButton.onPress, and/or
 *     primaryButton.onPress depending on which interactions should dismiss the popup.
 */

import React from 'react';
import { Modal, TouchableOpacity, Image } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import CustomButton, { ButtonVariant } from '@/components/common/Buttons/Button';
import { Icons, Images, Fonts, Animations } from '@/assets';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

// Shape for a single button — label shown on the button, onPress called when tapped
export interface PopupButton {
  label: string;
  onPress: () => void;
}

export interface CustomPopupProps {
  // Controls Modal visibility — manage this with a useState boolean in the parent
  visible: boolean;

  // Determines the icon image and the accent ring color around the illustration.
  // 'success' → green ring + success icon, 'error' → red ring + error icon
  type: 'success' | 'error';

  heading: string;
  description: string;

  // Always rendered as a solid filled (Background variant) button — the main CTA
  primaryButton: PopupButton;

  // Optional outline (Stroke variant) button shown below the primary.
  // Omit it to show a single-button layout; provide it for a confirm/cancel pattern.
  secondaryButton?: PopupButton;

  // When provided, a ✕ icon appears in the top-right corner of the card.
  // Typically points to the same handler as secondaryButton.onPress or a dismiss function.
  onClose?: () => void;

  // ── Layout overrides ─────────────────────────────────────────────────────
  /** Max width of the card. Default 380. */
  cardMaxWidth?: number;
  /** Override card background color. Falls back to theme bgCard. */
  cardBackgroundColor?: string;
  /** Override card border radius. Falls back to theme radius.lg. */
  cardBorderRadius?: number;
  /** Override overlay background color. Falls back to theme overlay. */
  overlayColor?: string;

  // ── Illustration ring overrides ──────────────────────────────────────────
  /** Size (width & height) of the ring. Default 96. */
  ringSize?: number;
  /** Ring border width. Default 8. */
  ringBorderWidth?: number;
  /** Override ring background color. Falls back to banner type bg. */
  ringBackgroundColor?: string;
  /** Override ring border color. Falls back to banner type border. */
  ringBorderColor?: string;

  // ── Icon overrides ────────────────────────────────────────────────────────
  /** Size (width & height) of the icon inside the ring. Default 52. */
  iconSize?: number;
  /** Custom icon source. Falls back to success/error icon based on type. */
  iconSource?: import('react-native').ImageSourcePropType;

  // ── Text overrides ────────────────────────────────────────────────────────
  /** Override heading text color. Falls back to textPrimary. */
  headingColor?: string;
  /** Override heading text style. */
  headingStyle?: import('react-native').TextStyle;
  /** Override description text color. Falls back to textSecondary. */
  descriptionColor?: string;
  /** Override description text style. */
  descriptionStyle?: import('react-native').TextStyle;

  // ── Button overrides ──────────────────────────────────────────────────────
  /** Override primary button background color. Falls back to theme primary. */
  primaryButtonColor?: string;
  /** Override primary button text color. Falls back to textOnPrimary. */
  primaryButtonTextColor?: string;
  /** Override secondary button border/text color. Falls back to theme primary. */
  secondaryButtonColor?: string;
  /** Height of both buttons. Default 50. */
  buttonHeight?: number;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

const CustomAlertPopup: React.FC<CustomPopupProps> = ({
  visible,
  type,
  heading,
  description,
  primaryButton,
  secondaryButton,
  onClose,
  cardMaxWidth = 380,
  cardBackgroundColor,
  cardBorderRadius,
  overlayColor,
  ringSize = 96,
  ringBorderWidth = 8,
  ringBackgroundColor,
  ringBorderColor,
  iconSize = 52,
  iconSource,
  headingColor,
  headingStyle,
  descriptionColor,
  descriptionStyle,
  primaryButtonColor,
  primaryButtonTextColor,
  secondaryButtonColor,
  buttonHeight = 50,
}) => {

  const { colors, spacing, radius, textStyles, shadows } = useTheme();

  const isSuccess = type === 'success';

  // Reuse the banner color tokens for the illustration ring so the popup stays
  // visually consistent with banners shown elsewhere in the app
  const ringBg     = ringBackgroundColor ?? (isSuccess ? colors.bannerSuccessBg     : colors.bannerErrorBg);
  const ringBorder = ringBorderColor     ?? (isSuccess ? colors.bannerSuccessBorder : colors.bannerErrorBorder);

  const resolvedPrimaryBg    = primaryButtonColor     ?? colors.primary;
  const resolvedPrimaryText  = primaryButtonTextColor  ?? colors.textOnPrimary;
  const resolvedSecondaryClr = secondaryButtonColor    ?? colors.primary;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <YStack
        flex={1}
        justifyContent="center"
        alignItems="center"
        paddingHorizontal={24}
        backgroundColor={overlayColor ?? colors.overlay}
      >

        <YStack
          width="100%"
          maxWidth={cardMaxWidth}
          alignItems="center"
          backgroundColor={cardBackgroundColor ?? colors.bgCard}
          borderRadius={cardBorderRadius ?? radius.lg}
          paddingVertical={spacing.xxl}
          paddingHorizontal={spacing.lg}
          style={shadows.lg}
        >
          {onClose && (
            <TouchableOpacity
              style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text
                style={[{ fontSize: 16, fontWeight: '600', color: colors.iconSubtle }]}
              >
                ✕
              </Text>
            </TouchableOpacity>
          )}

          <YStack
            width={ringSize}
            height={ringSize}
            borderWidth={ringBorderWidth}
            justifyContent="center"
            alignItems="center"
            marginBottom={20}
            backgroundColor={ringBg}
            borderColor={ringBorder}
            borderRadius={radius.full}
          >
            <Image
              source={iconSource ?? (isSuccess ? Icons.success : Icons.error)}
              style={{ width: iconSize, height: iconSize }}
              resizeMode="contain"
            />
          </YStack>

          <Text
            style={[textStyles.h3, { textAlign: 'center', marginBottom: 10, color: headingColor ?? colors.textPrimary }, headingStyle]}
          >
            {heading}
          </Text>

          <Text
            style={[
              textStyles.small,
              {
                textAlign: 'center',
                lineHeight: 22,
                marginBottom: 28,
                paddingHorizontal: 4,
                color: descriptionColor ?? colors.textSecondary,
              },
              descriptionStyle,
            ]}
          >
            {description}
          </Text>

          <YStack width="100%" gap={spacing.sm}>

            <CustomButton
              title={primaryButton.label}
              variant={ButtonVariant.Background}
              backgroundColor={resolvedPrimaryBg}
              textColor={resolvedPrimaryText}
              width="100%"
              height={buttonHeight}
              onPress={primaryButton.onPress}
            />

            {secondaryButton && (
              <CustomButton
                title={secondaryButton.label}
                variant={ButtonVariant.Stroke}
                borderColor={resolvedSecondaryClr}
                textColor={resolvedSecondaryClr}
                width="100%"
                height={buttonHeight}
                onPress={secondaryButton.onPress}
              />
            )}
          </YStack>
        </YStack>
      </YStack>
    </Modal>
  );
};

export default CustomAlertPopup;