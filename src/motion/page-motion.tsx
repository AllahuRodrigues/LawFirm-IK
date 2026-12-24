'use client';

import { useRef, type ReactNode } from 'react';
import { useGsap, type Kit } from './gsap';
import { Sun } from './sun';

/**
 * Movement shared by every page, driven by data attributes:
 * data-lines  a heading that rises line by line
 * data-rows   a list whose rows follow each other in
 * The light in the screens is moved by Sun.
 */
export function PageMotion({ page, children }: { page: string; children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  useGsap(main, animate, page);
  return (
    <main ref={main} id="main" tabIndex={-1} className="outline-none">
      {children}
      <Sun page={page} />
    </main>
  );
}

function animate({ gsap, SplitText }: Kit, main: HTMLElement) {
  // What is already on screen stays as it is, so nothing blinks.
  const below = (selector: string) =>
    Array.from(main.querySelectorAll<HTMLElement>(selector)).filter((element) => element.getBoundingClientRect().top > window.innerHeight * 0.92);

  for (const heading of below('[data-lines]')) {
    const split = SplitText.create(heading, { type: 'lines', mask: 'lines', aria: 'none' });
    gsap.from(split.lines, {
      yPercent: 105,
      duration: 1,
      stagger: 0.09,
      ease: 'power4.out',
      scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
      onComplete: () => split.revert(),
    });
  }

  for (const list of below('[data-rows]')) {
    gsap.from(list.children, {
      y: 32,
      duration: 0.9,
      stagger: 0.05,
      ease: 'power4.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: list, start: 'top 90%', once: true },
    });
  }
}
