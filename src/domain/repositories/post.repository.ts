import type { Post, PostList, CommentList } from '../entities/post.entity';

export interface IPostRepository {
  getAll(limit?: number, skip?: number): Promise<PostList>;
  getById(id: number): Promise<Post>;
  getComments(postId: number): Promise<CommentList>;
  getByUser(userId: number): Promise<PostList>;
}
