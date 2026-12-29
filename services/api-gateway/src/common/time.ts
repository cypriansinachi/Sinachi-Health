/**
 * Date helpers. Calendar dates are computed in Lagos time (WAT, UTC+1, no DST),
 * matching the apps, which render fixed Lagos dates regardless of viewer locale.
 */

export const LAGOS_OFFSET_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Shifted Date whose UTC fields read as Lagos wall-clock fields. */
function lagos(d: Date): Date {
  return new Date(d.getTime() + LAGOS_OFFSET_MS);
}

/** `YYYY-MM-DD` in Lagos. */
export function lagosDateString(d: Date = new Date()): string {
  const l = lagos(d);
  return `${l.getUTCFullYear()}-${pad(l.getUTCMonth() + 1)}-${pad(l.getUTCDate())}`;
}

/** `HH:MM` (24h) in Lagos. */
export function lagosTimeString(d: Date): string {
  const l = lagos(d);
  return `${pad(l.getUTCHours())}:${pad(l.getUTCMinutes())}`;
}

/** Instant for a Lagos calendar date and optional `HH:MM`. */
export function lagosInstant(date: string, time = '00:00'): Date {
  return new Date(`${date}T${time}:00+01:00`);
}

/** Calendar arithmetic on `YYYY-MM-DD` strings. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (both `YYYY-MM-DD`). */
export function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS,
  );
}

/** "Today, 07:40" · "Yesterday, 07:15" · "Mon, 06:50" · "2 Dec, 09:00". */
export function formatReadingTime(d: Date, now: Date = new Date()): string {
  const diff = daysBetween(lagosDateString(d), lagosDateString(now));
  const time = lagosTimeString(d);
  if (diff === 0) return `Today, ${time}`;
  if (diff === 1) return `Yesterday, ${time}`;
  const l = lagos(d);
  if (diff > 1 && diff < 7) return `${WEEKDAYS[l.getUTCDay()]}, ${time}`;
  return `${l.getUTCDate()} ${MONTHS[l.getUTCMonth()]}, ${time}`;
}

/** "14 Dec 2026", the label style of the client's lab results. */
export function formatDayMonthYear(d: Date): string {
  const l = lagos(d);
  return `${l.getUTCDate()} ${MONTHS[l.getUTCMonth()]} ${l.getUTCFullYear()}`;
}

/** Monday 00:00 Lagos of the week containing `d`. */
export function startOfLagosWeek(d: Date): Date {
  const date = lagosDateString(d);
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  const back = (weekday + 6) % 7;
  return lagosInstant(addDays(date, -back));
}

/** First day 00:00 Lagos of the month containing `d`, optionally shifted by whole months. */
export function startOfLagosMonth(d: Date, monthOffset = 0): Date {
  const l = lagos(d);
  const first = new Date(
    Date.UTC(l.getUTCFullYear(), l.getUTCMonth() + monthOffset, 1),
  );
  return lagosInstant(first.toISOString().slice(0, 10));
}

/** Whole days elapsed since `d`. */
export function daysSince(d: Date, now: Date = new Date()): number {
  return Math.floor((now.getTime() - d.getTime()) / DAY_MS);
}
