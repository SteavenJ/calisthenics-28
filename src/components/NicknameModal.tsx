'use client';

import React, { useState } from 'react';
import { Shield, Sparkles } from 'lucide-react';
import { Gender, recommendStartingPoint, StartingPointRecommendation } from '@/lib/onboarding';
import { sanitizeNickname } from '@/lib/storage';

export interface OnboardingPayload {
  nickname: string;
  age: number;
  weightKg: number;
  heightCm: number;
  gender: Gender;
  recommendation: StartingPointRecommendation;
}

interface NicknameModalProps {
  initialName: string;
  onConfirm: (payload: OnboardingPayload) => void;
}

function clampInt(raw: string, min: number, max: number, fallback: number): number {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(min, Math.min(max, parsed));
}

export function NicknameModal({ initialName, onConfirm }: NicknameModalProps) {
  const [name, setName] = useState(
    initialName.startsWith('Operative #') ? '' : initialName
  );
  const [ageInput, setAgeInput] = useState('28');
  const [weightInput, setWeightInput] = useState('70');
  const [heightInput, setHeightInput] = useState('172');
  const [gender, setGender] = useState<Gender>('male');

  const age = clampInt(ageInput, 13, 90, 28);
  const weightKg = clampInt(weightInput, 30, 250, 70);
  const heightCm = clampInt(heightInput, 120, 230, 172);

  const recommendation = recommendStartingPoint({
    age,
    weightKg,
    heightCm,
    gender,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      nickname: sanitizeNickname(name),
      age,
      weightKg,
      heightCm,
      gender,
      recommendation,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060a]/90 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-red-500/35 bg-slate-950 p-6 text-slate-100 shadow-[0_0_45px_rgba(220,38,38,0.22)] space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-amber-500 text-white">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-amber-400">
              Setup Awal Operative (1×)
            </p>
            <h2 className="text-lg font-black text-white">
              Profil Tubuh & Titik Awal Latihan
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Nickname / Callsign (Tampil di Arena PvP)
            </label>
            <input
              autoFocus
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Contoh: Steaven (kosongkan: ${initialName})`}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Umur (thn)</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={ageInput}
                onChange={(e) => setAgeInput(e.target.value.replace(/\D/g, ''))}
                onBlur={() => setAgeInput(String(age))}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Berat (kg)</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={3}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value.replace(/\D/g, ''))}
                onBlur={() => setWeightInput(String(weightKg))}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Tinggi (cm)</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={3}
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value.replace(/\D/g, ''))}
                onBlur={() => setHeightInput(String(heightCm))}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="male">Pria</option>
                <option value="female">Wanita</option>
              </select>
            </div>
          </div>

          {/* Live Starting Point Recommendation */}
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs text-sky-100 space-y-1">
            <p className="font-bold text-sky-300">
              Rekomendasi Titik Awal:{' '}
              {recommendation.recommendedPhaseId === 'fase-00'
                ? 'Fase 00 • Mulai dari Nol'
                : 'Fase 01 • Beginner (Hari A–D)'}{' '}
              ({Math.round(recommendation.initialScaling * 100)}%)
            </p>
            <p className="text-[11px] text-slate-300">{recommendation.reason}</p>
            <p className="text-[10px] text-slate-400">
              *Data umur, berat, tinggi & gender bersifat privat dan tidak ditampilkan di leaderboard.
            </p>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 py-3 text-xs font-black uppercase tracking-wider text-white shadow-[0_0_24px_rgba(220,38,38,0.3)] hover:opacity-95 transition"
          >
            <Sparkles className="h-4 w-4" />
            Terapkan Titik Awal & Mulai Misi
          </button>
        </form>
      </div>
    </div>
  );
}
