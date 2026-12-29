/**
 * Deterministic formatting helpers.
 *
 * Intl currency/compact notation differs between ICU builds ("₦4.3M" vs "₦4.30M"),
 * so amounts and dates are formatted by hand, always in Lagos time. The admin is a
 * client-only SPA, so relative times read the clock directly.
 */
const LAGOS_OFFSET_MS = 60 * 60 * 1000; // WAT, UTC+1, no DST

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function groupThousands(value: number): string {
  return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function compactNumber(value: number): string {
  const units: [number, string][] = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
  for (const [size, suffix] of units) {
    if (Math.abs(value) >= size) {
      const scaled = Math.round((value / size) * 10) / 10;
      return `${Number.isInteger(scaled) ? scaled.toFixed(0) : scaled.toFixed(1)}${suffix}`;
    }
  }
  return groupThousands(value);
}

/** `₦4,250,000`, or `₦4.3M` with `compact`. */
export function formatNaira(amount: number, compact = false): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  return `${sign}₦${compact ? compactNumber(abs) : groupThousands(abs)}`;
}

/** Calendar parts in Lagos time, independent of the viewer's time zone. */
function lagosParts(iso: string) {
  const d = new Date(Date.parse(iso) + LAGOS_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
    hours: d.getUTCHours(),
    minutes: d.getUTCMinutes(),
  };
}

/** `14 Dec 2026` */
export function formatDate(iso: string): string {
  const { year, month, day } = lagosParts(iso);
  return `${day} ${MONTHS[month]} ${year}`;
}

/** `14 Dec` */
export function formatShortDate(iso: string): string {
  const { month, day } = lagosParts(iso);
  return `${day} ${MONTHS[month]}`;
}

/** `14 Dec 2026, 09:42` */
export function formatDateTime(iso: string): string {
  const { hours, minutes } = lagosParts(iso);
  return `${formatDate(iso)}, ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** `14 Dec, 09:42` */
export function formatShortDateTime(iso: string): string {
  return `${formatShortDate(iso)}, ${formatTime(iso)}`;
}

/** `09:42` */
export function formatTime(iso: string): string {
  const { hours, minutes } = lagosParts(iso);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** Whole days elapsed since `iso`. */
export function daysSince(iso: string): number {
  return Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
}

/** `Just now`, `12m ago`, `3h ago`, `2d ago`, then a date. */
export function formatRelative(iso: string): string {
  const diffMin = Math.floor((Date.now() - Date.parse(iso)) / 60_000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const hours = Math.floor(diffMin / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

/** `+234 803 *** **21` */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const local = digits.startsWith('234') ? digits.slice(3) : digits.replace(/^0/, '');
  return `+234 ${local.slice(0, 3)} *** **${local.slice(-2)}`;
}

export function initials(name: string): string {
  return name
    .replace(/^(Dr\.?|Prof\.?|Pharm\.?)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${groupThousands(count)} ${count === 1 ? singular : plural}`;
}
