import React, { useCallback } from 'react';
import { FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useHeaderConfig } from '@/navigation/drawer/HeaderContext';
import { usePosts } from '../hooks/usePosts';
import type { Post } from '@/domain/entities/post.entity';
import type { PostsStackScreenProps } from '@/navigation/types';

type Props = PostsStackScreenProps<'PostList'>;

function PostCard({ item, onPress, colors, spacing, radius }: {
  item: Post;
  onPress: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <YStack
        backgroundColor={colors.bgCard}
        borderRadius={radius.lg}
        padding={spacing.md}
        marginHorizontal={spacing.md}
        marginBottom={spacing.sm}
        gap={spacing.sm}
        borderWidth={1}
        borderColor={colors.border}
      >
        <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary} numberOfLines={2}>
          {item.title}
        </Text>
        <Text fontSize={13} fontFamily="$body" color={colors.textSecondary} numberOfLines={3} lineHeight={20}>
          {item.body}
        </Text>

        <XStack justifyContent="space-between" alignItems="center" marginTop={spacing.xs}>
          <XStack gap={spacing.md}>
            <XStack alignItems="center" gap={4}>
              <Text fontSize={13} color={colors.success}>▲</Text>
              <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>
                {item.reactions.likes}
              </Text>
            </XStack>
            <XStack alignItems="center" gap={4}>
              <Text fontSize={13} color={colors.error}>▼</Text>
              <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>
                {item.reactions.dislikes}
              </Text>
            </XStack>
            <XStack alignItems="center" gap={4}>
              <Text fontSize={12} color={colors.textPlaceholder}>👁</Text>
              <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>
                {item.views}
              </Text>
            </XStack>
          </XStack>

          <XStack gap={spacing.xs} flexWrap="wrap">
            {item.tags.slice(0, 2).map((tag) => (
              <YStack
                key={tag}
                backgroundColor={colors.primary + '12'}
                paddingHorizontal={spacing.xs}
                paddingVertical={2}
                borderRadius={radius.full}
              >
                <Text fontSize={10} fontFamily="$body" color={colors.primary}>#{tag}</Text>
              </YStack>
            ))}
          </XStack>
        </XStack>
      </YStack>
    </TouchableOpacity>
  );
}

export default function PostListScreen({ navigation }: Props) {
  const { colors, spacing, radius } = useTheme();
  useHeaderConfig({ title: 'Posts', showMenuButton: true, rightIcon: 'none' });

  const { data, isLoading, isRefetching, refetch } = usePosts(30, 0);
  const posts = data?.data?.posts ?? [];

  const handlePress = useCallback((post: Post) => {
    navigation.navigate('PostDetail', { postId: post.id });
  }, [navigation]);

  return (
    <ScreenContainer edges={['bottom']}>
      <FlatList
        data={posts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PostCard item={item} onPress={() => handlePress(item)} colors={colors} spacing={spacing} radius={radius} />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        contentContainerStyle={{ paddingTop: spacing.sm, paddingBottom: spacing.lg }}
        ListEmptyComponent={
          !isLoading ? (
            <YStack alignItems="center" paddingTop={60}>
              <Text fontSize={16} fontFamily="$body" color={colors.textPlaceholder}>No posts found</Text>
            </YStack>
          ) : null
        }
      />
    </ScreenContainer>
  );
}
