'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Flame,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { EXERCISE_CATALOG } from '@/data/calisthenics28';
import { getAdjustedTarget } from '@/lib/adaptive';
import { ProgramDay, SetResult } from '@/types/workout';
import { ExerciseIllustration } from './ExerciseIllustration';

interface WorkoutPlayerProps {
  day: ProgramDay;
  scalingFactor: number;
  onComplete: (results: SetResult[], completionRatio: number, maxTestResult?: number) => void;
  onClose: () => void;
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // AudioContext blocked or unsupported
  }
}

export function WorkoutPlayer({ day, scalingFactor, onComplete, onClose }: WorkoutPlayerProps) {
  const [exIndex, setExIndex] = useState(0);
  const [setIndex, setSetIndex] = useState(0);
  const [results, setResults] = useState<SetResult[]>(() =>
    day.exercises.map((ex) => ({
      exerciseId: ex.id,
      exerciseKey: ex.exerciseKey,
      targetSets: ex.sets,
      targetPerSet: getAdjustedTarget(ex, scalingFactor),
      actualRepsPerSet: [],
    }))
  );

  // Rest timer state
  const [isResting, setIsResting] = useState(false);
  const [restRemaining, setRestRemaining] = useState(0);

  // Exercise countdown timer (for plank / mountain_climbers)
  const currentEx = day.exercises[exIndex];
  const exDef = currentEx ? EXERCISE_CATALOG[currentEx.exerciseKey] : null;
  const adjustedTarget = currentEx ? getAdjustedTarget(currentEx, scalingFactor) : 0;

  const isTimed = exDef?.metricType === 'seconds';
  const isMaxTest = exDef?.metricType === 'max_reps';

  const [timerRunning, setTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(isTimed ? adjustedTarget : 0);
  const [repInput, setRepInput] = useState<number>(isMaxTest ? 10 : adjustedTarget);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Countdown tick for Rest or Timed Exercise (transitions happen inside timeout callback)
  useEffect(() => {
    if (isResting) {
      timerRef.current = setTimeout(() => {
        setRestRemaining((r) => {
          if (r <= 1) {
            setIsResting(false);
            playBeep();
            return 0;
          }
          return r - 1;
        });
      }, 1000);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }

    if (isTimed && timerRunning) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            setTimerRunning(false);
            playBeep();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }
  }, [isResting, restRemaining, isTimed, timerRunning, timeLeft]);

  if (!currentEx || !exDef) return null;

  const finishWorkout = (updatedResults: SetResult[], maxTestVal?: number) => {
    let totalTarget = 0;
    let totalActual = 0;

    updatedResults.forEach((r) => {
      if (r.exerciseKey === 'max_push_ups') {
        totalTarget += 1;
        totalActual += (r.actualRepsPerSet[0] ?? 0) > 0 ? 1 : 0;
      } else {
        totalTarget += r.targetSets * r.targetPerSet;
        totalActual += r.actualRepsPerSet.reduce((sum, val) => sum + val, 0);
      }
    });

    const ratio = totalTarget > 0 ? Math.min(1, totalActual / totalTarget) : 1;
    onComplete(updatedResults, ratio, maxTestVal);
  };

  const handleCompleteSet = (actualValue: number) => {
    const nextResults = results.map((r, idx) =>
      idx === exIndex
        ? { ...r, actualRepsPerSet: [...r.actualRepsPerSet, Math.max(0, actualValue)] }
        : r
    );
    setResults(nextResults);

    const hasMoreSets = setIndex + 1 < currentEx.sets;
    const hasMoreExercises = exIndex + 1 < day.exercises.length;

    const resetInputsFor = (exercise: typeof currentEx) => {
      const def = EXERCISE_CATALOG[exercise.exerciseKey];
      const target = getAdjustedTarget(exercise, scalingFactor);
      setTimerRunning(false);
      setTimeLeft(def.metricType === 'seconds' ? target : 0);
      setRepInput(def.metricType === 'max_reps' ? 10 : target);
    };

    if (hasMoreSets) {
      setSetIndex((s) => s + 1);
      resetInputsFor(currentEx);
      if (currentEx.restSeconds > 0) {
        setRestRemaining(currentEx.restSeconds);
        setIsResting(true);
      }
    } else if (hasMoreExercises) {
      const nextEx = day.exercises[exIndex + 1];
      setExIndex((e) => e + 1);
      setSetIndex(0);
      resetInputsFor(nextEx);
      if (currentEx.restSeconds > 0) {
        setRestRemaining(currentEx.restSeconds);
        setIsResting(true);
      }
    } else {
      const maxTestVal = isMaxTest ? actualValue : undefined;
      finishWorkout(nextResults, maxTestVal);
    }
  };

  const totalSteps = day.exercises.reduce((sum, e) => sum + e.sets, 0);
  const completedSteps =
    day.exercises.slice(0, exIndex).reduce((sum, e) => sum + e.sets, 0) + setIndex;
  const progressPct = Math.round((completedSteps / Math.max(1, totalSteps)) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060a]/90 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl border border-red-500/35 bg-slate-950 text-slate-100 shadow-[0_0_40px_rgba(220,38,38,0.2)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              {day.title}
            </p>
            <h2 className="text-lg font-black uppercase tracking-wide">
              {isResting ? 'Waktu Istirahat' : exDef.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            aria-label="Tutup latihan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Overall Progress Bar */}
        <div className="h-1.5 w-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-red-600 via-amber-400 to-red-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {isResting ? (
            <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
              <div className="flex h-36 w-36 items-center justify-center rounded-full border-4 border-amber-400/50 bg-red-500/10 shadow-[0_0_30px_rgba(220,38,38,0.2)]">
                <span className="text-4xl font-extrabold tabular-nums text-amber-400">
                  {restRemaining}s
                </span>
              </div>
              <p className="text-sm text-slate-300">
                Tarik napas, siapkan set berikutnya: <strong className="text-white">{exDef.name}</strong> (Set {setIndex + 1}/{currentEx.sets})
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setRestRemaining((r) => r + 15)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium hover:bg-slate-700"
                >
                  +15 detik
                </button>
                <button
                  onClick={() => setIsResting(false)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 px-5 py-2 text-sm font-bold uppercase tracking-wider text-white hover:opacity-95"
                >
                  <SkipForward className="h-4 w-4" />
                  Lanjut Sekarang
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Visual Illustration */}
              <ExerciseIllustration exerciseKey={currentEx.exerciseKey} />

              {/* Exercise Info & Set Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-400">
                    Set {setIndex + 1} dari {currentEx.sets}
                  </span>
                  {scalingFactor < 1 && !isMaxTest && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Adaptive {Math.round(scalingFactor * 100)}%
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">{exDef.targetMuscles}</span>
              </div>

              {/* Form Cues */}
              <ul className="space-y-1 rounded-2xl bg-slate-800/50 p-3.5 text-xs text-slate-300">
                {exDef.formCues.map((cue, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>

              {/* Action Controls: Timed vs Reps vs Max Test */}
              {isTimed ? (
                <div className="flex flex-col items-center space-y-4 rounded-2xl border border-slate-800 bg-slate-950/50 p-5">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-400">
                    <Timer className="h-4 w-4 text-sky-400" />
                    Target Durasi: {adjustedTarget} detik
                  </div>
                  <div className="text-5xl font-black tabular-nums text-white">
                    {timeLeft}s
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => setTimerRunning((r) => !r)}
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-400"
                    >
                      {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {timerRunning ? 'Jeda' : 'Mulai Timer'}
                    </button>
                    <button
                      onClick={() => {
                        setTimerRunning(false);
                        setTimeLeft(adjustedTarget);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium hover:bg-slate-700"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset
                    </button>
                    <button
                      onClick={() => handleCompleteSet(adjustedTarget - timeLeft || adjustedTarget)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Selesai Set
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/50 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-400">
                        {isMaxTest ? 'Tes Maksimal (1 Set)' : 'Target Set Ini'}
                      </p>
                      <p className="text-2xl font-extrabold text-white">
                        {isMaxTest
                          ? 'Semaksimal Mungkin'
                          : `${adjustedTarget} reps${currentEx.perSide ? ' / sisi' : ''}`}
                      </p>
                    </div>
                    {isMaxTest ? (
                      <Trophy className="h-8 w-8 text-amber-400" />
                    ) : (
                      <Flame className="h-7 w-7 text-sky-400" />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <label className="text-sm text-slate-300">
                      {isMaxTest ? 'Hasil Max Push-Ups:' : 'Repetisi Tercapai:'}
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setRepInput((v) => Math.max(0, v - 1))}
                        className="h-10 w-10 rounded-xl border border-slate-700 bg-slate-800 text-lg font-bold hover:bg-slate-700"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={repInput}
                        onChange={(e) => setRepInput(Math.max(0, Number(e.target.value)))}
                        className="h-10 w-20 rounded-xl border border-slate-700 bg-slate-900 text-center text-lg font-bold text-white"
                      />
                      <button
                        onClick={() => setRepInput((v) => v + 1)}
                        className="h-10 w-10 rounded-xl border border-slate-700 bg-slate-800 text-lg font-bold hover:bg-slate-700"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCompleteSet(repInput)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 py-3 text-sm font-black uppercase tracking-wider text-white shadow-[0_0_24px_rgba(220,38,38,0.3)] hover:opacity-95 transition"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    {setIndex + 1 < currentEx.sets || exIndex + 1 < day.exercises.length
                      ? 'Simpan & Lanjut'
                      : 'Selesaikan Misi'}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
