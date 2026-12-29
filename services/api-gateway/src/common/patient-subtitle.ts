import { lagosDateString } from './time';

/** Whole years between a `YYYY-MM-DD` birth date and `now` (Lagos calendar). */
export function ageOn(dateOfBirth: string, now: Date = new Date()): number {
  const [y, m, d] = dateOfBirth.split('-').map(Number);
  const [ty, tm, td] = lagosDateString(now).split('-').map(Number);
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}

/** Doctor-board subtitle for a patient, e.g. "MRN 10482 · 38F" (the mock's format). */
export function patientSubtitle(
  p: { mrn?: string | null; dateOfBirth?: string | null; sex?: string | null },
  now: Date = new Date(),
): string {
  const parts: string[] = [];
  if (p.mrn) parts.push(`MRN ${p.mrn}`);
  if (p.dateOfBirth) parts.push(`${ageOn(p.dateOfBirth, now)}${p.sex ?? ''}`);
  return parts.join(' · ') || 'Patient';
}
