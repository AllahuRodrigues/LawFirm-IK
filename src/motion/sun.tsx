'use client';

import { useEffect } from 'react';
import { FIRST_HOUR, hourIn, isNight, lightAt } from '@/lib/light';

/** How many hours of light pass while a screen crosses the window. */
const HOURS_PER_SCREEN = 5;
const ARRIVAL = 1_900;

/**
 * Moves the light in every screen on the page: it settles when the page
 * opens, follows the clock, and travels as the page is scrolled. With reduced
 * motion the light is set once, to the hour it is.
 */
export function Sun({ page }: { page: string }) {
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const screens = Array.from(document.querySelectorAll<SVGSVGElement>('[data-sun]'));
    const visible = new Set<SVGSVGElement>();
    const opened = performance.now();
    let frame = 0;

    const draw = () => {
      frame = 0;
      const now = new Date();
      const arrival = calm ? 1 : Math.min(1, (performance.now() - opened) / ARRIVAL);
      const eased = 1 - (1 - arrival) ** 3;
      for (const screen of visible) {
        const hour = hourIn(screen.dataset.sun!, now);
        const night = isNight(hour);
        // At night the lamps are on inside, and a street light stands to the left.
        let shown = night ? 8 : hour;
        if (!calm && !screen.hasAttribute('data-still')) {
          const box = screen.getBoundingClientRect();
          const passed = screen.hasAttribute('data-first') ? window.scrollY / window.innerHeight : 0.5 - (box.top + box.height / 2) / window.innerHeight;
          shown += passed * HOURS_PER_SCREEN;
        }
        shown = FIRST_HOUR + (Math.max(6, Math.min(18, shown)) - FIRST_HOUR) * eased;
        const { x, y } = lightAt(shown);
        screen.style.setProperty('--sun-x', x.toFixed(3));
        screen.style.setProperty('--sun-y', y.toFixed(3));
        screen.toggleAttribute('data-night', night);
      }
      if (arrival < 1) ask();
    };
    const ask = () => {
      frame ||= requestAnimationFrame(draw);
    };

    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) visible[isIntersecting ? 'add' : 'delete'](target as SVGSVGElement);
        ask();
      },
      { rootMargin: '10% 0px' },
    );
    screens.forEach((screen) => watch.observe(screen));
    const minute = setInterval(ask, 30_000);
    if (!calm) window.addEventListener('scroll', ask, { passive: true });
    return () => {
      watch.disconnect();
      clearInterval(minute);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
    };
  }, [page]);
  return null;
}
