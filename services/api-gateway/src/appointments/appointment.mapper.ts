import { parseJson } from '../common/json';
import type { BoardMode } from '../common/workspace';
import type {
  Appointment,
  BookableOption as BookableOptionRow,
} from '../generated/prisma/client';
import type {
  AppointmentStatus,
  BoardAppointment,
  BookableOption,
  VisitMode,
} from './appointment.types';

/** Board shape; the counterpart is the provider for patients and the patient for doctors. */
export function toBoardAppointment(
  a: Appointment,
  mode: BoardMode,
): BoardAppointment {
  const location = [a.location, a.address].filter(Boolean).join(', ');
  return {
    id: a.id,
    title: a.title,
    description: a.description,
    status: a.status as AppointmentStatus,
    statusNote: a.statusNote,
    mode: a.visitMode as VisitMode,
    date: a.date,
    time: a.time ?? undefined,
    durationMinutes: a.durationMinutes,
    counterpart:
      mode === 'patient'
        ? { name: a.providerName, subtitle: a.providerSubtitle }
        : { name: a.patientName, subtitle: a.patientSubtitle },
    careSetting: a.careSetting,
    location: location || undefined,
    meetingUrl: a.meetingUrl ?? undefined,
    prepNote: a.prepNote ?? undefined,
    attachments: parseJson<string[]>(a.attachments, []),
    cancelReason: a.cancelReason ?? undefined,
  };
}

export function toBookableOption(o: BookableOptionRow): BookableOption {
  return {
    id: o.id,
    name: o.name,
    subtitle: o.subtitle,
    careSetting: o.careSetting,
    modes: parseJson<VisitMode[]>(o.modes, []),
    location: o.location ?? undefined,
    fee: o.fee,
    nextAvailable: o.nextAvailable,
  };
}
