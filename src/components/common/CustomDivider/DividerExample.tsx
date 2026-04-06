import React from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Text, YStack } from "tamagui";
import { useTheme } from '@/theme/ThemeContext';
import Divider from "../CustomDivider/Divider";

export default function DividerExample() {
  const { colors, textStyles } = useTheme();

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <YStack flex={1} alignItems="center" justifyContent="flex-start" paddingTop={20}>

          <Text style={[textStyles.h1, { color: colors.error }]}>Hello</Text>

          {/* Plain divider — no props needed, renders a single themed horizontal line */}
          <Divider />

          {/* Text divider — line splits around a centered label.
              All colors fall back to theme tokens automatically. */}
          <Divider text="OR" />

          {/* Explicit color and textColor props passed — useful when the divider sits
              on a non-standard background and the theme tokens don't match.
              textSize overrides the default 13px label font size. */}
          <Divider
            text="Bold Example With Color and Label Size"
            color={colors.divider}
            textColor={colors.dividerText}
            textSize={textStyles.label.fontSize}
          />

          {/* textStyle prop fully overrides the label's text style.
              Useful when you need a specific font family, weight, or letter spacing
              beyond what color and textSize alone can achieve. */}
          <Divider
            text="Bold Example With Style Prop"
            color={colors.divider}
            textColor={colors.dividerText}
            textStyle={[textStyles.label, { color: colors.dividerText }]}
          />

        </YStack>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}