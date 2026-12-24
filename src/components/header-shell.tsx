'use client';

import { useEffect, useState, type ReactNode } from 'react';

/** Leaves on the way down and returns on the way up. Keyboard focus keeps it in place. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = Math.max(0, window.scrollY);
      setScrolled(now > 8);
      if (Math.abs(now - last) < 6) return;
      setAway(now > last && now > 140);
      last = now;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled} data-away={away}>
      {children}
    </header>
  );
}
