export interface Post {
  id: number;
  title: string;
  body: string;
  tags: string[];
  reactions: PostReactions;
  views: number;
  userId: number;
}

export interface PostReactions {
  likes: number;
  dislikes: number;
}

export interface PostList {
  posts: Post[];
  total: number;
  skip: number;
  limit: number;
}

export interface Comment {
  id: number;
  body: string;
  postId: number;
  likes: number;
  user: CommentUser;
}

export interface CommentUser {
  id: number;
  username: string;
  fullName: string;
}

export interface CommentList {
  comments: Comment[];
  total: number;
  skip: number;
  limit: number;
}
