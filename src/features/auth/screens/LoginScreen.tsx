/**
 * src/features/auth/screens/LoginScreen.tsx
 *
 * Uses React Hook Form + Zod for validation, Tamagui for layout.
 *
 * On success → useLogin sets isLoggedIn = true in Zustand store.
 *              RootNavigator reacts to that and swaps Auth → App automatically.
 */

import React, { useCallback } from 'react';
import {
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { SafeAreaView }          from 'react-native-safe-area-context';
import { useForm, Controller }   from 'react-hook-form';
import { zodResolver }           from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/loginSchema';
import { useLogin }              from '@/features/auth/hooks/useLogin';
import { ErrorAlert, useErrorAlert } from '@/components/common/ErrorAlert/ErrorAlert';
import { LoadingButton }         from '@/components/common/LoadingButton/LoadingButton';
import { useTheme }              from '@/theme/ThemeContext';
import type { AuthScreenProps }  from '@/navigation/types';

type Props = AuthScreenProps<'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { colors, spacing, radius, textStyles } = useTheme();
  const errorAlert = useErrorAlert();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { userName: '', password: '' },
  });

  const { login, isPending, error, reset } = useLogin({
    onSuccess: () => {
      // isLoggedIn is now true in the Zustand store.
      // RootNavigator's conditional rendering swaps Auth → App on its own.
    },
    onError: (err) => errorAlert.show(err.message),
  });

  const onSubmit = useCallback(
    (data: LoginFormValues) => {
      reset();
      login({ userName: data.userName.trim(), password: data.password.trim() });
    },
    [reset, login],
  );

  const handleDismissError = useCallback(() => {
    errorAlert.dismiss();
    reset();
  }, [errorAlert, reset]);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.bgBase }}
      edges={['top', 'bottom']}
    >
      <YStack flex={1} justifyContent="center" paddingHorizontal={spacing.lg}>

        <Text style={[textStyles.h1, { color: colors.textPrimary, marginBottom: spacing.xl }]}>
          Sign In
        </Text>

        {/* Username */}
        <Controller
          control={control}
          name="userName"
          render={({ field: { onChange, onBlur, value } }) => (
            <YStack marginBottom={spacing.md}>
              <TextInput
                style={{
                  height: 52,
                  borderWidth: 1,
                  borderColor: errors.userName ? colors.error : colors.inputBorder,
                  borderRadius: radius.md,
                  color: colors.textPrimary,
                  backgroundColor: colors.bgInput,
                  paddingHorizontal: 16,
                  fontSize: 16,
                }}
                placeholder="Username"
                placeholderTextColor={colors.textPlaceholder}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="username"
                maxLength={100}
                editable={!isPending}
              />
              {errors.userName && (
                <Text style={[textStyles.caption, { color: colors.error, marginTop: 4 }]}>
                  {errors.userName.message}
                </Text>
              )}
            </YStack>
          )}
        />

        {/* Password */}
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <YStack marginBottom={spacing.md}>
              <TextInput
                style={{
                  height: 52,
                  borderWidth: 1,
                  borderColor: errors.password ? colors.error : colors.inputBorder,
                  borderRadius: radius.md,
                  color: colors.textPrimary,
                  backgroundColor: colors.bgInput,
                  paddingHorizontal: 16,
                  fontSize: 16,
                }}
                placeholder="Password"
                placeholderTextColor={colors.textPlaceholder}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry
                autoCorrect={false}
                textContentType="password"
                maxLength={128}
                editable={!isPending}
              />
              {errors.password && (
                <Text style={[textStyles.caption, { color: colors.error, marginTop: 4 }]}>
                  {errors.password.message}
                </Text>
              )}
            </YStack>
          )}
        />

        {/* Inline server error — NO_INTERNET is handled by the global toast */}
        {error && error.type !== 'NO_INTERNET' && (
          <Text style={[textStyles.small, { color: colors.error, marginBottom: spacing.sm, textAlign: 'center' }]}>
            {error.message}
          </Text>
        )}

        <LoadingButton
          title="Sign In"
          isPending={isPending}
          onPress={handleSubmit(onSubmit)}
          style={{ marginTop: 8 }}
        />

        <XStack justifyContent="space-between" marginTop={spacing.lg}>
          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={[textStyles.small, { color: colors.primary }]}>Forgot Password?</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={[textStyles.small, { color: colors.primary }]}>Create Account</Text>
          </TouchableOpacity>
        </XStack>

      </YStack>

      <ErrorAlert
        {...errorAlert}
        onPrimary={handleDismissError}
      />
    </SafeAreaView>
  );
}