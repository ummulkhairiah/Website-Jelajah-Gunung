'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Markdown from '../../../components/Markdown';
import { 
  ArrowLeft, 
  Sparkles, 
  MapPin, 
  Compass, 
  Plus, 
  Trash2, 
  Upload, 
  FileText, 
  ListChecks, 
  AlertTriangle,
  MessageSquare,
  Send
} from 'lucide-react';
import { useAuth } from '../../../components/AuthProvider';

export default function DetailGunung({ params }) {
  const mountainId = params.id;
  const router = useRouter();
  const fileInputRef = useRef(null);
  const { user, token, isAdmin, loading: authLoading } = useAuth();

  const [mountain, setMountain] = useState(null);
  const [trails, setTrails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form trail
  const [showTrailForm, setShowTrailForm] = useState(false);
  const [newTrail, setNewTrail] = useState({
    trailName: '',
    startPoint: '',
    distance: '',
  });

  // Action states (loading states)
  const [uploadingImage, setUploadingImage] = useState(false);
  const [addingTrail, setAddingTrail] = useState(false);
  const [generatingTrailDesc, setGeneratingTrailDesc] = useState({});

  // AI Chat states
  const [isOpenChat, setIsOpenChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const loginPath = `/login?next=${encodeURIComponent(`/gunung/${mountainId}`)}`;

  useEffect(() => {
    fetchMountainAndTrails();
  }, [mountainId]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isOpenChat]);

  const getAdminAuthHeaders = () => ({
    Authorization: `Bearer ${token}`
  });

  const ensureLoggedIn = () => {
    if (!user) {
      setError('Silakan login terlebih dahulu untuk menggunakan chat AI.');
      router.push(loginPath);
      return false;
    }

    return true;
  };

  const ensureAdmin = () => {
    if (!user) {
      setError('Silakan login untuk melanjutkan.');
      router.push(loginPath);
      return false;
    }

    if (!isAdmin) {
      setError('Akun Anda tidak memiliki izin untuk melakukan aksi ini.');
      return false;
    }

    return true;
  };

  const extractApiMessage = async (response, fallbackMessage) => {
    const data = await response.json().catch(() => ({}));
    return data.message || fallbackMessage;
  };

  const fetchMountainAndTrails = async () => {
    setLoading(true);
    try {
      // Fetch Mountain details
      const mRes = await fetch(`${API_URL}/mountains/${mountainId}`);
      if (!mRes.ok) {
        throw new Error('Gagal mengambil detail gunung');
      }
      const mData = await mRes.json();
      setMountain(mData);

      // Fetch Trails
      const tRes = await fetch(`${API_URL}/trails?mountainId=${mountainId}`);
      if (!tRes.ok) {
        throw new Error('Gagal mengambil list jalur pendakian');
      }
      const tData = await tRes.json();
      setTrails(tData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 1. Upload Image to MinIO
  const handleImageUpload = async (e) => {
    if (!ensureAdmin()) return;

    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`${API_URL}/mountains/${mountainId}/upload-image`, {
        method: 'POST',
        headers: getAdminAuthHeaders(),
        body: formData,
      });

      if (!res.ok) {
        throw new Error(await extractApiMessage(res, 'Gagal mengupload gambar'));
      }

      const data = await res.json();
      setMountain(prev => ({
        ...prev,
        images: data.images,
        imageCredits: data.imageCredits || prev?.imageCredits || []
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  // 2. Add Trail
  const handleAddTrailSubmit = async (e) => {
    e.preventDefault();
    if (!ensureAdmin()) return;

    setAddingTrail(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/trails`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAdminAuthHeaders() },
        body: JSON.stringify({
          mountainId,
          trailName: newTrail.trailName,
          startPoint: newTrail.startPoint,
          distance: Number(newTrail.distance),
        }),
      });

      if (!res.ok) {
        throw new Error(await extractApiMessage(res, 'Gagal menambahkan jalur'));
      }

      const savedTrail = await res.json();
      setTrails(prev => [savedTrail, ...prev]);
      setNewTrail({ trailName: '', startPoint: '', distance: '' });
      setShowTrailForm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingTrail(false);
    }
  };

  // 3. Generate Trail Description via AI
  const handleGenerateTrailDescription = async (trailId) => {
    if (!ensureAdmin()) return;

    setGeneratingTrailDesc(prev => ({ ...prev, [trailId]: true }));
    setError(null);

    try {
      const res = await fetch(`${API_URL}/trails/${trailId}/generate-description`, {
        method: 'POST',
        headers: getAdminAuthHeaders()
      });

      if (!res.ok) {
        throw new Error(await extractApiMessage(res, 'Gagal generate deskripsi jalur'));
      }

      const data = await res.json();
      setTrails(prev => prev.map(t => t._id === trailId ? { ...t, description: data.description } : t));
    } catch (err) {
      setError(err.message);
    } finally {
      setGeneratingTrailDesc(prev => ({ ...prev, [trailId]: false }));
    }
  };

  // 4. Delete Trail
  const handleDeleteTrail = async (trailId) => {
    if (!ensureAdmin()) return;
    if (!confirm('Apakah Anda yakin ingin menghapus jalur ini?')) return;

    try {
      const res = await fetch(`${API_URL}/trails/${trailId}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });

      if (!res.ok) {
        throw new Error(await extractApiMessage(res, 'Gagal menghapus jalur pendakian'));
      }

      setTrails(prev => prev.filter(t => t._id !== trailId));
    } catch (err) {
      setError(err.message);
    }
  };

  // 5. Delete Mountain
  const handleDeleteMountain = async () => {
    if (!ensureAdmin()) return;
    if (!confirm('Apakah Anda yakin ingin menghapus gunung ini? Seluruh data yang terkait akan terhapus.')) return;

    try {
      const res = await fetch(`${API_URL}/mountains/${mountainId}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });

      if (!res.ok) {
        throw new Error(await extractApiMessage(res, 'Gagal menghapus gunung'));
      }

      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  };

  // 6. Send Chat to AI
  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!ensureLoggedIn()) return;
    if (!chatInput.trim() || sendingChat) return;

    const userMsg = { role: 'user', content: chatInput.trim() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setSendingChat(true);

    try {
      const res = await fetch(`${API_URL}/mountains/${mountainId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg]
        })
      });

      if (!res.ok) {
        throw new Error(await extractApiMessage(res, 'Gagal mengirim pesan chat.'));
      }

      const data = await res.json();
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: err.message || 'Maaf, terjadi kesalahan koneksi. Gagal menghubungi asisten AI.' }]);
    } finally {
      setSendingChat(false);
    }
  };

  const getDifficultyBadge = (difficulty) => {
    switch (difficulty) {
      case 'pemula':
        return <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">Pemula</span>;
      case 'menengah':
        return <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">Menengah</span>;
      case 'mahir':
        return <span className="bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">Mahir</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">{difficulty}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600 mb-4"></div>
        <span className="text-slate-600 font-medium">Memuat detail gunung...</span>
      </div>
    );
  }

  if (error && !mountain) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-sm">
          <h3 className="font-bold text-lg mb-1">Terjadi Kesalahan</h3>
          <p className="text-sm mb-4">{error}</p>
          <a href="/" className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-4 rounded-lg text-sm transition">
            <ArrowLeft size={16} />
            <span>Kembali ke Beranda</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Navigation Headers */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-slate-200/60 gap-4">
        <a href="/" className="inline-flex items-center space-x-2 text-slate-600 hover:text-emerald-700 font-semibold text-sm transition-colors">
          <ArrowLeft size={16} />
          <span>Kembali ke Direktori</span>
        </a>

        {isAdmin && !authLoading && (
        <div className="flex items-center space-x-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            className="hidden"
            accept="image/*"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingImage}
            className="inline-flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 text-slate-700 font-semibold py-2 px-4 rounded-xl text-sm transition"
          >
            {uploadingImage ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-500 border-t-slate-800"></div>
            ) : (
              <Upload size={16} />
            )}
            <span>{uploadingImage ? 'Mengupload...' : 'Upload Gambar'}</span>
          </button>
          
          <button
            onClick={handleDeleteMountain}
            className="inline-flex items-center space-x-2 bg-red-550 border border-red-200 hover:bg-red-50 text-red-600 font-semibold py-2 px-4 rounded-xl text-sm transition"
          >
            <Trash2 size={16} />
            <span>Hapus Gunung</span>
          </button>
        </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-8 text-sm" role="alert">
          <strong className="font-bold flex items-center space-x-1.5 mb-1">
            <AlertTriangle size={16} />
            <span>Gagal Memproses Aksi AI/Upload:</span>
          </strong>
          <span className="block">{error}</span>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column - Basic Info & Gallery */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6">
            <div className="mb-4">
              {getDifficultyBadge(mountain?.difficulty)}
            </div>
            <h1 className="text-3xl font-black text-slate-800 leading-tight mb-2">
              {mountain?.name}
            </h1>
            <div className="flex items-center space-x-1.5 text-slate-500 mb-6 font-medium">
              <MapPin size={16} className="text-slate-400" />
              <span>{mountain?.location}</span>
            </div>

            <div className="space-y-4 border-t border-slate-100 pt-6">
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-sm font-medium text-slate-400">Ketinggian</span>
                <span className="font-bold text-slate-700">{mountain?.elevation.toLocaleString()} mdpl</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-sm font-medium text-slate-400">Estimasi Durasi</span>
                <span className="font-bold text-slate-700">{mountain?.estimatedDuration}</span>
              </div>
            </div>
          </div>

          {/* Image Gallery */}
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center space-x-2">
              <span>🖼️ Galeri Gambar</span>
              <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full font-bold">
                {mountain?.images?.length || 0}
              </span>
            </h2>
            
            {mountain?.images && mountain.images.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {mountain.images.map((img, i) => (
                    <div key={i} className="relative h-28 rounded-xl overflow-hidden bg-slate-50 group border border-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={`${mountain.name} screenshot ${i}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.closest('div').classList.add('opacity-40');
                        }}
                      />
                    </div>
                  ))}
                </div>

                {Array.isArray(mountain?.imageCredits) && mountain.imageCredits.length > 0 && (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-3">
                    <h3 className="text-sm font-bold text-emerald-900">Sumber Gambar</h3>
                    {mountain.imageCredits.map((credit, index) => (
                      <div key={`${credit.fileTitle || 'credit'}-${index}`} className="text-xs leading-5 text-emerald-950 border-t border-emerald-100 pt-3 first:border-t-0 first:pt-0 space-y-1.5 break-words">
                        <p>
                          <span className="font-semibold">File:</span>{' '}
                          <span className="break-all">{credit.fileTitle || `Gambar ${index + 1}`}</span>
                        </p>
                        <p>
                          <span className="font-semibold">Sumber:</span>{' '}
                          <span className="break-words">{credit.sourceName || 'Tidak diketahui'}</span>
                        </p>
                        {credit.photographer && (
                          <p>
                            <span className="font-semibold">Fotografer:</span>{' '}
                            <span className="break-words">{credit.photographer}</span>
                          </p>
                        )}
                        {credit.license && (
                          <p>
                            <span className="font-semibold">Lisensi:</span>{' '}
                            <span className="break-words">{credit.license}</span>
                          </p>
                        )}
                        {credit.sourcePage && (
                          <p>
                            <span className="font-semibold">Halaman artikel:</span>{' '}
                            <a href={credit.sourcePage} target="_blank" rel="noreferrer" className="text-emerald-700 underline underline-offset-2">
                              Lihat sumber
                            </a>
                          </p>
                        )}
                        {credit.filePage && (
                          <p>
                            <span className="font-semibold">Halaman file:</span>{' '}
                            <a href={credit.filePage} target="_blank" rel="noreferrer" className="text-emerald-700 underline underline-offset-2">
                              Lihat file asli
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400 font-medium text-sm flex flex-col items-center">
                <p>Belum ada gambar yang diupload.</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg transition-colors font-bold"
                >
                  Upload Sekarang
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Columns - Details, AI Gen, and Hiking Trails */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* AI Generator Description Section */}
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 md:p-8">
            <div className="border-b border-slate-100 pb-4 mb-6">
              <h2 className="text-xl font-black text-slate-800 flex items-center space-x-2">
                <FileText size={20} className="text-emerald-700" />
                <span>Deskripsi Jalur Gunung</span>
              </h2>
            </div>

            {mountain?.description ? (
              <Markdown text={mountain.description} />
            ) : (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 text-center text-slate-400 text-sm">
                <p className="mb-1">Deskripsi jalur gunung belum tersedia.</p>
              </div>
            )}
          </div>

          {/* AI Generator Tips Section */}
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 md:p-8">
            <div className="border-b border-slate-100 pb-4 mb-6">
              <h2 className="text-xl font-black text-slate-800 flex items-center space-x-2">
                <ListChecks size={20} className="text-emerald-700" />
                <span>Tips pendakian</span>
              </h2>
            </div>

            {mountain?.hikingTips ? (
              <div className="bg-emerald-50/20 border border-emerald-50 rounded-2xl p-6">
                <Markdown text={mountain.hikingTips} />
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 text-center text-slate-400 text-sm">
                <p className="mb-1">Tips pendakian belum tersedia.</p>
              </div>
            )}
          </div>

          {/* Hiking Trails Section */}
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 md:p-8">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
              <h2 className="text-xl font-black text-slate-800 flex items-center space-x-2">
                <span>🥾 Jalur Pendakian</span>
                <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-0.5 rounded-full font-bold">
                  {trails.length}
                </span>
              </h2>
              {isAdmin ? (
                <button
                  onClick={() => setShowTrailForm(!showTrailForm)}
                  className="inline-flex items-center space-x-1 bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition"
                >
                  <Plus size={14} />
                  <span>{showTrailForm ? 'Tutup Form' : 'Tambah Jalur'}</span>
                </button>
              ) : null}
            </div>

            {showTrailForm && isAdmin && (
              <form onSubmit={handleAddTrailSubmit} className="bg-slate-50 border border-slate-200/60 rounded-xl p-5 mb-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">Form Tambah Jalur Pendakian</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="trailName" className="block text-xs font-bold text-slate-500 mb-1">Nama Jalur *</label>
                    <input
                      type="text"
                      id="trailName"
                      required
                      placeholder="Contoh: Jalur Cibodas"
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 transition"
                      value={newTrail.trailName}
                      onChange={(e) => setNewTrail(prev => ({ ...prev, trailName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label htmlFor="startPoint" className="block text-xs font-bold text-slate-500 mb-1">Titik Awal Mulai *</label>
                    <input
                      type="text"
                      id="startPoint"
                      required
                      placeholder="Contoh: Basecamp Cibodas"
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 transition"
                      value={newTrail.startPoint}
                      onChange={(e) => setNewTrail(prev => ({ ...prev, startPoint: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label htmlFor="distance" className="block text-xs font-bold text-slate-500 mb-1">Jarak Tempuh (km) *</label>
                    <input
                      type="number"
                      step="0.1"
                      id="distance"
                      required
                      placeholder="Contoh: 9.5"
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 transition"
                      value={newTrail.distance}
                      onChange={(e) => setNewTrail(prev => ({ ...prev, distance: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowTrailForm(false)}
                    className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={addingTrail}
                    className="bg-emerald-700 hover:bg-emerald-600 disabled:bg-emerald-400 text-white font-bold py-1.5 px-4 rounded-lg text-xs transition inline-flex items-center space-x-1"
                  >
                    {addingTrail ? (
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-white/50 border-t-white"></div>
                    ) : null}
                    <span>Simpan Jalur</span>
                  </button>
                </div>
              </form>
            )}

            {/* List of Trails */}
            {trails.length > 0 ? (
              <div className="space-y-6">
                {trails.map((trail) => (
                  <div key={trail._id} className="border border-slate-100 hover:border-slate-200 shadow-sm rounded-xl p-5 md:p-6 transition">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">{trail.trailName}</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500 font-medium">
                          <span>Titik Awal: <strong className="text-slate-700">{trail.startPoint}</strong></span>
                          <span className="hidden sm:inline text-slate-300">•</span>
                          <span>Jarak: <strong className="text-slate-700">{trail.distance} km</strong></span>
                        </div>
                      </div>
                      {isAdmin && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleGenerateTrailDescription(trail._id)}
                            disabled={generatingTrailDesc[trail._id]}
                            className="p-1 px-2.5 bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 text-emerald-800 rounded-lg text-xs font-bold transition flex items-center space-x-1 border border-emerald-100"
                          >
                            {generatingTrailDesc[trail._id] ? (
                              <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-emerald-500 border-t-emerald-800"></div>
                            ) : (
                              <Sparkles size={12} />
                            )}
                            <span>Describe AI</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTrail(trail._id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                            title="Hapus Jalur"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </div>

                    {trail.description ? (
                      <div className="border-t border-slate-50 pt-3 mt-3">
                        <Markdown text={trail.description} />
                      </div>
                    ) : (
                      <div className="bg-slate-50/50 border border-slate-100/60 rounded-lg p-3 text-center text-slate-400 text-xs mt-3 flex justify-between items-center">
                        <span>Deskripsi spesifik jalur ini belum digenerate.</span>
                        <button
                          onClick={() => handleGenerateTrailDescription(trail._id)}
                          disabled={generatingTrailDesc[trail._id]}
                          className="text-emerald-700 hover:underline font-bold disabled:text-slate-400 disabled:no-underline"
                        >
                          Klik Sintesis AI
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-8 text-center text-slate-400 text-sm">
                <p className="mb-2">Belum ada jalur pendakian yang ditambahkan untuk gunung ini.</p>
                {isAdmin && (
                  <button
                    onClick={() => setShowTrailForm(true)}
                    className="text-xs bg-emerald-50 text-emerald-800 hover:bg-emerald-100 py-1.5 px-3 rounded-lg font-bold border border-emerald-100 transition"
                  >
                    Tambah Jalur Sekarang
                  </button>
                )}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Floating Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {isOpenChat ? (
          <div className="bg-white border border-slate-200/80 shadow-2xl rounded-2xl w-80 md:w-96 h-[450px] flex flex-col mb-4 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
            {/* Chat Header */}
            <div className="bg-emerald-800 text-white px-4 py-3 flex items-center justify-between shadow-sm">
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <MessageSquare size={20} />
                  <span className="absolute -top-1 -right-1 bg-green-400 w-2.5 h-2.5 rounded-full border-2 border-emerald-800"></span>
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-none">Jelajah Bot</h3>
                  <span className="text-[10px] text-green-200 font-medium">Asisten Resmi • AI</span>
                </div>
              </div>
              <button 
                onClick={() => setIsOpenChat(false)}
                className="text-white/80 hover:text-white font-bold text-xs bg-emerald-900/50 hover:bg-emerald-950 px-2 py-1 rounded-md transition-all"
              >
                Tutup
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 scrollbar-thin">
              {chatMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
                  <div className="bg-emerald-50 text-emerald-700 p-3 rounded-full">
                    <Sparkles size={24} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-700">Tanya Jelajah Bot</h4>
                  <p className="text-xs max-w-[200px]">Halo! Aku Jelajah Bot. Tanyakan apa saja seputar pendakian {mountain?.name}, rute, tips keselamatan, atau panduan website ini!</p>
                </div>
              ) : (
                chatMessages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-1 duration-150`}
                  >
                    <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs md:text-sm ${
                      msg.role === 'user' 
                        ? 'bg-emerald-700 text-white rounded-tr-none' 
                        : 'bg-white border border-slate-150 text-slate-700 shadow-sm rounded-tl-none'
                    }`}>
                      {msg.role === 'user' ? (
                        <p className="whitespace-pre-line break-words leading-relaxed">{msg.content}</p>
                      ) : (
                        <Markdown text={msg.content} />
                      )}
                    </div>
                  </div>
                ))
              )}
              {sendingChat && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-150 text-slate-500 shadow-sm rounded-2xl rounded-tl-none px-4 py-3 text-xs flex items-center space-x-1.5">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span>AI sedang berpikir...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Footer */}
            {user ? (
              <form onSubmit={handleSendChatMessage} className="p-3 border-t border-slate-100 bg-white flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`Tanya asisten Gunung ${mountain?.name}...`}
                  className="flex-1 px-3 py-2 text-xs border border-slate-200 outline-none rounded-xl focus:ring-1 focus:ring-emerald-500 transition-all"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={sendingChat}
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || sendingChat}
                  className="bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-100 text-white disabled:text-slate-400 p-2 rounded-xl transition-all"
                >
                  <Send size={14} />
                </button>
              </form>
            ) : (
              <div className="p-4 border-t border-slate-100 bg-white text-center text-xs text-slate-600">
                Login diperlukan untuk menanyakan apa pun ke AI.{' '}
                <a href={loginPath} className="text-emerald-700 font-semibold hover:underline">
                  Masuk sekarang
                </a>
              </div>
            )}
          </div>
        ) : null}

        {/* Floating Chat Trigger Button */}
        <button
          onClick={() => {
            if (!user) {
              router.push(loginPath);
              return;
            }

            setIsOpenChat(!isOpenChat);
          }}
          disabled={authLoading}
          className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold p-3.5 rounded-full shadow-2xl flex items-center space-x-2 transition-all hover:scale-105 active:scale-95 group"
        >
          <MessageSquare size={20} className="group-hover:rotate-12 transition-transform" />
          <span className="text-xs pl-0.5">{user ? 'Tanya Asisten AI' : 'Login untuk AI'}</span>
        </button>
      </div>
    </div>
  );
}