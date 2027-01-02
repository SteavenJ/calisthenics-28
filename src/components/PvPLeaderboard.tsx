'use client';

import React, { useState } from 'react';
import { Check, Copy, Crown, Flame, Globe, Plus, Swords, Trophy, Users } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { generateInviteCode } from '@/lib/storage';
import { LeaderboardEntry, PvPRoom, UserProfile } from '@/types/workout';

interface PvPLeaderboardProps {
  profile: UserProfile;
  rooms: PvPRoom[];
  globalPlayers: LeaderboardEntry[];
  onCreateRoom: (room: PvPRoom) => Promise<PvPRoom | null> | void;
  onJoinRoom: (code: string) => Promise<string | null>;
}

export function PvPLeaderboard({
  profile,
  rooms,
  globalPlayers,
  onCreateRoom,
  onJoinRoom,
}: PvPLeaderboardProps) {
  const [mode, setMode] = useState<'invite' | 'global'>('invite');
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id ?? '');
  const [joinCode, setJoinCode] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [joinFeedback, setJoinFeedback] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  const activeRoom = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0];

  const currentUserEntry: LeaderboardEntry = {
    userId: profile.id,
    displayName: `${profile.displayName} (Anda)`,
    avatarColor: profile.avatarColor,
    xp: profile.xp,
    streak: profile.streak,
    currentDay: profile.currentDay,
    completionRate: 100,
    bestMaxPushUps: profile.bestMaxPushUps,
    isCurrentUser: true,
    lastActiveAt: new Date().toISOString(),
  };

  const roomRanking: LeaderboardEntry[] = activeRoom
    ? [
        currentUserEntry,
        ...activeRoom.members.filter((m) => m.userId !== profile.id),
      ].sort((a, b) => b.xp - a.xp || b.streak - a.streak)
    : [currentUserEntry];

  const globalRanking: LeaderboardEntry[] = [
    currentUserEntry,
    ...globalPlayers.filter((m) => m.userId !== profile.id),
  ].sort((a, b) => b.xp - b.xp || b.streak - a.streak);

  const displayedList = mode === 'invite' ? roomRanking : globalRanking;

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newRoomName.trim() || 'Squad Baru';
    const room: PvPRoom = {
      id: `room-${Date.now()}`,
      code: generateInviteCode(),
      name: trimmed,
      programId: profile.activeProgramId,
      createdBy: profile.id,
      members: [],
    };
    const created = await onCreateRoom(room);
    setSelectedRoomId(created?.id || room.id);
    setNewRoomName('');
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) return;
    setJoining(true);
    setJoinFeedback(null);
    try {
      const joinedRoomId = await onJoinRoom(cleaned);
      if (joinedRoomId) {
        setSelectedRoomId(joinedRoomId);
        setJoinFeedback('Berhasil bergabung ke room!');
        setJoinCode('');
      } else {
        setJoinFeedback('Kode invite tidak ditemukan di server (coba: FIT28).');
      }
    } finally {
      setJoining(false);
    }
    setTimeout(() => setJoinFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher + Sync Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-2 rounded-xl bg-slate-950 p-1">
          <button
            onClick={() => setMode('invite')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              mode === 'invite'
                ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Swords className="h-4 w-4" />
            PvP Invite Room
          </button>
          <button
            onClick={() => setMode('global')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              mode === 'global'
                ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="h-4 w-4" />
            Global Leaderboard
          </button>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            isSupabaseConfigured
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-amber-500/15 text-amber-300'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isSupabaseConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          {isSupabaseConfigured ? 'Supabase Live Sync Aktif' : 'Mode Lokal (Siap Sambung Supabase)'}
        </span>
      </div>

      {mode === 'invite' && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Room Selector & Invite Code */}
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Room Aktif Anda
              </p>
              <div className="flex flex-wrap gap-1.5">
                {rooms.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRoomId(r.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      activeRoom?.id === r.id
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            </div>

            {activeRoom && (
              <div className="flex items-center justify-between rounded-xl border border-red-500/30 bg-slate-950 px-4 py-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Bagikan Invite Code ke Squad</p>
                  <p className="text-xl font-black tracking-widest text-amber-400">
                    {activeRoom.code}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(activeRoom.code)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  {copiedCode === activeRoom.code ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin Kode
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Create or Join Room */}
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <form onSubmit={handleJoin} className="flex gap-2">
              <input
                maxLength={12}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Masukkan Invite Code (misal: FIT28)"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white uppercase focus:border-sky-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={joining}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
              >
                <Users className="h-3.5 w-3.5" />
                {joining ? 'Memeriksa...' : 'Gabung'}
              </button>
            </form>

            <form onSubmit={handleCreate} className="flex gap-2">
              <input
                maxLength={50}
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="Nama Room Baru (misal: Tim Kantor)"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Buat Room
              </button>
            </form>

            {joinFeedback && <p className="text-xs text-sky-400">{joinFeedback}</p>}
          </div>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">
              {mode === 'invite' ? `Klasemen • ${activeRoom?.name ?? 'Room'}` : 'Global Leaderboard'}
            </h3>
          </div>
          <span className="text-xs text-slate-400">{displayedList.length} Peserta</span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {displayedList.map((entry, idx) => (
            <div
              key={entry.userId}
              className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 ${
                entry.isCurrentUser ? 'bg-sky-500/10' : ''
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-black text-slate-200">
                  {idx === 0 ? <Crown className="h-4 w-4 text-amber-400" /> : `#${idx + 1}`}
                </div>
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: entry.avatarColor }}
                >
                  {entry.displayName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{entry.displayName}</p>
                  <p className="text-xs text-slate-400">
                    Day {entry.currentDay}/28 • Best Test: {entry.bestMaxPushUps} reps
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <div className="text-right">
                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400">
                    <Flame className="h-3.5 w-3.5" />
                    {entry.streak} hari
                  </p>
                  <p className="text-[11px] text-slate-400">Streak</p>
                </div>
                <div className="text-right min-w-[72px]">
                  <p className="text-base font-black text-amber-400">{entry.xp} XP</p>
                  <p className="text-[11px] text-slate-400">Power Score</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
