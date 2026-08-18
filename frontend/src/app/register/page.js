'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { useAuth } from '../../components/AuthProvider';

export default function RegisterPage({ searchParams }) {
  const router = useRouter();
  const { register } = useAuth();
  const nextPath = searchParams?.next || '/';

  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await register(formData);
      router.push(nextPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <a href="/" className="inline-flex items-center space-x-2 text-slate-600 hover:text-emerald-700 font-semibold text-sm transition-colors mb-6">
        <ArrowLeft size={16} />
        <span>Kembali ke Beranda</span>
      </a>

      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 md:p-8">
        <div className="border-b border-slate-100 pb-4 mb-6">
          <h1 className="text-2xl font-extrabold text-slate-800">Buat Akun Pendaki</h1>
          <p className="text-slate-500 text-sm mt-1">Akun pengguna dapat memakai chat AI.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-2">Nama</label>
            <input
              id="name"
              type="text"
              required
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            />
          </div>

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
            <label htmlFor="password" className="block text-sm font-bold text-slate-700 mb-2">Password</label>
            <input
              id="password"
              type="password"
              minLength={6}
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
            {submitting ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/50 border-t-white"></div> : <UserPlus size={16} />}
            <span>{submitting ? 'Mendaftarkan...' : 'Daftar'}</span>
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-500 text-center">
          Sudah punya akun?{' '}
          <a href={`/login?next=${encodeURIComponent(nextPath)}`} className="text-emerald-700 font-semibold hover:underline">
            Masuk di sini
          </a>
        </p>
      </div>
    </div>
  );
}