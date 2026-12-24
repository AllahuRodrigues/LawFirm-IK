/** The hour that is drawn before the browser knows the time in Maputo. */
export const FIRST_HOUR = 9.5;

/**
 * Where the light falls inside an opening, as a fraction of its depth.
 * Seen from the street the sun rises on the left, so in the morning the left
 * edge throws its shadow to the right, and in the evening the other way round.
 */
export function lightAt(hour: number): { x: number; y: number } {
  const t = Math.max(-1, Math.min(1, (hour - 12) / 6.5));
  return { x: -Math.sin((t * Math.PI) / 2), y: 0.42 + 0.58 * Math.cos((t * Math.PI) / 2) };
}

export const isNight = (hour: number) => hour < 5.4 || hour > 18.6;

/** Hour of the day in a time zone, with the minutes as a fraction. */
export function hourIn(timeZone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return read('hour') + read('minute') / 60;
}

export function clockIn(timeZone: string, date: Date): string {
  return new Intl.DateTimeFormat('pt-PT', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
}
