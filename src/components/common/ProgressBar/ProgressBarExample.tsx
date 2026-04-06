import React, { useState, useEffect } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ProgressBar } from './ProgressBar';
import CustomButton, { ButtonVariant } from '@/components/common/Buttons/Button';

export default function ProgressBarExample() {
  const { colors, textStyles, spacing } = useTheme();

  const [progress, setProgress] = useState(0.3);

  // Animate progress for the live demo
  const [liveProgress, setLiveProgress] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setLiveProgress(prev => {
        if (prev >= 1) {
          setRunning(false);
          return 0;
        }
        return Math.min(prev + 0.02, 1);
      });
    }, 50);
    return () => clearInterval(interval);
  }, [running]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>ProgressBar</Text>

          {/* ── Basic ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Basic ({Math.round(progress * 100)}%)</Text>
          <ProgressBar progress={progress} />
          <CustomButton
            title="Increase"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width={150}
            onPress={() => setProgress(prev => Math.min(prev + 0.1, 1))}
          />

          {/* ── Indeterminate ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Indeterminate</Text>
          <ProgressBar indeterminate />

          {/* ── Live animated ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>
            Live Demo ({Math.round(liveProgress * 100)}%)
          </Text>
          <ProgressBar progress={liveProgress} animationDuration={50} />
          <CustomButton
            title={running ? 'Running...' : 'Start'}
            variant={ButtonVariant.Background}
            backgroundColor={running ? colors.textSecondary : colors.success}
            width={150}
            onPress={() => { setLiveProgress(0); setRunning(true); }}
          />

          {/* ── Custom colors ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Custom Colors</Text>
          <YStack gap={spacing.md}>
            <ProgressBar progress={0.7} fillColor={colors.success} />
            <ProgressBar progress={0.4} fillColor={colors.warning} />
            <ProgressBar progress={0.9} fillColor={colors.error} />
            <ProgressBar progress={0.5} fillColor={colors.info} />
          </YStack>

          {/* ── Heights ───────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Heights</Text>
          <YStack gap={spacing.md}>
            <ProgressBar progress={0.6} height={3} />
            <ProgressBar progress={0.6} height={6} />
            <ProgressBar progress={0.6} height={12} />
            <ProgressBar progress={0.6} height={20} borderRadius={4} />
          </YStack>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
