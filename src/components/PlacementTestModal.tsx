'use client';

import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck, ShieldAlert, X } from 'lucide-react';
import { evaluatePlacementTest, PlacementTestResult } from '@/data/phases';

interface PlacementTestModalProps {
  onApplyPhase: (phaseId: 'fase-00' | 'fase-01', summary: string) => void;
  onClose: () => void;
}

export function PlacementTestModal({ onApplyPhase, onClose }: PlacementTestModalProps) {
  const [inclinePushUps, setInclinePushUps] = useState(10);
  const [plankSeconds, setPlankSeconds] = useState(30);
  const [boxSquats, setBoxSquats] = useState(15);
  const [cleanPullUps, setCleanPullUps] = useState(0);
  const [hasJointSensitivity, setHasJointSensitivity] = useState(false);
  const [result, setResult] = useState<PlacementTestResult | null>(null);

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = evaluatePlacementTest({
      inclinePushUps,
      plankSeconds,
      boxSquats,
      hasJointSensitivity,
      cleanPullUps,
    });
    setResult(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060a]/90 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-red-500/35 bg-slate-950 text-slate-100 shadow-[0_0_40px_rgba(220,38,38,0.2)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white">Tes Penempatan 2 Menit</h2>
              <p className="text-xs text-slate-400">
                Tentukan fase awal terbaik sesuai kondisi tubuh Anda
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Tutup tes"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleEvaluate} className="p-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Incline Push-Up di Meja (target: 10)
              </label>
              <input
                type="number"
                min={0}
                value={inclinePushUps}
                onChange={(e) => setInclinePushUps(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Forearm Plank (detik, target: 30s)
              </label>
              <input
                type="number"
                min={0}
                value={plankSeconds}
                onChange={(e) => setPlankSeconds(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Box Squat ke Kursi (target: 15)
              </label>
              <input
                type="number"
                min={0}
                value={boxSquats}
                onChange={(e) => setBoxSquats(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Clean Pull-Ups di Bar (opsional)
              </label>
              <input
                type="number"
                min={0}
                value={cleanPullUps}
                onChange={(e) => setCleanPullUps(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={hasJointSensitivity}
              onChange={(e) => setHasJointSensitivity(e.target.checked)}
              className="mt-0.5 rounded border-slate-600"
            />
            <span>
              <strong className="text-white">Sensitivitas Sendi / Lutut / Punggung Bawah</strong> —
              atau baru mulai olahraga setelah lama duduk bekerja (disarankan mulai aman dari Fase 00).
            </span>
          </label>

          {result && (
            <div className="space-y-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
              <div className="flex items-center gap-2 font-bold text-emerald-300">
                {result.recommendedPhaseId === 'fase-00' ? (
                  <ShieldAlert className="h-4 w-4 text-amber-400" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
                Rekomendasi:{' '}
                {result.recommendedPhaseId === 'fase-00'
                  ? 'Fase 00 • Mulai dari Nol'
                  : 'Fase 01 • Beginner (Hari A–D)'}
              </div>
              <p>{result.summary}</p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="submit"
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-700"
            >
              Analisa Hasil Tes
            </button>
            {result && (
              <button
                type="button"
                onClick={() => onApplyPhase(result.recommendedPhaseId, result.summary)}
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                Aktifkan Fase Ini
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
