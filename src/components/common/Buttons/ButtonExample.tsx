import React from "react";
import {
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { YStack } from "tamagui";
import { useTheme } from '@/theme/ThemeContext';
import CustomButton, { ButtonVariant } from "./Button";

export default function ButtonExample() {

    const { colors } = useTheme();

    return (
        <SafeAreaProvider>
            <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                >
                    <ScrollView contentContainerStyle={{ justifyContent: "center", alignItems: "center", paddingVertical: 20 }}>

                        {/* Solid filled button — default primary CTA */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                title="Background Button"
                                variant={ButtonVariant.Background}
                                backgroundColor={colors.primary}
                                width="80%"
                                onPress={() => console.log("Background pressed")}
                            />
                        </YStack>

                        {/* Text-only button with no background — good for secondary actions */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                title="Plain Button"
                                variant={ButtonVariant.Plain}
                                textColor={colors.primaryLight}
                                width={180}
                                height={40}
                                onPress={() => console.log("Plain pressed")}
                            />
                        </YStack>

                        {/* Transparent background with a visible border — outlined style */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                title="Stroke Button"
                                variant={ButtonVariant.Stroke}
                                borderColor={colors.primaryDark}
                                textColor={colors.primaryDark}
                                width="70%"
                                onPress={() => console.log("Stroke pressed")}
                            />
                        </YStack>

                        {/* Looks like a tappable link — text with an underline decoration */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                title="Underline Button"
                                variant={ButtonVariant.Underline}
                                textColor={colors.warning}
                                underlineColor={colors.warning}
                                width={200}
                                height={40}
                                onPress={() => console.log("Underline pressed")}
                            />
                        </YStack>

                        {/* Visually dimmed and non-interactive — use when the action is unavailable */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                title="Disabled Button"
                                disabled
                                backgroundColor={colors.primary}
                                width="80%"
                            />
                        </YStack>

                        {/* Circular icon button — mainImageSource fills the round container */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                variant={ButtonVariant.CircularImage}
                                mainImageSource={{
                                    uri: "https://img.icons8.com/color/48/000000/react-native.png",
                                }}
                                width={80}
                                height={80}
                                backgroundColor={colors.icon}
                            />
                        </YStack>

                        {/* ImageContent with icons on both sides — title stays centered between them */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                variant={ButtonVariant.ImageContent}
                                title="Button"
                                leftImageSource={{
                                    uri: "https://img.icons8.com/color/48/000000/react-native.png",
                                }}
                                rightImageSource={{
                                    uri: "https://img.icons8.com/color/48/000000/javascript.png",
                                }}
                                width={250}
                                height={50}
                                backgroundColor={colors.icon}
                                textColor={colors.textOnPrimary}
                            />
                        </YStack>

                        {/* ImageContent with a left icon only — right side is auto-padded for balance */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                variant={ButtonVariant.ImageContent}
                                title="Left Only"
                                leftImageSource={{
                                    uri: "https://img.icons8.com/color/48/000000/react-native.png",
                                }}
                                width={200}
                                height={50}
                                backgroundColor={colors.icon}
                                textColor={colors.textOnPrimary}
                            />
                        </YStack>

                        {/* ImageContent with a right icon only — left side is auto-padded for balance */}
                        <YStack marginVertical={8} width="100%" alignItems="center">
                            <CustomButton
                                variant={ButtonVariant.ImageContent}
                                title="Right Only"
                                rightImageSource={{
                                    uri: "https://img.icons8.com/color/48/000000/javascript.png",
                                }}
                                width={200}
                                height={50}
                                backgroundColor={colors.icon}
                                textColor={colors.textOnPrimary}
                            />
                        </YStack>

                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}