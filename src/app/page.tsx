'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cloud,
  Download,
  Dumbbell,
  Edit3,
  Flame,
  LogOut,
  Play,
  Sliders,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { EXERCISE_CATALOG } from '@/data/calisthenics28';
import { getExpressDay } from '@/data/phases';
import {
  calculateSessionXP,
  computeNextScalingFactor,
  getAdjustedTarget,
  isDayLocked,
} from '@/lib/adaptive';
import {
  detectMissedDays,
  generateICS,
  getCalendarStatus,
  getDayDateInfo,
  getTodayLocalIso,
} from '@/lib/calendarSync';
import { resolveDevSession, shouldShowCountdown } from '@/lib/devGate';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  createCloudRoom,
  ensureCloudSession,
  fetchCloudLogs,
  fetchCloudProfile,
  fetchCloudRooms,
  fetchGlobalLeaderboard,
  insertCloudLog,
  joinCloudRoomByCode,
  subscribePvPRealtime,
  upsertCloudProfile,
} from '@/lib/supabaseSync';
import {
  DEFAULT_PROFILE,
  DEFAULT_ROOMS,
  hasSetNickname,
  loadLogs,
  loadProfile,
  loadPrograms,
  loadRooms,
  markNicknameSet,
  resetProgressStorage,
  saveLogs,
  saveProfile,
  savePrograms,
  saveRooms,
  SEED_GLOBAL_PLAYERS,
} from '@/lib/storage';
import { AuthModal } from '@/components/AuthModal';
import { CountdownPage } from '@/components/CountdownPage';
import { NicknameModal } from '@/components/NicknameModal';
import { PlacementTestModal } from '@/components/PlacementTestModal';
import { ProgramEditor } from '@/components/ProgramEditor';
import { PvPLeaderboard } from '@/components/PvPLeaderboard';
import { PwaInstallButton } from '@/components/PwaInstallButton';
import { WorkoutPlayer } from '@/components/WorkoutPlayer';
import {
  PvPRoom,
  SetResult,
  UserProfile,
  WorkoutLog,
  WorkoutProgram,
} from '@/types/workout';

