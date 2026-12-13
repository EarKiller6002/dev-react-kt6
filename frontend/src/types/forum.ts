export interface User {
  id: number;
  username: string;
  role: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Post {
  id: number;
  content: string;
  created_at: string;
  author: User;
}

export interface ThreadSummary {
  id: number;
  title: string;
  category: string;
  created_at: string;
  author: User;
  posts_count: number;
}

export interface ThreadDetail {
  id: number;
  title: string;
  content: string;
  category: string;
  created_at: string;
  author: User;
  posts: Post[];
}

export interface CreateThreadPayload {
  title: string;
  content: string;
  category: string;
}

export interface CreatePostPayload {
  content: string;
}

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T };