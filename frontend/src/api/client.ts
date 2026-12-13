import axios, { AxiosError } from 'axios';
import type {
  AuthResponse,
  CreatePostPayload,
  CreateThreadPayload,
  Post,
  ThreadDetail,
  ThreadSummary,
} from '../types/forum';
import { useAuthStore } from '../store/useAuthStore';

export const apiClient = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ detail?: string }>) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    const detail = error.response?.data?.detail || error.message || 'Неизвестная ошибка сервера';
    return Promise.reject(new Error(detail));
  }
);

export const forumApi = {
  login: async (username: string, password: string): Promise<AuthResponse> => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    const { data } = await apiClient.post<AuthResponse>('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return data;
  },

  register: async (username: string, password: string): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', { username, password });
    return data;
  },

  getThreads: async (category?: string, search?: string): Promise<ThreadSummary[]> => {
    const params: Record<string, string> = {};
    if (category && category !== 'Все') params.category = category;
    if (search && search.trim() !== '') params.search = search.trim();
    const { data } = await apiClient.get<ThreadSummary[]>('/threads', { params });
    return data;
  },

  getThreadById: async (id: number): Promise<ThreadDetail> => {
    const { data } = await apiClient.get<ThreadDetail>(`/threads/${id}`);
    return data;
  },

  createThread: async (payload: CreateThreadPayload): Promise<ThreadDetail> => {
    const { data } = await apiClient.post<ThreadDetail>('/threads', payload);
    return data;
  },

  createPost: async (threadId: number, payload: CreatePostPayload): Promise<Post> => {
    const { data } = await apiClient.post<Post>(`/threads/${threadId}/posts`, payload);
    return data;
  },
};