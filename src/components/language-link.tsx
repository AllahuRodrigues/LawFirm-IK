'use client';

import type { ReactNode } from 'react';
import type { Locale } from '@/lib/routes';

/** A full page load, so that the html lang attribute changes with the page. */
export function LanguageLink({ locale, href, label, children }: { locale: Locale; href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      hrefLang={locale}
      lang={locale}
      aria-label={label}
      onClick={() => {
        document.cookie = `lang=${locale};path=/;max-age=31536000;samesite=lax`;
      }}
      className="nav-link justify-center"
    >
      {children}
    </a>
  );
}
