'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LogIn, KeyRound } from 'lucide-react';
import { useAuth } from '../../components/AuthProvider';

export default function LoginPage({ searchParams }) {
  const router = useRouter();
  const { login, resetPassword } = useAuth();
  const nextPath = searchParams?.next || '/';

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Lupa kata sandi flow
  const [isResetMode, setIsResetMode] = useState(false);
  const [resetData, setResetData] = useState({ email: '', newPassword: '', confirmPassword: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await login(formData);
      router.push(nextPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (event) => {
    event.preventDefault();
    if (resetData.newPassword !== resetData.confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await resetPassword({
        email: resetData.email,
        newPassword: resetData.newPassword
      });
      setSuccess('Password berhasil diperbarui! Silakan masuk menggunakan password baru.');
      // Pre-fill login email and clear password
      setFormData((prev) => ({ ...prev, email: resetData.email, password: '' }));
      setResetData({ email: '', newPassword: '', confirmPassword: '' });
      setIsResetMode(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleResetMode = () => {
    setError('');
    setSuccess('');
    setResetData({
      email: formData.email,
      newPassword: '',
      confirmPassword: ''
    });
    setIsResetMode(true);
  };

  return (
    <div className="max-w-md mx-auto">
      <a href="/" className="inline-flex items-center space-x-2 text-slate-600 hover:text-emerald-700 font-semibold text-sm transition-colors mb-6">
        <ArrowLeft size={16} />
        <span>Kembali ke Beranda</span>
      </a>

      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 md:p-8">
        {isResetMode ? (
          <>
            <div className="border-b border-slate-100 pb-4 mb-6">
              <h1 className="text-2xl font-extrabold text-slate-800">Reset Kata Sandi</h1>
              <p className="text-slate-500 text-sm mt-1">Masukkan email terdaftar Anda dan password baru.</p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleResetSubmit} className="space-y-5">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                  value={resetData.email}
                  onChange={(e) => setResetData((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>

              <div>
                <label htmlFor="new-password" className="block text-sm font-bold text-slate-700 mb-2">Password Baru</label>
                <input
                  id="new-password"
                  type="password"
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                  value={resetData.newPassword}
                  onChange={(e) => setResetData((prev) => ({ ...prev, newPassword: e.target.value }))}
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-bold text-slate-700 mb-2">Konfirmasi Password Baru</label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                  value={resetData.confirmPassword}
                  onChange={(e) => setResetData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                />
              </div>

              <div className="flex flex-col space-y-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center space-x-2 bg-emerald-700 hover:bg-emerald-600 disabled:bg-emerald-400 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-md"
                >
                  {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/50 border-t-white"></div> : <KeyRound size={16} />}
                  <span>{submitting ? 'Memproses...' : 'Perbarui Password'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsResetMode(false);
                    setError('');
                    setSuccess('');
                  }}
                  className="w-full text-slate-500 hover:text-slate-700 font-semibold text-sm py-2 transition-colors text-center"
                >
                  Batal / Kembali ke Login
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <div className="border-b border-slate-100 pb-4 mb-6">
              <h1 className="text-2xl font-extrabold text-slate-800">Masuk ke Jelajah Gunung</h1>
              <p className="text-slate-500 text-sm mt-1">Login diperlukan untuk menggunakan chat AI.</p>
            </div>

            {success && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg mb-6 text-sm">
                {success}
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm flex flex-col gap-2">
                <div>{error}</div>
                {error.toLowerCase().includes('salah') && (
                  <button
                    type="button"
                    onClick={handleToggleResetMode}
                    className="text-left text-xs font-bold text-emerald-700 hover:underline inline-block self-start"
                  >
                    Lupa kata sandi? Reset kata sandi Anda di sini &raquo;
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="password" className="block text-sm font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={handleToggleResetMode}
                    className="text-xs text-emerald-700 font-semibold hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center space-x-2 bg-emerald-700 hover:bg-emerald-600 disabled:bg-emerald-400 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-md"
              >
                {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/50 border-t-white"></div> : <LogIn size={16} />}
                <span>{submitting ? 'Memproses...' : 'Masuk'}</span>
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-500 text-center">
              Belum punya akun?{' '}
              <a href={`/register?next=${encodeURIComponent(nextPath)}`} className="text-emerald-700 font-semibold hover:underline">
                Daftar di sini
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}