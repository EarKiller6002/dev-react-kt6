import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import type { AsyncState, ThreadDetail } from '../types/forum';
import { forumApi } from '../api/client';
import { AsyncStateRenderer } from '../components/AsyncStateRenderer';
import { useAuthStore } from '../store/useAuthStore';

export const ThreadDetailPage: React.FC = () => {
  const { threadId } = useParams<{ threadId: string }>();
  const token = useAuthStore((state) => state.token);

  const [state, setState] = useState<AsyncState<ThreadDetail>>({ status: 'loading' });
  const [replyContent, setReplyContent] = useState('');
  const [submitState, setSubmitState] = useState<AsyncState<null>>({ status: 'success', data: null });

  const loadThread = useCallback(async () => {
    const numericId = Number(threadId);
    if (!threadId || Number.isNaN(numericId)) {
      setState({ status: 'error', error: 'Некорректный идентификатор темы' });
      return;
    }

    setState({ status: 'loading' });
    try {
      const data = await forumApi.getThreadById(numericId);
      setState({ status: 'success', data });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось загрузить тему';
      setState({ status: 'error', error: message });
    }
  }, [threadId]);

  useEffect(() => {
    loadThread();
  }, [loadThread]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || state.status !== 'success') return;

    setSubmitState({ status: 'loading' });
    try {
      const newPost = await forumApi.createPost(state.data.id, { content: replyContent });
      setState({
        status: 'success',
        data: {
          ...state.data,
          posts: [...state.data.posts, newPost],
        },
      });
      setReplyContent('');
      setSubmitState({ status: 'success', data: null });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Ошибка отправки ответа';
      setSubmitState({ status: 'error', error: message });
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" />
        <span>Назад к списку тем</span>
      </Link>

      <AsyncStateRenderer state={state} onRetry={loadThread}>
        {(thread) => (
          <div className="space-y-6">
            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {thread.category}
                </span>
                <span className="text-xs text-slate-500">
                  Автор: <strong>{thread.author.username}</strong> •{' '}
                  {new Date(thread.created_at).toLocaleString('ru-RU')}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{thread.title}</h1>
              <p className="mt-4 whitespace-pre-line text-slate-700 leading-relaxed">{thread.content}</p>
            </article>

            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-800">
                Ответы ({thread.posts.length})
              </h2>

              {thread.posts.map((post) => (
                <div key={post.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">{post.author.username}</span>
                    <span>{new Date(post.created_at).toLocaleString('ru-RU')}</span>
                  </div>
                  <p className="whitespace-pre-line text-sm text-slate-700">{post.content}</p>
                </div>
              ))}

              {token ? (
                <form onSubmit={handleReplySubmit} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <textarea
                    rows={3}
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Напишите ваш ответ..."
                    className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none"
                    required
                  />
                  {submitState.status === 'error' && (
                    <p className="text-xs text-red-600">{submitState.error}</p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={submitState.status === 'loading'}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      <span>{submitState.status === 'loading' ? 'Отправка...' : 'Отправить'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-center text-sm text-slate-600">
                  Чтобы оставить комментарий, необходимо{' '}
                  <Link to="/login" className="font-semibold text-indigo-600 underline">
                    войти в аккаунт
                  </Link>
                  .
                </div>
              )}
            </section>
          </div>
        )}
      </AsyncStateRenderer>
    </div>
  );
};