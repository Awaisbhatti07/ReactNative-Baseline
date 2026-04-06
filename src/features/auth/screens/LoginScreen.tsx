import React, { useCallback } from 'react';
import { ScrollView, Alert } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { LoadingButton } from '@/components/common/LoadingButton/LoadingButton';
import { loginSchema, type LoginFormValues } from '../schemas/loginSchema';
import { useLogin } from '../hooks/useLogin';
import CustomTextField from '@/components/common/TextField/TextField/CustomTextField';

export default function LoginScreen() {
  const { colors, spacing, radius } = useTheme();
  const loginMutation = useLogin();

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: 'emilys', password: 'emilyspass' },
  });

  const onSubmit = useCallback((values: LoginFormValues) => {
    loginMutation.mutate(values, {
      onError: (error) => {
        const msg = (error as { message?: string })?.message ?? 'Login failed.';
        Alert.alert('Login Failed', msg);
      },
    });
  }, [loginMutation]);

  return (
    <ScreenContainer edges={['top', 'bottom']} keyboardAvoiding>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.lg }}
        keyboardShouldPersistTaps="handled"
      >
        <YStack alignItems="center" marginBottom={spacing.xl}>
          <Text fontSize={36} fontFamily="$heading" color={colors.primary}>
            DummyJSON
          </Text>
          <Text fontSize={14} fontFamily="$body" color={colors.textSecondary} marginTop={4}>
            Sign in to explore the demo
          </Text>
        </YStack>

        <YStack
          backgroundColor={colors.bgCard}
          borderRadius={radius.lg}
          padding={spacing.lg}
          gap={spacing.md}
          shadowColor={colors.border}
          shadowOffset={{ width: 0, height: 2 }}
          shadowOpacity={0.1}
          shadowRadius={8}
          elevation={4}
        >
          <Text fontSize={22} fontFamily="$heading" color={colors.textPrimary}>
            Welcome back
          </Text>
          <Text fontSize={13} fontFamily="$body" color={colors.textSecondary} marginBottom={spacing.sm}>
            Use any credentials from dummyjson.com/users
          </Text>

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <CustomTextField
                label="Username"
                placeholder="e.g. emilys"
                value={value}
                onChangeText={onChange}
                error={!!errors.username}
                errorText={errors.username?.message}
                autoCapitalize="none"
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <CustomTextField
                label="Password"
                placeholder="Enter password"
                value={value}
                onChangeText={onChange}
                error={!!errors.password}
                errorText={errors.password?.message}
                secureTextEntry
              />
            )}
          />

          <YStack marginTop={spacing.sm}>
            <LoadingButton
              title="Sign In"
              onPress={handleSubmit(onSubmit)}
              isPending={loginMutation.isPending}
            />
          </YStack>

          <XStack
            backgroundColor={colors.bgHighlight}
            borderRadius={radius.md}
            padding={spacing.sm}
            marginTop={spacing.xs}
          >
            <Text fontSize={12} fontFamily="$body" color={colors.textPlaceholder}>
              Hint: username "emilys" / password "emilyspass"
            </Text>
          </XStack>
        </YStack>
      </ScrollView>
    </ScreenContainer>
  );
}
