/**
 * Deterministic date/time formatting for appointment strings (`YYYY-MM-DD`, `HH:MM`).
 * Hand-rolled instead of `Intl` so server and client output always match.
 */
import type { Appointment, AppointmentStatus, VisitMode } from '@/lib/mocks/appointments-board';
import type { Tone } from '@/components/portal/shared/PortalKit';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parts(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return { y, m, d };
}

/** "Tue, 5 Jan 2027" */
export function formatDay(date: string, { year = true }: { year?: boolean } = {}) {
  const { y, m, d } = parts(date);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${weekday}, ${d} ${MONTHS[m - 1].slice(0, 3)}${year ? ` ${y}` : ''}`;
}

/** "3:30 PM" */
export function formatTime(time: string) {
  const [h, min] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(min).padStart(2, '0')} ${suffix}`;
}

/** "Tue, 5 Jan · 3:30 PM" or "Week of Mon, 11 Jan · time to be confirmed" */
export function formatWhen(appt: Pick<Appointment, 'date' | 'time'>, { year = false }: { year?: boolean } = {}) {
  return appt.time ? `${formatDay(appt.date, { year })} · ${formatTime(appt.time)}` : `From ${formatDay(appt.date, { year })} · time to be confirmed`;
}

/** "2027-01" → "January 2027" */
export function formatMonthKey(key: string) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function monthKey(date: string) {
  return date.slice(0, 7);
}

/** Local `Date` (from the calendar) → `YYYY-MM-DD` */
export function toDateString(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function formatDuration(minutes: number) {
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60 ? `${minutes % 60} min` : ''}`.trim() : `${minutes} min`;
}

export function formatNaira(amount: number) {
  return `₦${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export const modeLabel: Record<VisitMode, string> = { in_person: 'In person', video: 'Video' };

export const statusTone: Record<AppointmentStatus, Tone> = {
  requested: 'warning',
  upcoming: 'brand',
  in_progress: 'info',
  completed: 'success',
  cancelled: 'error',
};

export const statusLabel: Record<AppointmentStatus, string> = {
  requested: 'Requested',
  upcoming: 'Upcoming',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

/** Video visits that are confirmed or under way can be joined. */
export function canJoin(appt: Appointment) {
  return appt.mode === 'video' && Boolean(appt.meetingUrl) && (appt.status === 'upcoming' || appt.status === 'in_progress');
}

export function isActive(appt: Appointment) {
  return appt.status !== 'completed' && appt.status !== 'cancelled';
}

/** Sort key: date then time (unscheduled last within a day). */
export function sortKey(appt: Appointment) {
  return `${appt.date}T${appt.time ?? '99:99'}`;
}

/** Build a downloadable .ics calendar file for an appointment. */
export function buildIcs(appt: Appointment) {
  const date = appt.date.replace(/-/g, '');
  const start = (appt.time ?? '09:00').replace(':', '');
  const [h, m] = (appt.time ?? '09:00').split(':').map(Number);
  const endTotal = h * 60 + m + appt.durationMinutes;
  const end = `${String(Math.floor(endTotal / 60)).padStart(2, '0')}${String(endTotal % 60).padStart(2, '0')}`;
  const where = appt.mode === 'video' ? (appt.meetingUrl ?? 'Video visit') : (appt.location ?? '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sinachi Health//Appointments//EN',
    'BEGIN:VEVENT',
    `UID:${appt.id}@sinachi.health`,
    `DTSTART:${date}T${start}00`,
    `DTEND:${date}T${end}00`,
    `SUMMARY:${appt.title} with ${appt.counterpart.name}`,
    `LOCATION:${where}`,
    `DESCRIPTION:${appt.description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
