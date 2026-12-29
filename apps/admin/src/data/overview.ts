export interface WeeklyPoint {
  /** ISO date of the Monday that starts the week. */
  weekOf: string;
  consultations: number;
}

/** Completed consultations per week, last 12 weeks (most recent last). */
export const weeklyConsultations: WeeklyPoint[] = [
  { weekOf: '2026-10-12T00:00:00+01:00', consultations: 3120 },
  { weekOf: '2026-10-19T00:00:00+01:00', consultations: 3305 },
  { weekOf: '2026-10-26T00:00:00+01:00', consultations: 3240 },
  { weekOf: '2026-11-02T00:00:00+01:00', consultations: 3512 },
  { weekOf: '2026-11-09T00:00:00+01:00', consultations: 3688 },
  { weekOf: '2026-11-16T00:00:00+01:00', consultations: 3604 },
  { weekOf: '2026-11-23T00:00:00+01:00', consultations: 3871 },
  { weekOf: '2026-11-30T00:00:00+01:00', consultations: 4015 },
  { weekOf: '2026-12-07T00:00:00+01:00', consultations: 4190 },
  { weekOf: '2026-12-14T00:00:00+01:00', consultations: 4302 },
  { weekOf: '2026-12-21T00:00:00+01:00', consultations: 3866 },
  { weekOf: '2026-12-28T00:00:00+01:00', consultations: 1742 },
];
