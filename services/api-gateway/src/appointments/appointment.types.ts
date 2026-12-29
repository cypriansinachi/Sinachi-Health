/** apps/client/lib/mocks/appointments-board.ts — the board's types, unchanged. */
export type AppointmentStatus =
  | 'requested'
  | 'upcoming'
  | 'in_progress'
  | 'completed'
  | 'cancelled';
export type VisitMode = 'in_person' | 'video';
export const VISIT_MODES: readonly VisitMode[] = ['in_person', 'video'];

export interface BoardAppointment {
  id: string;
  title: string;
  description: string;
  status: AppointmentStatus;
  statusNote: string;
  mode: VisitMode;
  date: string;
  time?: string;
  durationMinutes: number;
  counterpart: { name: string; subtitle: string };
  careSetting: string;
  location?: string;
  meetingUrl?: string;
  prepNote?: string;
  attachments: string[];
  cancelReason?: string;
}

export interface BookableOption {
  id: string;
  name: string;
  subtitle: string;
  careSetting: string;
  modes: VisitMode[];
  location?: string;
  fee: number;
  nextAvailable: string;
}
