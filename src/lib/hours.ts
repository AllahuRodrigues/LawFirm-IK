import { site } from './site';

/** Office hours in minutes after midnight, Maputo time. Sunday is closed. */
const WEEK = { open: 8 * 60, close: 17 * 60 };
const SATURDAY = { open: 9 * 60, close: 13 * 60 };

/** Fixed national holidays, as month-day. */
const holidays = new Set(['01-01', '02-03', '04-07', '05-01', '06-25', '09-07', '09-25', '10-04', '12-25']);

export type OfficeStatus =
  | { kind: 'open'; closes: 'weekClose' | 'saturdayClose' }
  | { kind: 'closed'; inDays: number; weekday: number; opens: 'weekOpen' | 'saturdayOpen' }
  | { kind: 'holiday' };

const DAY = 86_400_000;

/** Maputo is UTC+2 all year, so shifting the clock gives local fields. */
function local(date: Date) {
  const shifted = new Date(date.getTime() + 2 * 3_600_000);
  return {
    weekday: shifted.getUTCDay(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
    monthDay: shifted.toISOString().slice(5, 10),
  };
}

const opens = (weekday: number) => (weekday === 6 ? 'saturdayOpen' : 'weekOpen');

export function officeStatus(now: Date): OfficeStatus {
  const today = local(now);
  if (holidays.has(today.monthDay) && today.weekday !== 0) return { kind: 'holiday' };

  if (today.weekday !== 0) {
    const hours = today.weekday === 6 ? SATURDAY : WEEK;
    if (today.minutes < hours.open) return { kind: 'closed', inDays: 0, weekday: today.weekday, opens: opens(today.weekday) };
    if (today.minutes < hours.close) return { kind: 'open', closes: today.weekday === 6 ? 'saturdayClose' : 'weekClose' };
  }

  for (let inDays = 1; ; inDays += 1) {
    const day = local(new Date(now.getTime() + inDays * DAY));
    if (day.weekday !== 0 && !holidays.has(day.monthDay)) return { kind: 'closed', inDays, weekday: day.weekday, opens: opens(day.weekday) };
  }
}

export function weekdayName(weekday: number, languageTag: string): string {
  // 2023-01-01 was a Sunday.
  const date = new Date(Date.UTC(2023, 0, 1 + weekday, 12));
  return new Intl.DateTimeFormat(languageTag, { weekday: 'long', timeZone: site.timeZone }).format(date);
}

/** Today in Maputo as year-month-day, for the date field. */
export const maputoDay = (date: Date) => new Date(date.getTime() + 2 * 3_600_000).toISOString().slice(0, 10);
