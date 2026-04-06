import { useGet } from '@/network/hooks/useApi';
import type { Post } from '@/domain/entities/post.entity';
import type { CommentList } from '@/domain/entities/post.entity';
import { Endpoints } from '@/constants/endpoints';

export function usePostDetail(id: number) {
  return useGet<Post>({
    queryKey: ['post', id],
    endpoint: `${Endpoints.Posts.getAll}/${id}`,
    queryOptions: { enabled: id > 0 },
  });
}

export function usePostComments(postId: number) {
  return useGet<CommentList>({
    queryKey: ['comments', postId],
    endpoint: `${Endpoints.Comments.byPost}/${postId}`,
    queryOptions: { enabled: postId > 0 },
  });
}
