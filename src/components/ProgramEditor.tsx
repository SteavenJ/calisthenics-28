'use client';

import React, { useRef, useState } from 'react';
import { Copy, Plus, Save, Trash2 } from 'lucide-react';
import { EXERCISE_CATALOG } from '@/data/calisthenics28';
import { DayType, ExerciseKey, ProgramDay, ProgramExercise, WorkoutProgram } from '@/types/workout';

interface ProgramEditorProps {
  programs: WorkoutProgram[];
  activeProgramId: string;
  onSaveProgram: (program: WorkoutProgram) => void;
  onSelectProgram: (programId: string) => void;
}

const EXERCISE_OPTIONS = Object.values(EXERCISE_CATALOG);

export function ProgramEditor({
  programs,
  activeProgramId,
  onSaveProgram,
  onSelectProgram,
}: ProgramEditorProps) {
  const active = programs.find((p) => p.id === activeProgramId) ?? programs[0];
  const [editing, setEditing] = useState<WorkoutProgram>(active);
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [savedNotice, setSavedNotice] = useState(false);
  const idCounterRef = useRef(1);
  const nextId = (prefix: string) => `${prefix}-${idCounterRef.current++}`;

  const selectedDay = editing.days.find((d) => d.dayNumber === selectedDayNum) ?? editing.days[0];

  const handleLoadProgram = (prog: WorkoutProgram) => {
    setEditing(structuredClone(prog));
    setSelectedDayNum(1);
    onSelectProgram(prog.id);
  };

  const handleCreateNew = () => {
    const id = nextId('custom');
    const days: ProgramDay[] = Array.from({ length: 14 }, (_, idx) => ({
      dayNumber: idx + 1,
      type: (idx + 1) % 4 === 0 ? 'rest' : 'workout',
      title: (idx + 1) % 4 === 0 ? 'Rest & Recovery' : `Day ${idx + 1} • Custom`,
      exercises:
        (idx + 1) % 4 === 0
          ? []
          : [
              {
                id: `c-${idx + 1}-1`,
                exerciseKey: 'push_ups',
                sets: 3,
                target: 10,
                restSeconds: 45,
              },
              {
                id: `c-${idx + 1}-2`,
                exerciseKey: 'squats',
                sets: 3,
                target: 12,
                restSeconds: 45,
              },
            ],
    }));

    const newProg: WorkoutProgram = {
      id,
      title: 'Program Custom Baru (14 Hari)',
      subtitle: 'Dibuat dengan Program Editor',
      durationDays: 14,
      createdAt: new Date().toISOString(),
      days,
    };
    setEditing(newProg);
    setSelectedDayNum(1);
    onSaveProgram(newProg);
    onSelectProgram(newProg.id);
  };

  const handleDuplicate = () => {
    const copy: WorkoutProgram = {
      ...structuredClone(editing),
      id: nextId('copy'),
      title: `${editing.title} (Versi Saya)`,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };
    setEditing(copy);
    onSaveProgram(copy);
    onSelectProgram(copy.id);
  };

  const updateDay = (updated: ProgramDay) => {
    setEditing((prev) => ({
      ...prev,
      days: prev.days.map((d) => (d.dayNumber === updated.dayNumber ? updated : d)),
    }));
  };

  const handleDayTypeChange = (type: DayType) => {
    if (!selectedDay) return;
    if (type === 'rest') {
      updateDay({ ...selectedDay, type: 'rest', title: `Day ${selectedDay.dayNumber} • Rest Day`, exercises: [] });
    } else if (type === 'test') {
      updateDay({
        ...selectedDay,
        type: 'test',
        title: `Day ${selectedDay.dayNumber} • Max Push-Ups Test`,
        exercises: [
          {
            id: `d${selectedDay.dayNumber}-test`,
            exerciseKey: 'max_push_ups',
            sets: 1,
            target: 0,
            restSeconds: 0,
          },
        ],
      });
    } else {
      updateDay({
        ...selectedDay,
        type: 'workout',
        title: `Day ${selectedDay.dayNumber} • Workout`,
        exercises: selectedDay.exercises.length
          ? selectedDay.exercises
          : [
              {
                id: nextId(`d${selectedDay.dayNumber}`),
                exerciseKey: 'push_ups',
                sets: 3,
                target: 10,
                restSeconds: 45,
              },
            ],
      });
    }
  };

  const handleAddExercise = () => {
    if (!selectedDay) return;
    const newEx: ProgramExercise = {
      id: nextId(`d${selectedDay.dayNumber}`),
      exerciseKey: 'push_ups',
      sets: 3,
      target: 10,
      restSeconds: 45,
    };
    updateDay({ ...selectedDay, type: 'workout', exercises: [...selectedDay.exercises, newEx] });
  };

  const handleUpdateExercise = (exId: string, patch: Partial<ProgramExercise>) => {
    if (!selectedDay) return;
    updateDay({
      ...selectedDay,
      exercises: selectedDay.exercises.map((e) => (e.id === exId ? { ...e, ...patch } : e)),
    });
  };

  const handleRemoveExercise = (exId: string) => {
    if (!selectedDay) return;
    updateDay({
      ...selectedDay,
      exercises: selectedDay.exercises.filter((e) => e.id !== exId),
    });
  };

  const handleSaveAll = () => {
    onSaveProgram(editing);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Program Switcher & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {programs.map((p) => (
            <button
              key={p.id}
              onClick={() => handleLoadProgram(p)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition ${
                editing.id === p.id
                  ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDuplicate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Copy className="h-3.5 w-3.5" />
            Duplikat
          </button>
          <button
            onClick={handleCreateNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" />
            Program Baru
          </button>
        </div>
      </div>

      {/* Program Metadata */}
      <div className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-400">Judul Program</label>
          <input
            maxLength={80}
            value={editing.title}
            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-400">Deskripsi Singkat</label>
          <input
            maxLength={160}
            value={editing.subtitle}
            onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Day Selector + Day Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Day Grid */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pilih Hari ({editing.days.length} Hari)
          </p>
          <div className="grid grid-cols-7 gap-1.5">
            {editing.days.map((d) => (
              <button
                key={d.dayNumber}
                onClick={() => setSelectedDayNum(d.dayNumber)}
                className={`h-9 rounded-lg text-xs font-bold transition ${
                  selectedDayNum === d.dayNumber
                    ? 'bg-sky-500 text-slate-950 ring-2 ring-sky-300'
                    : d.type === 'rest'
                    ? 'bg-slate-800/70 text-slate-400 hover:bg-slate-700'
                    : d.type === 'test'
                    ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {d.dayNumber}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Selected Day Editor */}
        {selectedDay && (
          <div className="lg:col-span-8 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold text-white">
                Edit Day {selectedDay.dayNumber}
              </h3>
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-950 p-1">
                {(['workout', 'rest', 'test'] as DayType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => handleDayTypeChange(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      selectedDay.type === t
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t === 'workout' ? 'Latihan' : t === 'rest' ? 'Rest Day' : 'Test Day'}
                  </button>
                ))}
              </div>
            </div>

            {selectedDay.type === 'rest' ? (
              <p className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">
                Hari ini ditandai sebagai <strong>Rest Day</strong> untuk pemulihan otot.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDay.exercises.map((ex) => {
                  const def = EXERCISE_CATALOG[ex.exerciseKey];
                  const isTimed = def.metricType === 'seconds';
                  const isMax = def.metricType === 'max_reps';
                  return (
                    <div
                      key={ex.id}
                      className="grid gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 sm:grid-cols-12 sm:items-end"
                    >
                      <div className="sm:col-span-5">
                        <label className="mb-1 block text-[11px] text-slate-400">Gerakan</label>
                        <select
                          value={ex.exerciseKey}
                          onChange={(e) =>
                            handleUpdateExercise(ex.id, {
                              exerciseKey: e.target.value as ExerciseKey,
                            })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
                        >
                          {EXERCISE_OPTIONS.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {!isMax && (
                        <>
                          <div className="sm:col-span-2">
                            <label className="mb-1 block text-[11px] text-slate-400">Set</label>
                            <input
                              type="number"
                              min={1}
                              value={ex.sets}
                              onChange={(e) =>
                                handleUpdateExercise(ex.id, {
                                  sets: Math.max(1, Number(e.target.value)),
                                })
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="mb-1 block text-[11px] text-slate-400">
                              {isTimed ? 'Durasi (detik)' : 'Repetisi / Set'}
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={ex.target}
                              onChange={(e) =>
                                handleUpdateExercise(ex.id, {
                                  target: Math.max(1, Number(e.target.value)),
                                })
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
                            />
                          </div>
                        </>
                      )}

                      <div className="sm:col-span-2 flex justify-end">
                        <button
                          onClick={() => handleRemoveExercise(ex.id)}
                          className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/10"
                          title="Hapus gerakan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {selectedDay.type === 'workout' && (
                  <button
                    onClick={handleAddExercise}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-700 px-4 py-2 text-xs font-semibold text-sky-400 hover:border-sky-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Gerakan
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              {savedNotice && (
                <span className="text-xs font-medium text-emerald-400">
                  Perubahan tersimpan!
                </span>
              )}
              <button
                onClick={handleSaveAll}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow hover:opacity-95"
              >
                <Save className="h-4 w-4" />
                Simpan Protokol
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
