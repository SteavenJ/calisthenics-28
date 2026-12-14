'use client';

import React, { useEffect, useState } from 'react';
import { Activity, ArrowLeft, Calendar, Dumbbell, Shield, Swords, Timer } from 'lucide-react';
import { CountdownParts, getCountdownParts } from '@/lib/countdown';

interface CountdownPageProps {
  targetIso?: string;
  onExitPreview?: () => void;
}

const DEFAULT_LAUNCH_ISO = '2027-01-01T00:00:00+08:00';

export function CountdownPage({
  targetIso = DEFAULT_LAUNCH_ISO,
  onExitPreview,
}: CountdownPageProps) {
  const [parts, setParts] = useState<CountdownParts>(() =>
    getCountdownParts(targetIso)
  );

  useEffect(() => {
    const id = setInterval(() => {
      setParts(getCountdownParts(targetIso));
    }, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05060a] px-4 py-12 text-slate-100">
      <style jsx>{`
        @keyframes arcPulse {
          0%, 100% { transform: scale(0.97); opacity: 0.45; }
          50% { transform: scale(1.04); opacity: 0.85; }
        }
        @keyframes slowSpin {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .mcu-arc { animation: arcPulse 3.6s ease-in-out infinite; }
        .mcu-ring { animation: slowSpin 38s linear infinite; }
      `}</style>

      {/* MCU Cosmic Nebula + Crimson/Gold Energy Glow */}
      <div className="pointer-events-none absolute -top-36 left-1/2 h-[420px] w-[520px] -translate-x-1/2 rounded-full bg-red-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-[100px] mcu-arc" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-sky-500/10 blur-[110px]" />

      {/* Stark-style Rotating HUD Ring */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] rounded-full border border-dashed border-red-500/15 mcu-ring" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-400/10" />

      {onExitPreview && (
        <button
          onClick={onExitPreview}
          className="fixed left-5 top-5 z-30 inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-slate-950/90 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-200 backdrop-blur hover:border-amber-400 hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-amber-400" />
          Kembali ke Dashboard (Dev)
        </button>
      )}

      <div className="relative z-10 mx-auto max-w-3xl text-center space-y-8">
        {/* MCU Phase / Protocol Emblem */}
        <div className="inline-flex items-center gap-3 rounded-md border border-red-500/40 bg-gradient-to-r from-red-950/70 via-slate-950/90 to-amber-950/50 px-4 py-2 shadow-[0_0_25px_rgba(220,38,38,0.2)] backdrop-blur">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-gradient-to-br from-red-600 to-amber-500 text-white shadow">
            <Dumbbell className="h-4 w-4" />
          </div>
          <span className="text-xs font-black tracking-[0.22em] uppercase text-white">
            Calisthenics 28
          </span>
          <span className="h-3.5 w-px bg-red-500/40" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase text-amber-400">
            <Calendar className="h-3.5 w-3.5" />1 Januari 2027
          </span>
        </div>

        {/* Hero Headline */}
        <div className="space-y-4">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.35em] text-red-400">
            Initiative • Phase 00 → 04
          </p>
          <h1 className="text-4xl font-black uppercase tracking-tight text-white sm:text-6xl leading-[1.08]">
            Mulai Tahun Baru dengan{' '}
            <span className="bg-gradient-to-r from-red-500 via-amber-400 to-red-500 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(245,158,11,0.25)]">
              Tubuh dan Kekuatan Baru
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-slate-300/90 sm:text-base">
            Program latihan calisthenics dari nol hingga mahir-tanpa gym, dengan panduan gerakan interaktif, target adaptif
          </p>
        </div>

        {/* Live 4-Unit Countdown Monoliths (MCU HUD Style) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            { label: 'Hari', value: pad(parts.days) },
            { label: 'Jam', value: pad(parts.hours) },
            { label: 'Menit', value: pad(parts.minutes) },
            { label: 'Detik', value: pad(parts.seconds) },
          ].map((item) => (
            <div
              key={item.label}
              className="group relative overflow-hidden rounded-xl border border-red-500/30 bg-gradient-to-b from-slate-900/95 to-slate-950/95 px-4 py-6 shadow-[0_0_30px_rgba(220,38,38,0.12)] backdrop-blur"
            >
              {/* Top Metallic Accent Bar */}
              <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-80" />
              <p className="text-4xl font-black tabular-nums tracking-tight text-white sm:text-5xl">
                {item.value}
              </p>
              <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.25em] text-amber-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        {/* Teaser Pillars (Stark / Avengers HUD Cards) */}
        <div className="grid gap-3 pt-2 text-left sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-red-500/40 transition">
            <Timer className="h-5 w-5 text-sky-400" />
            <h2 className="mt-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
              Panduan & Timer
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Animasi gerakan interaktif dan timer otomatis untuk setiap set latihan.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-amber-400/40 transition">
            <Activity className="h-5 w-5 text-amber-400" />
            <h2 className="mt-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
              Target Adaptif
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Intensitas otomatis menyesuaikan kemampuan agar progres tetap konsisten.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-red-500/40 transition">
            <Swords className="h-5 w-5 text-red-400" />
            <h2 className="mt-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
              PvP Squad
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Ajak teman dengan Invite Code dan kejar klasemen poin bersama.
            </p>
          </div>
        </div>

        {/* Footer Note */}
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
          <Shield className="h-3.5 w-3.5 text-red-500" />
          Protokol Terbuka Otomatis • 1 Januari 2027
        </p>
      </div>
    </div>
  );
}
