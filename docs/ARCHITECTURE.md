# Calisthenics 28 — Base Idea & System Architecture

## 1. Base Idea
Aplikasi web responsif (*PWA-ready*) untuk menjalankan program **28-Day Calisthenics Challenge** secara interaktif dengan pendekatan *gamified* dan *adaptive*:
- **Guided Workout Player**: Timer otomatis untuk latihan berbasis durasi (*Plank*, *Mountain Climbers*), *rest timer* antar-set, dan panduan postur **3D interaktif** (Three.js, putar 360°).
- **Adaptive Auto-Adjust (Opsi B)**: Jika pengguna melewatkan sesi atau penyelesaian `< 80%`, target repetisi/durasi sesi berikutnya otomatis diturunkan 10% (batas aman 70%), dan pulih +5% saat performa `>= 95%`.
- **Program Editor**: Pengguna dapat mengedit hari latihan, menduplikasi template, atau membuat program custom baru.
- **Multiplayer / PvP Leaderboard**:
  - **Invite Code Room** (aktif): Membuat/bergabung ke room privat menggunakan kode undangan (contoh: `FIT28`).
  - **Global Leaderboard** (base idea): Peringkat lintas semua pengguna yang siap diaktifkan penuh saat terhubung ke Supabase.

## 2. Tech Stack & Architecture
- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, Three.js (`ExerciseIllustration`), Lucide Icons.
- **Backend & Live Sync**: Supabase (PostgreSQL, Auth, Realtime Subscriptions) dengan fallback `localStorage` saat kredensial `.env.local` belum diisi.
- **Database Schema**: `supabase/schema.sql` (`profiles`, `programs`, `workout_logs`, `pvp_rooms`, `pvp_members`, `global_leaderboard`).

## 3. Development Methodology
- **Test-Driven Development (TDD)**: Setiap fitur baru (termasuk perluasan **Fase 00 – Fase 04** & **Tes 2 Menit**) diawali dengan penulisan unit test terlebih dahulu sebelum implementasi.
