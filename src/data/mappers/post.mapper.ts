import type { Post, PostList, CommentList } from '@/domain/entities/post.entity';

export function mapPost(dto: Post): Post {
  return dto;
}

export function mapPostList(dto: PostList): PostList {
  return dto;
}

export function mapCommentList(dto: CommentList): CommentList {
  return dto;
}
