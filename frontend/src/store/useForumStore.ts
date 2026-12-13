import { create } from 'zustand';
import type { AsyncState, ThreadSummary } from '../types/forum';
import { forumApi } from '../api/client';

interface ForumState {
  threadsState: AsyncState<ThreadSummary[]>;
  selectedCategory: string;
  searchQuery: string;
  setCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  fetchThreads: () => Promise<void>;
}

export const useForumStore = create<ForumState>((set, get) => ({
  threadsState: { status: 'loading' },
  selectedCategory: 'Все',
  searchQuery: '',

  setCategory: (category) => {
    set({ selectedCategory: category });
    get().fetchThreads();
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
    get().fetchThreads();
  },

  fetchThreads: async () => {
    set({ threadsState: { status: 'loading' } });
    try {
      const { selectedCategory, searchQuery } = get();
      const data = await forumApi.getThreads(selectedCategory, searchQuery);
      set({ threadsState: { status: 'success', data } });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Ошибка загрузки списка тем';
      set({ threadsState: { status: 'error', error: message } });
    }
  },
}));