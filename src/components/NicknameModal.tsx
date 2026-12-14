'use client';

import React, { useState } from 'react';
import { Shield, Sparkles } from 'lucide-react';
import { sanitizeNickname } from '@/lib/storage';

interface NicknameModalProps {
  initialName: string;
  onConfirm: (nickname: string) => void;
}

export function NicknameModal({ initialName, onConfirm }: NicknameModalProps) {
  const [name, setName] = useState(
    initialName.startsWith('Operative #') ? '' : initialName
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(sanitizeNickname(name));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060a]/90 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-red-500/35 bg-slate-950 p-6 text-slate-100 shadow-[0_0_45px_rgba(220,38,38,0.22)] space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-amber-500 text-white">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-amber-400">
              Identitas Operative
            </p>
            <h2 className="text-lg font-black text-white">
              Masukkan Nickname Anda
            </h2>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Nickname ini akan tampil di <strong className="text-slate-200">Arena PvP</strong> dan
          otomatis tersimpan ke database tanpa perlu email atau password.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`Contoh: Steaven (atau kosongkan: ${initialName})`}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
          />

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 py-3 text-xs font-black uppercase tracking-wider text-white shadow-[0_0_24px_rgba(220,38,38,0.3)] hover:opacity-95 transition"
          >
            <Sparkles className="h-4 w-4" />
            Mulai Misi
          </button>
        </form>
      </div>
    </div>
  );
}
