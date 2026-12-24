'use client';

import { useSyncExternalStore } from 'react';
import { clockIn, hourIn } from '@/lib/light';
import type { Content } from '@/content';

const everyMinute = (notify: () => void) => {
  const timer = setInterval(notify, 10_000);
  return () => clearInterval(timer);
};
const minute = () => Math.floor(Date.now() / 60_000);
const useMinute = () => useSyncExternalStore(everyMinute, minute, () => null);

/** The time in a city. Empty until it runs in the browser, with room kept for it. */
export function Clock({ zone, text }: { zone: string; text?: string }) {
  const now = useMinute();
  const time = now === null ? '\u2007\u2007:\u2007\u2007' : clockIn(zone, new Date(now * 60_000));
  return <span className="numeric whitespace-nowrap">{text ? text.replace('{time}', time) : time}</span>;
}

/** How far a city is from Maputo time today, which changes with summer time. */
export function Offset({ zone, text }: { zone: string; text: Content['abroad']['clocks'] }) {
  const now = useMinute();
  if (now === null) return <span>&nbsp;</span>;
  const date = new Date(now * 60_000);
  const gap = Math.round(((hourIn(zone, date) - hourIn('Africa/Maputo', date) + 36) % 24) - 12);
  return <span>{gap === 0 ? text.same : (gap > 0 ? text.ahead : text.behind).replace('{n}', String(Math.abs(gap)))}</span>;
}
