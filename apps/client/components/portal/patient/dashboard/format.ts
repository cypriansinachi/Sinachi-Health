/**
 * Date helpers for the patient dashboard.
 *
 * The dashboard only renders after client-side data loading, so these run in the
 * browser with a single `now` captured per mount — no server/client mismatch.
 */

const pad = (n: number) => String(n).padStart(2, '0');

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Parse a YYYY-MM-DD string as a local calendar date (not UTC midnight). */
export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const ms = parseIsoDate(toIso).getTime() - parseIsoDate(fromIso).getTime();
  return Math.round(ms / 86_400_000);
}

const weekdayShort = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const dayMonth = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const longDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/** "Today", "Tomorrow", or "Thu 31 Dec". */
export function relativeDay(iso: string, now: Date): string {
  const diff = daysBetween(toIsoDate(now), iso);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return dayMonth.format(parseIsoDate(iso));
}

/** "In 3 days" style hint for badges. */
export function relativeDistance(iso: string, now: Date): string {
  const diff = daysBetween(toIsoDate(now), iso);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return `In ${diff} days`;
}

export function weekday(iso: string): string {
  return weekdayShort.format(parseIsoDate(iso));
}

export function dayOfMonth(iso: string): number {
  return parseIsoDate(iso).getDate();
}

export function longToday(now: Date): string {
  return longDate.format(now);
}

export function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function clockTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}
