'use client';

import { useSyncExternalStore } from 'react';
import type { Content } from '@/content';
import { officeStatus, weekdayName } from '@/lib/hours';

const everyMinute = (notify: () => void) => {
  const timer = setInterval(notify, 60_000);
  return () => clearInterval(timer);
};
const minute = () => Math.floor(Date.now() / 60_000);

/** Whether the office is open now, in Maputo time. Empty until it runs in the browser. */
export function OfficeStatus({ text, languageTag }: { text: Content['contact']['status']; languageTag: string }) {
  const now = useSyncExternalStore(everyMinute, minute, () => null);
  return <p className="min-h-[1.6em]">{now === null ? '' : describe(new Date(now * 60_000), text, languageTag)}</p>;
}

function describe(now: Date, text: Content['contact']['status'], languageTag: string): string {
  const status = officeStatus(now);
  if (status.kind === 'holiday') return text.holiday;
  if (status.kind === 'open') return text.openUntil.replace('{time}', text.times[status.closes]);
  const day = status.inDays === 0 ? text.today : status.inDays === 1 ? text.tomorrow : text.weekday.replace('{weekday}', weekdayName(status.weekday, languageTag));
  return text.opensAt.replace('{day}', day).replace('{time}', text.times[status.opens]);
}
