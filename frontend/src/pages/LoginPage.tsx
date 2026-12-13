import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { forumApi } from '../api/client';
import { useAuthStore } from '../store/useAuthStore';
import type { AsyncState } from '../types/forum';

export const LoginPage: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authState, setAuthState] = useState<AsyncState<null>>({ status: 'success', data: null });

  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (username.trim().length < 3) {
      setAuthState({ status: 'error', error: 'Имя пользователя должно содержать минимум 3 символа' });
      return;
    }
    if (password.length < 4) {
      setAuthState({ status: 'error', error: 'Пароль должен содержать минимум 4 символа' });
      return;
    }

    setAuthState({ status: 'loading' });
    try {
      const response = isRegister
        ? await forumApi.register(username.trim(), password)
        : await forumApi.login(username.trim(), password);

      setAuth(response.access_token, response.user);
      setAuthState({ status: 'success', data: null });
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Ошибка авторизации';
      setAuthState({ status: 'error', error: message });
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900 text-center">
        {isRegister ? 'Регистрация' : 'Вход на форум'}
      </h1>
      <p className="mt-2 text-center text-xs text-slate-500">
        Демо-аккаунт: <strong>admin</strong> / <strong>admin123</strong>
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Логин</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            placeholder="Введите имя пользователя"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Пароль</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            placeholder="••••••••"
          />
        </div>

        {authState.status === 'error' && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {authState.error}
          </div>
        )}

        <button
          type="submit"
          disabled={authState.status === 'loading'}
          className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          {authState.status === 'loading'
            ? 'Подождите...'
            : isRegister
            ? 'Создать аккаунт'
            : 'Войти'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-600">
        {isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}{' '}
        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister);
            setAuthState({ status: 'success', data: null });
          }}
          className="font-semibold text-indigo-600 hover:underline"
        >
          {isRegister ? 'Войти' : 'Зарегистрироваться'}
        </button>
      </div>
    </div>
  );
};