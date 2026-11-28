import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { CivicProvider } from '@/context/CivicContext';

export const metadata: Metadata = {
  title: 'CivicSnap — Autonomous Civic Accountability',
  description:
    'Hyperlocal civic hazard reporting, AI visual triage, verified authority routing, SLA escalation, and before/after verification.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          <CivicProvider>{children}</CivicProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
