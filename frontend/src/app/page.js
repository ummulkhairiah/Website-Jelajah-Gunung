'use client';

import { useState, useEffect, useRef } from 'react';
import { Compass, Image, MapPin, ArrowRight, MessageSquare, Send, Sparkles } from 'lucide-react';
import { useAuth } from '../components/AuthProvider';
import { useRouter } from 'next/navigation';
import Markdown from '../components/Markdown';

export default function Home() {
  const [mountains, setMountains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user, token, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();

  // AI Chat states
  const [isOpenChat, setIsOpenChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const loginPath = '/login?next=/';

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isOpenChat]);

  // Send Chat to AI
  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;

    const userMsg = { role: 'user', content: chatInput.trim() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setSendingChat(true);

    try {
      const res = await fetch(`${API_URL}/mountains/chat/utama`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg]
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Gagal mengirim pesan chat.');
      }

      const data = await res.json();
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: err.message || 'Maaf, terjadi kesalahan koneksi. Gagal menghubungi asisten AI.' }]);
    } finally {
      setSendingChat(false);
    }
  };

  useEffect(() => {
    const fetchMountains = async () => {
      try {
        const res = await fetch(`${API_URL}/mountains`);
        if (!res.ok) {
          throw new Error('Gagal mengambil data gunung');
        }
        const data = await res.json();
        setMountains(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMountains();
  }, [API_URL]);

  const getDifficultyBadge = (difficulty) => {
    switch (difficulty) {
      case 'pemula':
        return <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider">Pemula</span>;
      case 'menengah':
        return <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider">Menengah</span>;
      case 'mahir':
        return <span className="bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider">Mahir</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider">{difficulty}</span>;
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <div className="bg-emerald-900 rounded-3xl text-white py-12 px-6 md:px-12 md:py-20 mb-12 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 text-9xl transform translate-x-12 -translate-y-12">🏔️</div>
        <div className="max-w-3xl relative z-10">
          <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight">
            Temukan Petualanganmu di Puncak Tertinggi
          </h1>
          <p className="text-lg md:text-xl text-emerald-100 font-light mb-8 max-w-2xl">
            Jelajahi keindahan gunung di Indonesia dengan sintesis deskripsi jalur dan tips pendakian berbasis Generative AI.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <a
              href={isAdmin ? '/tambah' : user ? '#direktori-gunung' : '/login'}
              className="inline-flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3.5 px-6 rounded-xl transition duration-300 shadow-lg hover:shadow-emerald-500/25"
            >
              <span>{isAdmin ? 'Daftarkan Gunung Baru' : user ? 'Jelajahi Direktori' : 'Masuk untuk Tanya AI'}</span>
              <ArrowRight size={20} />
            </a>
          </div>

          {/* Integrated General AI Chat Container Widget directly in Hero */}
          <div className="mt-8 bg-emerald-950/80 border border-emerald-800 rounded-2xl p-4 md:p-6 shadow-2xl relative max-w-3xl backdrop-blur-sm">
            <div className="flex items-center space-x-2.5 mb-3">
              <div className="bg-emerald-500 text-white p-1.5 rounded-lg text-xs font-bold flex items-center">
                AI
              </div>
              <h3 className="font-extrabold text-sm md:text-base text-white tracking-wide">
                Asisten Jelajah Gunung Indonesia
              </h3>
            </div>

            <p className="text-xs md:text-sm text-emerald-100/90 mb-4 leading-relaxed font-light">
              Tanyakan rekomendasi gunung, itinerary, estimasi biaya, perlengkapan, cuaca, atau perbandingan gunung di seluruh Indonesia.
            </p>

            {/* If general chat layout is open or actively chatting */}
            {isOpenChat ? (
              <div className="bg-white rounded-xl shadow-inner border border-slate-200 text-slate-850 overflow-hidden flex flex-col h-[350px]">
                {/* Chat Header inside widget */}
                <div className="bg-emerald-800 text-white px-4 py-2 text-xs flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                    Jelajah Bot Aktif
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpenChat(false);
                      setChatMessages([]);
                    }}
                    className="text-[10px] hover:underline uppercase tracking-wider font-semibold text-emerald-100"
                  >
                    Reset Chat
                  </button>
                </div>

                {/* Messages Body */}
                <div className="flex-grow overflow-y-auto p-3.5 space-y-3 bg-slate-50/70 text-xs scrollbar-thin">
                  {chatMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
                      <Sparkles size={16} className="text-emerald-700 animate-pulse mb-1.5" />
                      <p>Ketik pertanyaanmu di bawah untuk memulai obrolan dengan Jelajah Bot!</p>
                    </div>
                  ) : (
                    chatMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-1 duration-150`}
                      >
                        <div className={`max-w-[90%] rounded-xl px-3 py-2 leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-emerald-700 text-white rounded-tr-none'
                            : 'bg-white border border-slate-150 text-slate-800 shadow-sm rounded-tl-none'
                        }`}>
                          {msg.role === 'user' ? (
                            <p className="whitespace-pre-line break-words">{msg.content}</p>
                          ) : (
                            <Markdown text={msg.content} />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  {sendingChat && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-slate-150 text-slate-500 shadow-sm rounded-xl rounded-tl-none px-3 py-2 flex items-center space-x-1.5">
                        <div className="flex space-x-0.5">
                          <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                        <span className="text-[10px]">AI sedang berpikir...</span>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Input Bar */}
                {user ? (
                  <form onSubmit={handleSendChatMessage} className="p-2 border-t border-slate-100 bg-white flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Tanya rekomendasi gunung, tips, dll..."
                      className="flex-grow px-3 py-1.5 text-xs border border-slate-200 outline-none rounded-lg focus:ring-1 focus:ring-emerald-500 text-slate-800"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      disabled={sendingChat}
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || sendingChat}
                      className="bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-100 text-white disabled:text-slate-400 p-1.5 rounded-lg transition-all"
                    >
                      <Send size={12} />
                    </button>
                  </form>
                ) : (
                  <div className="p-3 border-t border-slate-100 bg-white text-center text-xs text-slate-600">
                    Login diperlukan untuk menanyakan apa pun ke AI.{' '}
                    <a href={loginPath} className="text-emerald-700 font-bold hover:underline">
                      Masuk sekarang
                    </a>
                  </div>
                )}
              </div>
            ) : (
              /* Non-activated State - Match Custom Design */
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    disabled={authLoading}
                    onClick={() => {
                      if (!user) {
                        router.push(loginPath);
                        return;
                      }
                      setIsOpenChat(true);
                    }}
                    placeholder='Contoh: "Saya pemula dari Bandung, gunung apa yang cocok?"'
                    className="w-full bg-white text-slate-800 pl-11 pr-24 py-3.5 rounded-xl text-xs md:text-sm shadow-sm outline-none cursor-pointer focus:ring-2 focus:ring-emerald-500 transition-all placeholder-slate-400"
                  />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Compass size={18} className="animate-spin" style={{ animationDuration: '6s' }} />
                  </div>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) {
                          router.push(loginPath);
                          return;
                        }
                        setIsOpenChat(true);
                      }}
                      className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2 px-4 rounded-lg text-xs md:text-sm shadow-md transition duration-200"
                    >
                      Mulai chat
                    </button>
                  </div>
                </div>

                {/* Suggestion Badges */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100">
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        router.push(loginPath);
                        return;
                      }
                      setIsOpenChat(true);
                      setChatMessages([{ role: 'user', content: "Rekomendasikan beberapa gunung ramah untuk pendaki pemula" }]);
                      setSendingChat(true);
                      fetch(`${API_URL}/mountains/chat/utama`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({
                          messages: [{ role: 'user', content: "Rekomendasikan beberapa gunung ramah untuk pendaki pemula" }]
                        })
                      }).then(res => res.json()).then(data => {
                        setChatMessages([{ role: 'user', content: "Rekomendasikan beberapa gunung ramah untuk pendaki pemula" }, { role: 'assistant', content: data.reply }]);
                      }).catch(err => {
                        setChatMessages([{ role: 'user', content: "Rekomendasikan beberapa gunung ramah untuk pendaki pemula" }, { role: 'assistant', content: err.message || 'Gagal mengirim pesan chat.' }]);
                      }).finally(() => setSendingChat(false));
                    }}
                    className="bg-emerald-800/60 hover:bg-emerald-800 border border-emerald-700 px-3 py-1 rounded-full transition-all text-xs"
                  >
                    Rekomendasi gunung
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        router.push(loginPath);
                        return;
                      }
                      setIsOpenChat(true);
                      setChatMessages([{ role: 'user', content: "Buatkan itinerary pendakian gunung 2 hari 1 malam versi praktis" }]);
                      setSendingChat(true);
                      fetch(`${API_URL}/mountains/chat/utama`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({
                          messages: [{ role: 'user', content: "Buatkan itinerary pendakian gunung 2 hari 1 malam versi praktis" }]
                        })
                      }).then(res => res.json()).then(data => {
                        setChatMessages([{ role: 'user', content: "Buatkan itinerary pendakian gunung 2 hari 1 malam versi praktis" }, { role: 'assistant', content: data.reply }]);
                      }).catch(err => {
                        setChatMessages([{ role: 'user', content: "Buatkan itinerary pendakian gunung 2 hari 1 malam versi praktis" }, { role: 'assistant', content: err.message || 'Gagal mengirim pesan chat.' }]);
                      }).finally(() => setSendingChat(false));
                    }}
                    className="bg-emerald-800/60 hover:bg-emerald-800 border border-emerald-700 px-3 py-1 rounded-full transition-all text-xs"
                  >
                    Itinerary
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        router.push(loginPath);
                        return;
                      }
                      setIsOpenChat(true);
                      setChatMessages([{ role: 'user', content: "Berapa perkiraan rincian estimasi budget pendakian minimal?" }]);
                      setSendingChat(true);
                      fetch(`${API_URL}/mountains/chat/utama`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({
                          messages: [{ role: 'user', content: "Berapa perkiraan rincian estimasi budget pendakian minimal?" }]
                        })
                      }).then(res => res.json()).then(data => {
                        setChatMessages([{ role: 'user', content: "Berapa perkiraan rincian estimasi budget pendakian minimal?" }, { role: 'assistant', content: data.reply }]);
                      }).catch(err => {
                        setChatMessages([{ role: 'user', content: "Berapa perkiraan rincian estimasi budget pendakian minimal?" }, { role: 'assistant', content: err.message || 'Gagal mengirim pesan chat.' }]);
                      }).finally(() => setSendingChat(false));
                    }}
                    className="bg-emerald-800/60 hover:bg-emerald-800 border border-emerald-700 px-3 py-1 rounded-full transition-all text-xs"
                  >
                    Budget
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div id="direktori-gunung" className="mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800">Direktori Gunung Indonesia</h2>
        <p className="text-slate-500 text-sm mt-1">Gunakan platform untuk menggali info lengkap dan detail jalur gunung.</p>
      </div>

      {!authLoading && (
        <div className="mb-6 rounded-2xl border px-5 py-4 text-sm shadow-sm bg-white">
          {user ? (
            isAdmin ? (
              <p className="text-emerald-800">Anda login sebagai admin. Anda dapat menambah, mengubah, menghapus, upload gambar, dan menjalankan AI yang mengubah konten.</p>
            ) : (
              <p className="text-slate-700">Anda login sebagai pengguna. Chat AI tersedia di pojok kanan bawah halaman beranda ini atau di halaman detail gunung.</p>
            )
          ) : (
            <p className="text-slate-700">Website ini dapat dilihat tanpa login. Login diperlukan untuk memakai chat AI.</p>
          )}
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600 mb-4"></div>
          <span className="text-slate-600 font-medium">Memuat data direktori gunung...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-sm mb-6" role="alert">
          <strong className="font-bold block mb-1">Terjadi Kesalahan!</strong>
          <span className="text-sm block">{error}. Pastikan backend server & database sudah terhubung dengan benar.</span>
        </div>
      )}

      {!loading && !error && mountains.length === 0 && (
        <div className="bg-white border border-slate-200 text-center py-16 px-4 rounded-2xl shadow-sm">
          <div className="text-5xl mb-4">🗺️</div>
          <h3 className="text-xl font-bold text-slate-700 mb-2">Belum Ada Gunung Terdaftar</h3>
          <p className="text-slate-500 max-w-md mx-auto mb-6">Jadilah yang pertama menambahkan direktori gunung baru beserta jalur pendakiannya!</p>
          {isAdmin ? (
            <a
              href="/tambah"
              className="inline-flex items-center space-x-2 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold py-2.5 px-5 rounded-lg transition duration-300"
            >
              <span>Tambah Gunung Baru</span>
            </a>
          ) : (
            <a
              href={user ? '/' : '/login'}
              className="inline-flex items-center space-x-2 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold py-2.5 px-5 rounded-lg transition duration-300"
            >
              <span>{user ? 'Muat Ulang Direktori' : 'Masuk untuk Tanya AI'}</span>
            </a>
          )}
        </div>
      )}

      {!loading && !error && mountains.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {mountains.map((mountain) => {
            const hasImages = mountain.images && mountain.images.length > 0;
            const primaryImage = hasImages ? mountain.images[0] : null;

            return (
              <div key={mountain._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
                <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                  {primaryImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img 
                      src={primaryImage} 
                      alt={mountain.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                      <Image size={40} className="stroke-1" />
                      <span className="text-xs mt-2 font-medium">Belum Ada Gambar</span>
                    </div>
                  )}
                  <div className="absolute top-4 left-4 z-10">
                    {getDifficultyBadge(mountain.difficulty)}
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex items-center space-x-1 text-xs text-slate-500 mb-2">
                    <MapPin size={14} className="text-slate-400" />
                    <span>{mountain.location}</span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-800 group-hover:text-emerald-700 transition-colors line-clamp-1 mb-2">
                    {mountain.name}
                  </h3>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-4 mt-auto mb-6 text-sm text-slate-600">
                    <div>
                      <span className="block text-xs text-slate-400 font-medium">Ketinggian</span>
                      <span className="font-bold text-slate-700">{mountain.elevation.toLocaleString()} mdpl</span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-400 font-medium font-medium">Estimasi Waktu</span>
                      <span className="font-semibold text-slate-700">{mountain.estimatedDuration}</span>
                    </div>
                  </div>

                  <a
                    href={`/gunung/${mountain._id}`}
                    className="w-full text-center bg-emerald-50 text-emerald-800 hover:bg-emerald-600 hover:text-white font-bold py-3 px-4 rounded-xl transition duration-300 block"
                  >
                    Detail Selengkapnya
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
