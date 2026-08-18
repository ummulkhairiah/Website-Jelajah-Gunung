'use client';

import { useAuth } from './AuthProvider';

export default function AppHeader() {
  const { user, isAdmin, loading, logout } = useAuth();

  return (
    <header className="bg-emerald-800 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🏔️</span>
          <a href="/" className="font-extrabold text-xl tracking-tight hover:text-emerald-200 transition-colors">
            Jelajah Gunung
          </a>
        </div>

        <nav className="flex flex-wrap items-center gap-3 text-sm">
          <a href="/" className="hover:text-emerald-200 transition-colors font-medium">Beranda</a>

          {isAdmin && (
            <a href="/tambah" className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg font-semibold transition-colors">
              + Tambah Gunung
            </a>
          )}

          {!loading && !user && (
            <>
              <a href="/login" className="hover:text-emerald-200 transition-colors font-medium">Masuk</a>
              <a href="/register" className="bg-white text-emerald-800 hover:bg-emerald-50 px-3 py-1.5 rounded-lg font-semibold transition-colors">
                Daftar
              </a>
            </>
          )}

          {!loading && user && (
            <>
              <div className="bg-emerald-900/50 px-3 py-1.5 rounded-lg flex items-center gap-2">
                <span className="font-semibold">{user.name}</span>
                <span className="text-[11px] uppercase tracking-wider bg-emerald-600/70 px-2 py-0.5 rounded-full">
                  {user.role === 'admin' ? 'Admin' : 'Pendaki'}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="border border-emerald-500/40 hover:bg-emerald-700 px-3 py-1.5 rounded-lg font-semibold transition-colors"
              >
                Keluar
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}