import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Calisthenics 28 • Adaptive Workout & PvP Tracker',
  description:
    'Program Calisthenics 28 Hari dengan Timer Otomatis, Ilustrasi Gerakan, Penyesuaian Target Adaptif, Program Editor, dan PvP Leaderboard.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="font-sans min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
