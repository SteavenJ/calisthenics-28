import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Calisthenics 28 • Adaptive Workout & PvP Tracker',
  description:
    'Program Calisthenics 28 Hari dengan Timer Otomatis, Ilustrasi Gerakan, Penyesuaian Target Adaptif, Program Editor, dan PvP Leaderboard.',
  manifest: './manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Calisthenics 28',
  },
};

export const viewport: Viewport = {
  themeColor: '#dc2626',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="font-sans min-h-screen bg-[#05060a] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
