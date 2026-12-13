import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { MessageSquare, PlusCircle, LogOut, LogIn, User as UserIcon } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const Layout: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
            <MessageSquare className="h-6 w-6" />
            <span>Indie-Talkie Forum Engine</span>
          </Link>

          <nav className="flex items-center gap-4">
            <Link
              to="/threads/new"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Создать тему</span>
            </Link>

            {user ? (
              <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <UserIcon className="h-4 w-4 text-slate-400" />
                  {user.username}
                </span>
                <button
                  onClick={handleLogout}
                  title="Выйти"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600 transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
              >
                <LogIn className="h-4 w-4" />
                <span>Войти</span>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Indie-Talkie Forum Engine Boilerplate • React + TypeScript + FastAPI
      </footer>
    </div>
  );
};