import '../globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { fontVariables } from '@/lib/fonts';

export const metadata: Metadata = {
  title: 'Registo de pedidos | I.K Advogados',
  robots: { index: false, follow: false },
  icons: { icon: '/icon.svg' },
};

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-MZ" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
