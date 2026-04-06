import { useGet } from '@/network/hooks/useApi';
import type { PostList } from '@/domain/entities/post.entity';
import { Endpoints } from '@/constants/endpoints';

export function usePosts(limit = 20, skip = 0) {
  return useGet<PostList>({
    queryKey: ['posts', limit, skip],
    endpoint: Endpoints.Posts.getAll,
    options: {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    },
  });
}
