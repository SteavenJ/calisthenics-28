'use client';

import React, { useState } from 'react';
import { Cloud, LogIn, UserPlus, X } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';

interface AuthModalProps {
  onSuccess: (userId: string, email: string) => void;
  onClose: () => void;
}

export function AuthModal({ onSuccess, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabaseClient();
    if (!sb) {
      setMessage('Supabase belum terkonfigurasi.');
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      if (mode === 'signup') {
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error) {
          setMessage(error.message);
        } else if (data.user) {
          if (data.session) {
            onSuccess(data.user.id, data.user.email || email);
          } else {
            setMessage('Akun dibuat! Cek email Anda untuk konfirmasi sebelum masuk.');
          }
        }
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          setMessage(error.message);
        } else if (data.user) {
          onSuccess(data.user.id, data.user.email || email);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060a]/90 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-red-500/35 bg-slate-950 text-slate-100 shadow-[0_0_40px_rgba(220,38,38,0.2)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="text-base font-bold text-white">Supabase Cloud Sync</h2>
              <p className="text-xs text-slate-400">
                Simpan progres & aktifkan PvP Leaderboard real-time
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Tutup login"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex gap-1 rounded-xl bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                mode === 'signin'
                  ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                mode === 'signup'
                  ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Daftar Baru
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          {message && (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 py-3 text-xs font-black uppercase tracking-wider text-white hover:opacity-95 disabled:opacity-50"
          >
            {mode === 'signin' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {loading ? 'Memproses...' : mode === 'signin' ? 'Masuk & Sinkronkan' : 'Buat Akun Cloud'}
          </button>
        </form>
      </div>
    </div>
  );
}
