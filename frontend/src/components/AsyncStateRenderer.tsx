import React from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import type { AsyncState } from '../types/forum';

interface AsyncStateRendererProps<T> {
  state: AsyncState<T>;
  onRetry?: () => void;
  children: (data: T) => React.ReactNode;
}

export function AsyncStateRenderer<T>({ state, onRetry, children }: AsyncStateRendererProps<T>) {
  if (state.status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-2" />
        <p className="text-sm font-medium">Загрузка данных...</p>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-red-500 mb-2" />
        <h3 className="text-sm font-semibold text-red-800">Произошла ошибка</h3>
        <p className="mt-1 text-sm text-red-600">{state.error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition"
          >
            Повторить попытку
          </button>
        )}
      </div>
    );
  }

  return <>{children(state.data)}</>;
}