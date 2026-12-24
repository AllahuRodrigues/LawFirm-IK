'use client';

import { useEffect } from 'react';
import { createReference, referencePattern } from '@/lib/reference';

/**
 * Lets the company know which contacts came through the site. Opening a WhatsApp
 * or email link adds a reference to the message, and the same reference goes to
 * the register with the page and the time. Nothing about the visitor is sent.
 */
export function ContactLog({ page, label }: { page: string; label: string }) {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!link || event.button > 1) return;
      const channel = link.protocol === 'tel:' ? 'phone' : link.protocol === 'mailto:' ? 'email' : link.hostname === 'wa.me' ? 'whatsapp' : null;
      // A link that already has a reference was counted when it got it.
      if (!channel || referencePattern.test(decodeURIComponent(link.href)) || link.dataset.logged) return;

      const reference = createReference();
      if (channel === 'phone') link.dataset.logged = reference;
      else {
        const url = new URL(link.href);
        const field = channel === 'whatsapp' ? 'text' : 'subject';
        const text = new URLSearchParams(url.search).get(field) ?? '';
        const added = channel === 'whatsapp' ? `${text}\n\n${label}: ${reference}` : `${text} (${reference})`;
        // Written by hand because mail apps show the "+" that URLSearchParams uses for a space.
        link.href = `${link.href.split('?')[0]}?${field}=${encodeURIComponent(added)}`;
      }
      const body = new Blob([JSON.stringify({ reference, channel, page })], { type: 'application/json' });
      navigator.sendBeacon?.('/api/contact/click', body);
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, [page, label]);
  return null;
}
