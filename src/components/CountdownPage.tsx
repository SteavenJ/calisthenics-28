'use client';

import React, { useEffect, useState } from 'react';
import { Activity, ArrowLeft, Calendar, Dumbbell, Sparkles, Swords, Timer } from 'lucide-react';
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
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-slate-100">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-sky-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />

      {onExitPreview && (
        <button
          onClick={onExitPreview}
          className="fixed left-5 top-5 z-30 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/90 px-4 py-2 text-xs font-bold text-slate-200 backdrop-blur hover:border-sky-500 hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Dashboard (Dev)
        </button>
      )}

      <div className="relative z-10 mx-auto max-w-3xl text-center space-y-8">
        {/* Brand Emblem */}
        <div className="inline-flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/80 px-4 py-2 backdrop-blur">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-emerald-400 text-slate-950">
            <Dumbbell className="h-4 w-4" />
          </div>
          <span className="text-xs font-extrabold tracking-widest uppercase text-slate-200">
            Calisthenics 28
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
            <Calendar className="h-3.5 w-3.5" />1 Januari 2027
          </span>
        </div>

        {/* Hero Headline */}
        <div className="space-y-3">
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
            Mulai Tahun Baru dengan{' '}
            <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
              Kekuatan Nyata
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-sm text-slate-400 sm:text-base">
            Program latihan calisthenics 28 hari terstruktur dari nol hingga mahir—tanpa gym,
            dengan panduan gerakan interaktif, target adaptif, dan tantangan PvP bersama teman.
          </p>
        </div>

        {/* Live 4-Unit Countdown Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            { label: 'Hari', value: pad(parts.days) },
            { label: 'Jam', value: pad(parts.hours) },
            { label: 'Menit', value: pad(parts.minutes) },
            { label: 'Detik', value: pad(parts.seconds) },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-3xl border border-slate-800 bg-slate-900/80 px-4 py-6 shadow-xl backdrop-blur"
            >
              <p className="text-4xl font-black tabular-nums text-white sm:text-5xl">
                {item.value}
              </p>
              <p className="mt-1.5 text-xs font-bold uppercase tracking-widest text-sky-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        {/* Teaser Pillars (No Challenge Details Exposed) */}
        <div className="grid gap-3 pt-2 text-left sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
            <Timer className="h-5 w-5 text-sky-400" />
            <h2 className="mt-2.5 text-sm font-bold text-white">Panduan & Timer</h2>
            <p className="mt-1 text-xs text-slate-400">
              Animasi gerakan jelas dan timer otomatis untuk setiap set latihan.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
            <Activity className="h-5 w-5 text-emerald-400" />
            <h2 className="mt-2.5 text-sm font-bold text-white">Target Adaptif</h2>
            <p className="mt-1 text-xs text-slate-400">
              Intensitas otomatis menyesuaikan kemampuan agar tetap konsisten.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
            <Swords className="h-5 w-5 text-amber-400" />
            <h2 className="mt-2.5 text-sm font-bold text-white">PvP Squad</h2>
            <p className="mt-1 text-xs text-slate-400">
              Ajak teman dengan Invite Code dan kejar klasemen poin bersama.
            </p>
          </div>
        </div>

        {/* Footer Note */}
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
          Akses penuh terbuka otomatis pada 1 Januari 2027
        </p>
      </div>
    </div>
  );
}
