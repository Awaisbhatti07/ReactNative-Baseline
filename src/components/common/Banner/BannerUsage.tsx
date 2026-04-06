import React from "react";
import {
    ScrollView,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeContext";
import { useBanner } from "@/components/common/Banner/BannerContext";
import CustomButton, { ButtonVariant } from '@/components/common/Buttons/Button';

export default function BannerUsage() {
    const { colors } = useTheme();
    const { show } = useBanner();

    return (
        <SafeAreaProvider>
            <SafeAreaView
                style={{ flex: 1, backgroundColor: colors.bgBase }}
            >
                <ScrollView contentContainerStyle={{ justifyContent: "center", alignItems: "center", paddingVertical: 20, gap: 16 }}>

                    {/* ── Example 1: Success ─────────────────────────────────────────────
                        Standard auto-dismiss banner. duration: 4000 means it disappears
                        after 4 seconds and shows a draining progress bar during that time. */}
                    <CustomButton
                        title="Show Success"
                        variant={ButtonVariant.Background}
                        backgroundColor={colors.primary}
                        width="80%"
                        onPress={() =>
                            show({
                                type: 'success',
                                title: 'Success!',
                                message: 'Everything worked perfectly.',
                                duration: 4000,
                            })
                        }
                    />

                    {/* ── Example 2: Info ────────────────────────────────────────────────
                        Same as success but uses the info type — different icon, accent,
                        background, and border color pulled from theme automatically. */}
                    <CustomButton
                        title="Show Info"
                        variant={ButtonVariant.Background}
                        backgroundColor={colors.primary}
                        width="80%"
                        onPress={() =>
                            show({
                                type: 'info',
                                title: 'Info',
                                message: 'This is an informational banner.',
                                duration: 5000,
                            })
                        }
                    />

                    {/* ── Example 3: Warning ─────────────────────────────────────────────
                        Longer duration (6000ms) — useful when the message needs more reading time. */}
                    <CustomButton
                        title="Show Warning"
                        variant={ButtonVariant.Background}
                        backgroundColor={colors.primary}
                        width="80%"
                        onPress={() =>
                            show({
                                type: 'warning',
                                title: 'Warning',
                                message: 'Be careful before continuing.',
                                duration: 6000,
                            })
                        }
                    />

                    {/* ── Example 4: Persistent Error ────────────────────────────────────
                        duration: 0 disables auto-dismiss and hides the progress bar.
                        The banner stays until the user manually taps the close button.
                        Use for critical errors that need deliberate acknowledgement. */}
                    <CustomButton
                        title="Show Persistent Error"
                        variant={ButtonVariant.Background}
                        backgroundColor={colors.primary}
                        width="80%"
                        onPress={() =>
                            show({
                                type: 'error',
                                title: 'Error!',
                                message: 'Something went wrong.',
                                duration: 0,
                            })
                        }
                    />

                    {/* ── Example 5: Action Banner ───────────────────────────────────────
                        actionLabel renders as an inline underlined link at the end of the message.
                        onAction is called when the user taps it. Combine with duration: 0 so
                        the banner stays until the user takes action or manually closes it. */}
                    <CustomButton
                        title="Show Action Banner"
                        variant={ButtonVariant.Background}
                        backgroundColor={colors.primary}
                        width="80%"
                        onPress={() =>
                            show({
                                type: 'error',
                                title: 'Upload Failed',
                                message: 'Tap to retry.',
                                actionLabel: 'Retry',
                                onAction: () => {
                                    console.log('Retry pressed');
                                },
                                duration: 0,
                            })
                        }
                    />

                    {/* ── Example 6: Short Duration ──────────────────────────────────────
                        duration: 1500 makes the banner disappear quickly — suitable for
                        lightweight confirmations that don't need the user's attention for long. */}
                    <CustomButton
                        title="Show Short Duration"
                        variant={ButtonVariant.Background}
                        backgroundColor={colors.primary}
                        width="80%"
                        onPress={() =>
                            show({
                                type: 'success',
                                title: 'Quick Notice',
                                message: 'This disappears in 1.5 seconds.',
                                duration: 1500,
                            })
                        }
                    />

                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}