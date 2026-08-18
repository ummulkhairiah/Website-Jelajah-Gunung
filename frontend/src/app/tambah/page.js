'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, MapPin, Compass } from 'lucide-react';
import { useAuth } from '../../components/AuthProvider';

export default function TambahGunung() {
  const router = useRouter();
  const { user, token, isAdmin, loading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    elevation: '',
    difficulty: 'pemula',
    estimatedDuration: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login?next=%2Ftambah');
    }
  }, [authLoading, router, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // Basic Validation
    if (!formData.name || !formData.location || !formData.elevation || !formData.estimatedDuration) {
      setError('Harap isi semua field input yang wajib.');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/mountains`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          elevation: Number(formData.elevation),
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Gagal menyimpan data gunung baru');
      }

      const createdMountain = await res.json();
      router.push(`/gunung/${createdMountain._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center text-slate-500">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-600 mb-4 mx-auto"></div>
        <p>Mengarahkan ke halaman login...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-6 py-5 rounded-xl shadow-sm">
          <h2 className="text-lg font-bold mb-2">Akses Dibatasi</h2>
          <p className="text-sm mb-4">Akun Anda tidak memiliki akses ke halaman ini.</p>
          <a href="/" className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-4 rounded-lg text-sm transition">
            <ArrowLeft size={16} />
            <span>Kembali ke Beranda</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <a href="/" className="inline-flex items-center space-x-2 text-slate-600 hover:text-emerald-700 font-semibold text-sm transition-colors">
          <ArrowLeft size={16} />
          <span>Kembali ke Beranda</span>
        </a>
      </div>

      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 md:p-8">
        <div className="border-b border-slate-100 pb-4 mb-6">
          <h1 className="text-2xl font-extrabold text-slate-800">Daftarkan Gunung Baru</h1>
          <p className="text-slate-500 text-sm mt-1">Masukkan spesifikasi informasi dasar pendakian untuk gunung baru.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm" role="alert">
            <strong className="font-bold">Error: </strong>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-2">Nama Gunung *</label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                placeholder="Contoh: Gunung Semeru"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-bold text-slate-700 mb-2">Lokasi *</label>
              <input
                type="text"
                id="location"
                name="location"
                required
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                placeholder="Contoh: Jawa Timur"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="elevation" className="block text-sm font-bold text-slate-700 mb-2">Ketinggian (mdpl) *</label>
              <input
                type="number"
                id="elevation"
                name="elevation"
                required
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                placeholder="Contoh: 3676"
                value={formData.elevation}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="difficulty" className="block text-sm font-bold text-slate-700 mb-2">Tingkat Kesulitan *</label>
              <select
                id="difficulty"
                name="difficulty"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                value={formData.difficulty}
                onChange={handleChange}
              >
                <option value="pemula">Pemula</option>
                <option value="menengah">Menengah</option>
                <option value="mahir">Mahir</option>
              </select>
            </div>

            <div>
              <label htmlFor="estimatedDuration" className="block text-sm font-bold text-slate-700 mb-2">Estimasi Durasi Pendakian *</label>
              <input
                type="text"
                id="estimatedDuration"
                name="estimatedDuration"
                required
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-slate-50/50 transition"
                placeholder="Contoh: 2 Hari 1 Malam"
                value={formData.estimatedDuration}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6 flex items-center justify-end space-x-3">
            <a
              href="/"
              className="px-5 py-2.5 border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold text-sm transition"
            >
              Batal
            </a>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center space-x-2 bg-emerald-700 hover:bg-emerald-600 disabled:bg-emerald-400 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-md"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/50 border-t-white"></div>
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Simpan Gunung</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
