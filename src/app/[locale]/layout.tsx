import '../globals.css';
import type { Viewport } from 'next';
import type { ReactNode } from 'react';
import { fontVariables } from '@/lib/fonts';
import { languageTag, type Locale } from '@/lib/routes';

export const viewport: Viewport = { themeColor: '#f2f2ef' };

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <html lang={languageTag[locale as Locale]} className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
