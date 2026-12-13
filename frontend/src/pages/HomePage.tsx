import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Search, Clock } from 'lucide-react';
import { useForumStore } from '../store/useForumStore';
import { AsyncStateRenderer } from '../components/AsyncStateRenderer';

const CATEGORIES = ['Все', 'Объявления', 'Разработка', 'Общее', 'Вопросы'];

export const HomePage: React.FC = () => {
  const {
    threadsState,
    selectedCategory,
    searchQuery,
    setCategory,
    setSearchQuery,
    fetchThreads,
  } = useForumStore();

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по темам..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <AsyncStateRenderer state={threadsState} onRetry={fetchThreads}>
        {(threads) =>
          threads.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
              Темы по вашему запросу не найдены.
            </div>
          ) : (
            <div className="space-y-3">
              {threads.map((thread) => (
                <Link
                  key={thread.id}
                  to={`/threads/${thread.id}`}
                  className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-indigo-300 hover:shadow transition"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 mb-2">
                        {thread.category}
                      </span>
                      <h2 className="text-lg font-semibold text-slate-900">{thread.title}</h2>
                      <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                        <span>Автор: {thread.author.username}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(thread.created_at).toLocaleDateString('ru-RU')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
                      <MessageCircle className="h-4 w-4 text-slate-500" />
                      <span>{thread.posts_count}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )
        }
      </AsyncStateRenderer>
    </div>
  );
};