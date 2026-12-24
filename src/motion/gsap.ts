'use client';

import { useEffect, type RefObject } from 'react';

async function load() {
  const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/SplitText'),
    document.fonts.ready,
  ]);
  gsap.registerPlugin(ScrollTrigger, SplitText);
  return { gsap, ScrollTrigger, SplitText };
}

/** One scene at a time, when the browser has a moment, so that a tap never waits for all of them. */
const moment = () =>
  new Promise<void>((resolve) => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => resolve(), { timeout: 800 });
    else setTimeout(resolve, 60);
  });

export type Kit = Awaited<ReturnType<typeof load>>;
let kit: Promise<Kit> | undefined;

/**
 * Runs a GSAP setup inside `scope`. The markup is the finished state: without
 * scripts, before GSAP arrives and under reduced motion, everything is in place.
 */
export function useGsap(scope: RefObject<HTMLElement | null>, setup: (kit: Kit, element: HTMLElement) => void | (() => void), key?: string) {
  useEffect(() => {
    const element = scope.current;
    if (!element || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    let revert: (() => void) | undefined;
    let stopped = false;
    kit ??= load();
    kit
      .then(async (loaded) => {
        await moment();
        if (stopped) return;
        const context = loaded.gsap.context(() => setup(loaded, element), element);
        revert = () => context.revert();
      })
      .catch(() => {
        kit = undefined; // The page is complete without it. Try again on the next page.
      });
    return () => {
      stopped = true;
      revert?.();
    };
    // `setup` is defined at module level by every caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
