import React from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { YStack } from "tamagui";
import { useTheme } from '@/theme/ThemeContext';
import GenericSegmentedControl from "./GenericSegmentedControl";

export default function SegmentControlExample() {

    const { colors } = useTheme();

    return (
        <SafeAreaProvider>
            <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
                <YStack flex={1} alignItems="center" justifyContent="flex-start" paddingTop={20}>

                    {/* 3-segment control with a pre-selected middle tab and fixed width */}
                    <GenericSegmentedControl
                        data={[
                            { label: "All",    value: "all"    },
                            { label: "Active", value: "active" },
                            { label: "Done",   value: "done"   },
                        ]}
                        initialIndex={1}
                        onChange={(item, index) =>
                            console.log("Selected:", item, index)
                        }
                        width={320}
                        backgroundColor={colors.bgNormal}
                        activeBackgroundColor={colors.primaryLight}
                        activeTextColor={colors.segmentActiveText}
                        inactiveTextColor={colors.segmentInactiveText}
                        borderRadius={8}
                        padding={3}
                        textStyle={{ fontSize: 16 }}
                    />

                </YStack>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}