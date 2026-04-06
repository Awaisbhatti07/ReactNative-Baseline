import type { IPostRepository } from '@/domain/repositories/post.repository';
import type { Post, PostList, CommentList } from '@/domain/entities/post.entity';
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';

export class PostRepositoryImpl implements IPostRepository {
  async getAll(limit = 20, skip = 0): Promise<PostList> {
    const response = await StoreManager.get<PostList>(Endpoints.Posts.getAll, {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    });
    return response.data;
  }

  async getById(id: number): Promise<Post> {
    const response = await StoreManager.get<Post>(`${Endpoints.Posts.getAll}/${id}`);
    return response.data;
  }

  async getComments(postId: number): Promise<CommentList> {
    const response = await StoreManager.get<CommentList>(`${Endpoints.Comments.byPost}/${postId}`);
    return response.data;
  }

  async getByUser(userId: number): Promise<PostList> {
    const response = await StoreManager.get<PostList>(`${Endpoints.Posts.getAll}/user/${userId}`);
    return response.data;
  }
}
