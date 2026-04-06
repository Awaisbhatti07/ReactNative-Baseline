import React from 'react';
import { ScrollView, ActivityIndicator } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { usePostDetail, usePostComments } from '../hooks/usePostDetail';
import type { PostsStackScreenProps } from '@/navigation/types';
import type { Comment } from '@/domain/entities/post.entity';

type Props = PostsStackScreenProps<'PostDetail'>;

function CommentCard({ comment, colors, spacing, radius }: {
  comment: Comment;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  return (
    <YStack
      backgroundColor={colors.bgHighlight}
      borderRadius={radius.md}
      padding={spacing.sm}
      gap={4}
    >
      <XStack justifyContent="space-between" alignItems="center">
        <Text fontSize={13} fontFamily="$heading" color={colors.textPrimary}>
          {comment.user.fullName}
        </Text>
        <XStack alignItems="center" gap={4}>
          <Text fontSize={12} color={colors.primary}>♥</Text>
          <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>{comment.likes}</Text>
        </XStack>
      </XStack>
      <Text fontSize={12} fontFamily="$body" color={colors.textPlaceholder}>
        @{comment.user.username}
      </Text>
      <Text fontSize={13} fontFamily="$body" color={colors.textSecondary} lineHeight={20}>
        {comment.body}
      </Text>
    </YStack>
  );
}

export default function PostDetailScreen({ route }: Props) {
  const { colors, spacing, radius } = useTheme();
  const { postId } = route.params;
  const { data: postData, isLoading: postLoading } = usePostDetail(postId);
  const { data: commentsData, isLoading: commentsLoading } = usePostComments(postId);

  const post = postData?.data;
  const comments = commentsData?.data?.comments ?? [];

  if (postLoading || !post) {
    return (
      <ScreenContainer edges={['top', 'bottom']}>
        <YStack flex={1} justifyContent="center" alignItems="center">
          <ActivityIndicator size="large" color={colors.primary} />
        </YStack>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.md }}>
        {/* Post content */}
        <YStack
          backgroundColor={colors.bgCard}
          borderRadius={radius.lg}
          padding={spacing.lg}
          gap={spacing.md}
          borderWidth={1}
          borderColor={colors.border}
        >
          <Text fontSize={22} fontFamily="$heading" color={colors.textPrimary}>
            {post.title}
          </Text>
          <Text fontSize={15} fontFamily="$body" color={colors.textSecondary} lineHeight={24}>
            {post.body}
          </Text>

          <XStack gap={spacing.md} alignItems="center">
            <XStack alignItems="center" gap={4}>
              <Text fontSize={14} color={colors.success}>▲</Text>
              <Text fontSize={13} fontFamily="$body" color={colors.textPrimary}>{post.reactions.likes}</Text>
            </XStack>
            <XStack alignItems="center" gap={4}>
              <Text fontSize={14} color={colors.error}>▼</Text>
              <Text fontSize={13} fontFamily="$body" color={colors.textPrimary}>{post.reactions.dislikes}</Text>
            </XStack>
            <XStack alignItems="center" gap={4}>
              <Text fontSize={13} color={colors.textPlaceholder}>👁</Text>
              <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>{post.views} views</Text>
            </XStack>
          </XStack>

          <XStack flexWrap="wrap" gap={spacing.xs}>
            {post.tags.map((tag) => (
              <YStack key={tag} backgroundColor={colors.primary + '15'} paddingHorizontal={spacing.sm} paddingVertical={4} borderRadius={radius.full}>
                <Text fontSize={12} fontFamily="$body" color={colors.primary}>#{tag}</Text>
              </YStack>
            ))}
          </XStack>
        </YStack>

        {/* Comments */}
        <YStack marginTop={spacing.lg} gap={spacing.sm}>
          <Text fontSize={18} fontFamily="$heading" color={colors.textPrimary}>
            Comments ({comments.length})
          </Text>
          {commentsLoading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : comments.length > 0 ? (
            comments.map((comment) => (
              <CommentCard key={comment.id} comment={comment} colors={colors} spacing={spacing} radius={radius} />
            ))
          ) : (
            <Text fontSize={14} fontFamily="$body" color={colors.textPlaceholder}>
              No comments yet
            </Text>
          )}
        </YStack>

        <YStack height={spacing.xl} />
      </ScrollView>
    </ScreenContainer>
  );
}