type TabKey = 'workout' | 'pvp' | 'editor';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<TabKey>('workout');

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [programs, setPrograms] = useState<WorkoutProgram[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [rooms, setRooms] = useState<PvPRoom[]>(DEFAULT_ROOMS);

  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [playingDayNum, setPlayingDayNum] = useState<number | null>(null);
  const [expressMode, setExpressMode] = useState(false);
  const [showPlacementTest, setShowPlacementTest] = useState(false);
  const [previewCountdown, setPreviewCountdown] = useState(false);
  const [lockedToCountdown, setLockedToCountdown] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [cloudUser, setCloudUser] = useState<{ id: string; email: string } | null>(null);
  const [cloudGlobalPlayers, setCloudGlobalPlayers] = useState(SEED_GLOBAL_PLAYERS);
  const [adaptiveFeedback, setAdaptiveFeedback] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const rawProfile = loadProfile();
      const p: UserProfile = {
        ...DEFAULT_PROFILE,
        ...rawProfile,
        startDate: rawProfile.startDate || '2027-01-01',
      };
      const progs = loadPrograms();
      let l = loadLogs();
      const r = loadRooms();

      const activeProg =
        progs.find((pr) => pr.id === p.activeProgramId) ?? progs[0];
      const todayIso = getTodayLocalIso();
      const cal = getCalendarStatus(p.startDate, todayIso, activeProg.durationDays);
      const missed = detectMissedDays(activeProg, l, p.startDate, todayIso);

      let nextProfile = p;
      if (missed.length > 0) {
        let nextScaling = p.scalingFactor;
        let lastReason = '';
        const missedLogs: WorkoutLog[] = missed.map((dayNum) => {
          const res = computeNextScalingFactor(nextScaling, 0, true);
          nextScaling = res.nextScaling;
          lastReason = res.reason;
          return {
            id: `auto-miss-${dayNum}-${Date.now()}`,
            programId: activeProg.id,
            dayNumber: dayNum,
            completedAt: new Date().toISOString(),
            completionRatio: 0,
            scalingUsed: p.scalingFactor,
            xpEarned: 0,
            results: [],
            status: 'missed',
          };
        });
        l = [...missedLogs, ...l];
        saveLogs(l);
        nextProfile = {
          ...p,
          streak: 0,
          scalingFactor: nextScaling,
          currentDay: cal.activeDayNumber,
        };
        saveProfile(nextProfile);
        setAdaptiveFeedback(
          `${missed.length} hari latihan terlewat terdeteksi otomatis. ${lastReason}`
        );
      } else if (cal.status === 'active' && cal.activeDayNumber > p.currentDay) {
        nextProfile = { ...p, currentDay: cal.activeDayNumber };
        saveProfile(nextProfile);
      }

      setProfile(nextProfile);
      setPrograms(progs);
      setLogs(l);
      setRooms(r);
      setSelectedDayNum(
        cal.status === 'active' ? cal.activeDayNumber : nextProfile.currentDay
      );
      void resolveDevSession().then((hasDev) => {
        const mustLock = shouldShowCountdown({
          hostname: window.location.hostname,
          hasDevSession: hasDev,
          launchIso: `${nextProfile.startDate}T00:00:00+08:00`,
        });
        setLockedToCountdown(mustLock);
        if (!mustLock && !hasSetNickname()) {
          setShowNicknameModal(true);
        }
        setMounted(true);
      });

      // Auto-connect existing or anonymous Supabase session if configured
      if (isSupabaseConfigured) {
        void ensureCloudSession().then(async (sessionUser) => {
          if (sessionUser) {
            setCloudUser({ id: sessionUser.id, email: sessionUser.email });
            const [cProf, cLogs, cBoard, cRooms] = await Promise.all([
              fetchCloudProfile(sessionUser.id),
              fetchCloudLogs(sessionUser.id),
              fetchGlobalLeaderboard(),
              fetchCloudRooms(sessionUser.id),
            ]);
            if (cProf) {
              setProfile(cProf);
              saveProfile(cProf);
            } else {
              await upsertCloudProfile(sessionUser.id, {
                ...nextProfile,
                id: sessionUser.id,
              });
            }
            if (cLogs.length > 0) {
              setLogs(cLogs);
              saveLogs(cLogs);
            }
            if (cBoard.length > 0) {
              setCloudGlobalPlayers(cBoard);
            }
            if (cRooms.length > 0) {
              setRooms(cRooms);
              saveRooms(cRooms);
            }
          }
        });
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Realtime PvP subscription when signed in
  useEffect(() => {
    if (!cloudUser) return;
    return subscribePvPRealtime(() => {
      void fetchGlobalLeaderboard().then((board) => {
        if (board.length > 0) setCloudGlobalPlayers(board);
      });
      void fetchCloudRooms(cloudUser.id).then((cRooms) => {
        if (cRooms.length > 0) {
          setRooms(cRooms);
          saveRooms(cRooms);
        }
      });
    });
  }, [cloudUser]);

  if (!mounted || programs.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Memuat program Calisthenics 28...
      </div>
    );
  }

  if (lockedToCountdown) {
    return <CountdownPage targetIso={`${profile.startDate}T00:00:00+08:00`} />;
  }

  if (previewCountdown) {
    return (
      <CountdownPage
        targetIso={`${profile.startDate}T00:00:00+08:00`}
        onExitPreview={() => setPreviewCountdown(false)}
      />
    );
  }

  const activeProgram =
    programs.find((p) => p.id === profile.activeProgramId) ?? programs[0];
  const todayIso = getTodayLocalIso();
  const calendarStatus = getCalendarStatus(
    profile.startDate,
    todayIso,
    activeProgram.durationDays
  );
  const selectedDayDate = getDayDateInfo(profile.startDate, selectedDayNum);
  const rawSelectedDay =
    activeProgram.days.find((d) => d.dayNumber === selectedDayNum) ??
    activeProgram.days[0];
  const selectedDay = expressMode ? getExpressDay(rawSelectedDay) : rawSelectedDay;
  const rawPlayingDay =
    playingDayNum !== null
      ? activeProgram.days.find((d) => d.dayNumber === playingDayNum) ?? null
      : null;
  const playingDay =
    rawPlayingDay && expressMode ? getExpressDay(rawPlayingDay) : rawPlayingDay;

  const updateProfile = (next: UserProfile) => {
    setProfile(next);
    saveProfile(next);
    if (cloudUser) {
      void upsertCloudProfile(cloudUser.id, next);
    }
  };

  const handleCompleteWorkout = (
    results: SetResult[],
    completionRatio: number,
    maxTestResult?: number
  ) => {
    if (!playingDay || isDayLocked(logs, activeProgram.id, playingDay.dayNumber)) {
      setPlayingDayNum(null);
      return;
    }
    const isTest = playingDay.type === 'test';
    const nextStreak = profile.streak + 1;
    const xpEarned = calculateSessionXP(
      completionRatio,
      nextStreak,
      isTest,
      maxTestResult
    );

    const { nextScaling, reason } = computeNextScalingFactor(
      profile.scalingFactor,
      completionRatio,
      false
    );

    const newLog: WorkoutLog = {
      id: `log-${Date.now()}`,
      programId: activeProgram.id,
      dayNumber: playingDay.dayNumber,
      completedAt: new Date().toISOString(),
      completionRatio,
      scalingUsed: profile.scalingFactor,
      xpEarned,
      maxTestResult,
      results,
      status: completionRatio >= 0.8 ? 'completed' : 'partial',
    };

    const nextLogs = [newLog, ...logs];
    setLogs(nextLogs);
    saveLogs(nextLogs);
    if (cloudUser) {
      void insertCloudLog(cloudUser.id, newLog);
    }

    const nextDay = Math.min(
      activeProgram.durationDays,
      Math.max(profile.currentDay, playingDay.dayNumber + 1)
    );

    updateProfile({
      ...profile,
      xp: profile.xp + xpEarned,
      streak: nextStreak,
      scalingFactor: nextScaling,
      currentDay: nextDay,
      bestMaxPushUps: maxTestResult
        ? Math.max(profile.bestMaxPushUps, maxTestResult)
        : profile.bestMaxPushUps,
    });

    setAdaptiveFeedback(
      `+${xpEarned} XP diraih! ${reason}`
    );
    setPlayingDayNum(null);
    setSelectedDayNum(nextDay);
  };

  const handleCompleteRestDay = () => {
    if (isDayLocked(logs, activeProgram.id, selectedDay.dayNumber)) return;
    const nextStreak = profile.streak + 1;
    const xpEarned = 50;
    const newLog: WorkoutLog = {
      id: `log-${Date.now()}`,
      programId: activeProgram.id,
      dayNumber: selectedDay.dayNumber,
      completedAt: new Date().toISOString(),
      completionRatio: 1,
      scalingUsed: profile.scalingFactor,
      xpEarned,
      results: [],
      status: 'completed',
    };
    const nextLogs = [newLog, ...logs];
    setLogs(nextLogs);
    saveLogs(nextLogs);
    if (cloudUser) {
      void insertCloudLog(cloudUser.id, newLog);
    }

    const nextDay = Math.min(
      activeProgram.durationDays,
      Math.max(profile.currentDay, selectedDay.dayNumber + 1)
    );

    updateProfile({
      ...profile,
      xp: profile.xp + xpEarned,
      streak: nextStreak,
      currentDay: nextDay,
    });

    setAdaptiveFeedback(`Rest Day selesai (+${xpEarned} XP)! Otot siap untuk sesi berikutnya.`);
    setSelectedDayNum(nextDay);
  };

  const handleSimulateMissedDay = () => {
    const { nextScaling, reason } = computeNextScalingFactor(
      profile.scalingFactor,
      0,
      true
    );
    const missedLog: WorkoutLog = {
      id: `log-${Date.now()}`,
      programId: activeProgram.id,
      dayNumber: selectedDay.dayNumber,
      completedAt: new Date().toISOString(),
      completionRatio: 0,
      scalingUsed: profile.scalingFactor,
      xpEarned: 0,
      results: [],
      status: 'missed',
    };
    const nextLogs = [missedLog, ...logs];
    setLogs(nextLogs);
    saveLogs(nextLogs);

    updateProfile({
      ...profile,
      streak: 0,
      scalingFactor: nextScaling,
    });
    setAdaptiveFeedback(reason);
  };

  const handleSaveProgram = (updated: WorkoutProgram) => {
    const exists = programs.some((p) => p.id === updated.id);
    const nextPrograms = exists
      ? programs.map((p) => (p.id === updated.id ? updated : p))
      : [...programs, updated];
    setPrograms(nextPrograms);
    savePrograms(nextPrograms);
  };

  const handleSelectProgram = (programId: string) => {
    updateProfile({
      ...profile,
      activeProgramId: programId,
      currentDay: 1,
    });
    setSelectedDayNum(1);
  };

  const handleCreateRoom = async (room: PvPRoom): Promise<PvPRoom | null> => {
    if (cloudUser) {
      const cloudCreated = await createCloudRoom(cloudUser.id, room);
      if (cloudCreated) {
        const nextRooms = [cloudCreated, ...rooms.filter((r) => r.code !== cloudCreated.code)];
        setRooms(nextRooms);
        saveRooms(nextRooms);
        return cloudCreated;
      }
    }
    const nextRooms = [room, ...rooms];
    setRooms(nextRooms);
    saveRooms(nextRooms);
    return room;
  };

  const handleJoinRoom = async (code: string): Promise<string | null> => {
    const normalized = code.trim().toUpperCase();
    if (cloudUser) {
      const joinedCloud = await joinCloudRoomByCode(cloudUser.id, normalized);
      if (joinedCloud) {
        const nextRooms = [
          joinedCloud,
          ...rooms.filter((r) => r.code.toUpperCase() !== joinedCloud.code.toUpperCase()),
        ];
        setRooms(nextRooms);
        saveRooms(nextRooms);
        return joinedCloud.id;
      }
    }
    const found = rooms.find((r) => r.code.toUpperCase() === normalized);
    return found ? found.id : null;
  };

  const handleExportICS = () => {
    const ics = generateICS(activeProgram, profile.startDate);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProgram.id}-${profile.startDate}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetProgress = () => {
    const fresh = resetProgressStorage();
    setProfile(fresh);
    setLogs([]);
    setSelectedDayNum(1);
    setAdaptiveFeedback('Progres latihan berhasil direset ke kondisi awal (Day 1, 0 XP).');
  };

  const getDayStatus = (dayNumber: number) => {
    const dayLogs = logs.filter(
      (l) => l.programId === activeProgram.id && l.dayNumber === dayNumber
    );
    if (dayLogs.some((l) => l.status === 'completed')) return 'completed';
    if (dayLogs.some((l) => l.status === 'partial')) return 'partial';
    if (dayLogs.some((l) => l.status === 'missed')) return 'missed';
    return 'pending';
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* MCU Ambient Nebula Glow */}
      <div className="pointer-events-none fixed -top-40 left-1/2 h-[420px] w-[580px] -translate-x-1/2 rounded-full bg-red-600/15 blur-[130px]" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 h-80 w-80 rounded-full bg-amber-500/10 blur-[120px]" />

    <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Top Navbar */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-500/30 bg-slate-950/90 px-6 py-4 shadow-[0_0_30px_rgba(220,38,38,0.12)] backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-amber-500 text-white shadow-lg">
            <Dumbbell className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-wider text-white">
              Calisthenics 28
            </h1>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400/90">
              Stark Protocol • Phase 00–04
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-1.5">
          <button
            onClick={() => setTab('workout')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              tab === 'workout'
                ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="h-4 w-4" />
            Misi Latihan
          </button>
          <button
            onClick={() => setTab('pvp')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              tab === 'pvp'
                ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Swords className="h-4 w-4" />
            Arena PvP
          </button>
          <button
            onClick={() => setTab('editor')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              tab === 'editor'
                ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="h-4 w-4" />
            Mission Editor
          </button>
          <button
            onClick={() => setPreviewCountdown(true)}
            className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-amber-400 hover:bg-amber-500/15 transition"
            title="Lihat desain Countdown Page untuk user biasa"
          >
            <Clock className="h-4 w-4" />
            Preview Countdown
          </button>
          <PwaInstallButton />
          {isSupabaseConfigured && (
            cloudUser ? (
              <button
                onClick={async () => {
                  const sb = getSupabaseClient();
                  if (sb) await sb.auth.signOut();
                  setCloudUser(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition"
                title={`Terhubung sebagai ${cloudUser.email} (klik untuk keluar)`}
              >
                <LogOut className="h-3.5 w-3.5" />
                Cloud Aktif
              </button>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/25 transition"
                title="Masuk untuk sinkronisasi Supabase"
              >
                <Cloud className="h-3.5 w-3.5" />
                Cloud Sync
              </button>
            )
          )}
        </nav>
      </header>

      {/* Stats Strip (MCU HUD Cards) */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative overflow-hidden flex items-center justify-between rounded-2xl border border-red-500/25 bg-slate-950/85 p-4">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-red-500/70 to-transparent" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Operative</p>
            {editingName ? (
              <input
                autoFocus
                maxLength={40}
                value={profile.displayName}
                onChange={(e) =>
                  updateProfile({ ...profile, displayName: e.target.value })
                }
                onBlur={() => setEditingName(false)}
                onKeyDown={(e) => e.key === 'Enter' && setEditingName(false)}
                className="mt-1 w-32 rounded-lg border border-amber-400 bg-slate-950 px-2 py-0.5 text-sm font-bold text-white"
              />
            ) : (
              <button
                onClick={() => setEditingName(true)}
                className="mt-0.5 inline-flex items-center gap-1.5 text-base font-extrabold text-white hover:text-amber-400"
              >
                {profile.displayName}
                <Edit3 className="h-3.5 w-3.5 text-slate-500" />
              </button>
            )}
          </div>
          <span className="rounded-lg border border-red-500/30 bg-red-500/15 px-2.5 py-1 text-xs font-extrabold text-amber-300">
            Misi {profile.currentDay}/{activeProgram.durationDays}
          </span>
        </div>

        <div className="relative overflow-hidden flex items-center justify-between rounded-2xl border border-red-500/25 bg-slate-950/85 p-4">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400/80 to-transparent" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Power Score</p>
            <p className="text-xl font-black text-amber-400">{profile.xp} XP</p>
          </div>
          <Zap className="h-7 w-7 text-amber-400/80" />
        </div>

        <div className="relative overflow-hidden flex items-center justify-between rounded-2xl border border-red-500/25 bg-slate-950/85 p-4">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-red-500/70 to-transparent" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Combat Streak</p>
            <p className="text-xl font-black text-red-400">
              {profile.streak} Hari
            </p>
          </div>
          <Flame className="h-7 w-7 text-red-500/80" />
        </div>

        <div className="relative overflow-hidden flex items-center justify-between rounded-2xl border border-sky-500/30 bg-slate-950/85 p-4">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-400/90">
              J.A.R.V.I.S. Sync
            </p>
            <p className="text-xl font-black text-sky-400">
              {Math.round(profile.scalingFactor * 100)}%
            </p>
          </div>
          <Activity className="h-7 w-7 text-sky-400/80" />
        </div>
      </section>

      {/* Adaptive Feedback Banner */}
      {adaptiveFeedback && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-500/30 bg-sky-500/10 px-5 py-3 text-xs text-sky-200">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-sky-400" />
            <span>{adaptiveFeedback}</span>
          </div>
          <button
            onClick={() => setAdaptiveFeedback(null)}
            className="text-sky-400 hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Main Content by Tab */}
      {tab === 'workout' && (
        <div className="space-y-4">
          {/* Program & Phase Switcher + Calendar Sync + Tes 2 Menit */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {programs.map((prog) => (
                <button
                  key={prog.id}
                  onClick={() => handleSelectProgram(prog.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                    activeProgram.id === prog.id
                      ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white shadow'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {prog.title.split('•')[0].trim()}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/30 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300"
                title="J.A.R.V.I.S. Calendar Sync"
              >
                <span className="text-sky-400 font-semibold">Mulai:</span>
                <input
                  type="date"
                  value={profile.startDate}
                  onChange={(e) =>
                    e.target.value &&
                    updateProfile({ ...profile, startDate: e.target.value })
                  }
                  className="bg-transparent font-bold text-sky-300 focus:outline-none"
                />
              </label>

              <button
                onClick={handleExportICS}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
                title="J.A.R.V.I.S. • Unduh jadwal 28 hari ke Google / Apple Calendar"
              >
                <Download className="h-3.5 w-3.5" />
                Export .ics
              </button>

              <button
                onClick={() => setShowPlacementTest(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.15)] hover:bg-emerald-500/25"
                title="Time Stone • Evaluasi Awal 2 Menit"
              >
                <ClipboardCheck className="h-4 w-4" />
                Tes 2 Menit (Cek Fase)
              </button>
            </div>
          </div>

          {calendarStatus.status === 'upcoming' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs text-indigo-200">
              <span>
                Jadwal tersinkron dengan kalender nyata: dimulai dalam{' '}
                <strong className="text-white">
                  {calendarStatus.daysUntilStart} hari
                </strong>{' '}
                ({getDayDateInfo(profile.startDate, 1).weekday},{' '}
                {getDayDateInfo(profile.startDate, 1).shortDate}{' '}
                {profile.startDate.slice(0, 4)}). Anda tetap bisa latihan/uji coba lebih awal!
              </span>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: 28-Day Schedule Grid */}
          <div className="lg:col-span-7 space-y-4 rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">
                  {activeProgram.title}
                </h2>
                <p className="text-xs text-slate-400">{activeProgram.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleSimulateMissedDay}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-slate-700"
                  title="Uji logika Opsi B: menurunkan target sesi berikutnya jika hari terlewat"
                >
                  Simulasi Terlewat (Uji Adaptif)
                </button>
                <button
                  onClick={handleResetProgress}
                  className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                  title="Hapus seluruh progres dan kembali ke Day 1"
                >
                  Reset Progres
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {activeProgram.days.map((d) => {
                const status = getDayStatus(d.dayNumber);
                const isSelected = selectedDayNum === d.dayNumber;
                const isCurrent = profile.currentDay === d.dayNumber;
                const dateInfo = getDayDateInfo(profile.startDate, d.dayNumber);

                return (
                  <button
                    key={d.dayNumber}
                    onClick={() => setSelectedDayNum(d.dayNumber)}
                    className={`relative flex flex-col items-start justify-between rounded-xl border p-2.5 text-left transition min-h-[84px] ${
                      isSelected
                        ? 'border-amber-400 bg-red-500/15 ring-2 ring-red-500/40'
                        : d.type === 'rest'
                        ? 'border-slate-800/80 bg-slate-950/70 text-slate-400 hover:border-slate-700'
                        : d.type === 'test'
                        ? 'border-amber-500/40 bg-amber-500/10 hover:border-amber-400'
                        : 'border-slate-800 bg-slate-900/60 hover:border-red-500/40'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-[11px] font-extrabold text-slate-300">
                        D{d.dayNumber}
                      </span>
                      {status === 'completed' && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                      {status === 'missed' && (
                        <span className="h-2 w-2 rounded-full bg-rose-400" />
                      )}
                    </div>

                    <span className="text-[9px] font-medium text-slate-400">
                      {dateInfo.weekday}, {dateInfo.shortDate}
                    </span>

                    <span className="mt-1 text-[10px] font-semibold leading-tight text-slate-300">
                      {d.type === 'rest'
                        ? 'REST DAY'
                        : d.type === 'test'
                        ? 'MAX TEST'
                        : d.title.startsWith('Hari ')
                        ? `${d.title.split('•')[0].trim()} (${d.exercises.length})`
                        : `${d.exercises.length} Gerakan`}
                    </span>

                    {isCurrent && (
                      <span className="mt-1 rounded bg-gradient-to-r from-red-600 to-amber-500 px-1.5 py-0.5 text-[9px] font-black text-white">
                        AKTIF
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Day Detail Card */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5 rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                  Day {selectedDay.dayNumber} • {selectedDayDate.weekday}, {selectedDayDate.shortDate}
                </span>
                <div className="flex items-center gap-2">
                  {selectedDay.type !== 'rest' && (
                    <button
                      onClick={() => setExpressMode((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        expressMode
                          ? 'bg-amber-500 text-slate-950'
                          : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                      title="Versi ringkas 30 menit (set dipadatkan, tetap dihitung progres)"
                    >
                      <Clock className="h-3 w-3" />
                      Express 30m
                    </button>
                  )}
                  {profile.bestMaxPushUps > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                      <Award className="h-4 w-4" />
                      Best: {profile.bestMaxPushUps}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-white">
                  {selectedDay.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedDay.type === 'rest'
                    ? 'Fokus pemulihan otot, hidrasi, dan peregangan ringan.'
                    : selectedDay.type === 'test'
                    ? 'Lakukan Push-Ups maksimal dalam 1 set dengan teknik rapi.'
                    : 'Target di bawah sudah disesuaikan otomatis dengan kondisi terakhir Anda.'}
                </p>
              </div>

              {selectedDay.type !== 'rest' && (
                <div className="space-y-2.5">
                  {selectedDay.exercises.map((ex) => {
                    const def = EXERCISE_CATALOG[ex.exerciseKey];
                    const adjusted = getAdjustedTarget(ex, profile.scalingFactor);
                    const isTimed = def.metricType === 'seconds';
                    const isMax = def.metricType === 'max_reps';

                    return (
                      <div
                        key={ex.id}
                        className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-white">{def.name}</p>
                          <p className="text-[11px] text-slate-400">{def.targetMuscles}</p>
                        </div>
                        <div className="text-right">
                          {isMax ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                              <Trophy className="h-3.5 w-3.5" />
                              MAX REPS
                            </span>
                          ) : (
                            <>
                              <p className="text-sm font-extrabold text-amber-400">
                                {isTimed
                                  ? `${adjusted} detik`
                                  : `${ex.sets} × ${adjusted}${ex.perSide ? ' / sisi' : ''}`}
                              </p>
                              {profile.scalingFactor < 1 && adjusted !== ex.target && (
                                <p className="text-[10px] text-slate-500 line-through">
                                  Asli: {isTimed ? `${ex.target}s` : `${ex.sets} × ${ex.target}`}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {isDayLocked(logs, activeProgram.id, selectedDay.dayNumber) ? (
              <div
                className={`flex w-full items-center justify-center gap-2 rounded-xl border py-3.5 text-xs font-extrabold uppercase tracking-wider ${
                  getDayStatus(selectedDay.dayNumber) === 'missed'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {getDayStatus(selectedDay.dayNumber) === 'missed'
                  ? `Day ${selectedDay.dayNumber} Terskip / Terlewat`
                  : `Day ${selectedDay.dayNumber} Sudah Selesai`}
              </div>
            ) : selectedDay.type === 'rest' ? (
              <button
                onClick={handleCompleteRestDay}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3.5 text-sm font-black uppercase tracking-wider text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:opacity-95 transition"
              >
                <CheckCircle2 className="h-5 w-5" />
                Tandai Rest Day Selesai (+50 XP)
              </button>
            ) : (
              <button
                onClick={() => setPlayingDayNum(selectedDay.dayNumber)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-red-600 py-3.5 text-sm font-black uppercase tracking-wider text-white shadow-[0_0_24px_rgba(220,38,38,0.35)] hover:opacity-95 transition"
              >
                <Play className="h-5 w-5 fill-current" />
                Mulai Latihan Day {selectedDay.dayNumber}
              </button>
            )}
          </div>
        </div>
        </div>
      )}

      {tab === 'pvp' && (
        <PvPLeaderboard
          profile={profile}
          rooms={rooms}
          globalPlayers={cloudGlobalPlayers}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
        />
      )}

      {tab === 'editor' && (
        <ProgramEditor
          programs={programs}
          activeProgramId={activeProgram.id}
          onSaveProgram={handleSaveProgram}
          onSelectProgram={handleSelectProgram}
        />
      )}

      {/* Interactive Workout Player Modal */}
      {playingDay && (
        <WorkoutPlayer
          day={playingDay}
          scalingFactor={profile.scalingFactor}
          onComplete={handleCompleteWorkout}
          onClose={() => setPlayingDayNum(null)}
        />
      )}

      {/* Placement Test (Tes 2 Menit) Modal */}
      {showPlacementTest && (
        <PlacementTestModal
          onApplyPhase={(phaseId, summary) => {
            handleSelectProgram(phaseId);
            setAdaptiveFeedback(summary);
            setShowPlacementTest(false);
          }}
          onClose={() => setShowPlacementTest(false)}
        />
      )}

      {/* Supabase Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onSuccess={async (userId, email) => {
            setCloudUser({ id: userId, email });
            setShowAuthModal(false);
            const cloudProf = await fetchCloudProfile(userId);
            if (cloudProf) {
              setProfile(cloudProf);
              saveProfile(cloudProf);
            } else {
              await upsertCloudProfile(userId, { ...profile, id: userId });
            }
            const cloudLogs = await fetchCloudLogs(userId);
            if (cloudLogs.length > 0) {
              setLogs(cloudLogs);
              saveLogs(cloudLogs);
            }
            setAdaptiveFeedback(`Supabase Cloud Sync aktif (${email})!`);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {/* First-visit Operative Body & Nickname Onboarding */}
      {showNicknameModal && (
        <NicknameModal
          initialName={profile.displayName}
          onConfirm={({ nickname, age, weightKg, heightCm, gender, recommendation }) => {
            markNicknameSet();
            updateProfile({
              ...profile,
              displayName: nickname,
              age,
              weightKg,
              heightCm,
              gender,
              activeProgramId: recommendation.recommendedPhaseId,
              scalingFactor: recommendation.initialScaling,
              currentDay: 1,
            });
            setSelectedDayNum(1);
            setAdaptiveFeedback(recommendation.reason);
            setShowNicknameModal(false);
          }}
        />
      )}
    </div>
    </div>
  );
}
