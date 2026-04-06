import React, { useCallback } from 'react';
import { FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useHeaderConfig } from '@/navigation/drawer/HeaderContext';
import { useTodos, useToggleTodo } from '../hooks/useTodos';
import type { Todo } from '@/domain/entities/todo.entity';
import type { TodosStackScreenProps } from '@/navigation/types';

type Props = TodosStackScreenProps<'TodoList'>;

function TodoItem({ item, onToggle, colors, spacing, radius }: {
  item: Todo;
  onToggle: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  return (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.7}>
      <XStack
        backgroundColor={colors.bgCard}
        borderRadius={radius.md}
        padding={spacing.md}
        marginHorizontal={spacing.md}
        marginBottom={spacing.xs}
        alignItems="center"
        gap={spacing.sm}
        borderWidth={1}
        borderColor={item.completed ? colors.success + '40' : colors.border}
      >
        <YStack
          width={24}
          height={24}
          borderRadius={12}
          borderWidth={2}
          borderColor={item.completed ? colors.success : colors.textPlaceholder}
          backgroundColor={item.completed ? colors.success : 'transparent'}
          justifyContent="center"
          alignItems="center"
        >
          {item.completed && (
            <Text fontSize={14} color={colors.bgCard}>✓</Text>
          )}
        </YStack>
        <Text
          flex={1}
          fontSize={14}
          fontFamily="$body"
          color={item.completed ? colors.textPlaceholder : colors.textPrimary}
          textDecorationLine={item.completed ? 'line-through' : 'none'}
        >
          {item.todo}
        </Text>
      </XStack>
    </TouchableOpacity>
  );
}

export default function TodoListScreen(_props: Props) {
  const { colors, spacing, radius } = useTheme();
  useHeaderConfig({ title: 'Todos', showMenuButton: true, rightIcon: 'none' });

  const { data, isLoading, isRefetching, refetch } = useTodos(30, 0);
  const toggleMutation = useToggleTodo();
  const todos = data?.data?.todos ?? [];

  const completedCount = todos.filter((t) => t.completed).length;

  const handleToggle = useCallback((todo: Todo) => {
    toggleMutation.mutate({ id: todo.id, completed: !todo.completed });
  }, [toggleMutation]);

  return (
    <ScreenContainer edges={['bottom']}>
      <YStack paddingHorizontal={spacing.md} paddingVertical={spacing.sm}>
        <XStack justifyContent="space-between" alignItems="center">
          <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>
            {completedCount}/{todos.length} completed
          </Text>
          <YStack
            backgroundColor={completedCount === todos.length && todos.length > 0 ? colors.success + '20' : colors.primary + '15'}
            paddingHorizontal={spacing.sm}
            paddingVertical={4}
            borderRadius={radius.full}
          >
            <Text fontSize={12} fontFamily="$heading" color={completedCount === todos.length && todos.length > 0 ? colors.success : colors.primary}>
              {todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0}%
            </Text>
          </YStack>
        </XStack>
      </YStack>

      <FlatList
        data={todos}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TodoItem item={item} onToggle={() => handleToggle(item)} colors={colors} spacing={spacing} radius={radius} />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        contentContainerStyle={{ paddingBottom: spacing.lg }}
        ListEmptyComponent={
          !isLoading ? (
            <YStack alignItems="center" paddingTop={60}>
              <Text fontSize={16} fontFamily="$body" color={colors.textPlaceholder}>No todos found</Text>
            </YStack>
          ) : null
        }
      />
    </ScreenContainer>
  );
}
