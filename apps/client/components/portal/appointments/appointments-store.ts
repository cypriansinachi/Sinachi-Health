import { create } from 'zustand';
import {
  doctorAppointments,
  patientAppointments,
  type Appointment,
  type BoardMode,
} from '@/lib/mocks/appointments-board';
import { gateway, GatewayError } from '@/lib/gateway/client';

/**
 * Appointment state shared by the board and the appointment modals.
 *
 * Seeded from the same fixtures the gateway is seeded from, so the first render matches
 * the server. `hydrate` then loads the saved appointments from the gateway. Cancelling,
 * rescheduling and booking update the board at once and are saved in the background; if
 * the gateway rejects a change, the board rolls back and `error` explains why.
 */
interface AppointmentsState {
  patient: Appointment[];
  doctor: Appointment[];
  /** 'local' means the gateway wasn't reachable or there's no session: changes stay in this tab. */
  source: 'seed' | 'server' | 'local';
  error: string | null;
  hydrate: (mode: BoardMode) => Promise<void>;
  cancel: (id: string, reason: string) => void;
  reschedule: (id: string, date: string, time: string) => void;
  book: (mode: BoardMode, appointment: Omit<Appointment, 'id'> & { optionId?: string }) => string;
  dismissError: () => void;
}

let createdCount = 0;

function update(list: Appointment[], id: string, patch: (appt: Appointment) => Partial<Appointment>) {
  return list.map((appt) => (appt.id === id ? { ...appt, ...patch(appt) } : appt));
}

function replace(list: Appointment[], id: string, next: Appointment) {
  return list.map((appt) => (appt.id === id ? next : appt));
}

/** Offline (no gateway session) changes keep working locally rather than failing. */
function isOffline(err: unknown) {
  return err instanceof GatewayError && [0, 401, 503].includes(err.status);
}

function message(err: unknown) {
  return err instanceof Error ? err.message : 'That change couldn’t be saved.';
}

export const useAppointmentsStore = create<AppointmentsState>((set, get) => {
  /** Apply a change now, save it, and roll back if the gateway says no. */
  const save = async (
    rollback: Pick<AppointmentsState, BoardMode>,
    work: () => Promise<void>,
  ) => {
    if (get().source === 'local') return;
    try {
      await work();
    } catch (err) {
      if (isOffline(err)) {
        set({ source: 'local' });
        return;
      }
      set({ ...rollback, error: message(err) });
    }
  };

  return {
    patient: patientAppointments,
    doctor: doctorAppointments,
    source: 'seed',
    error: null,

    hydrate: async (mode) => {
      try {
        const list = await gateway<Appointment[]>(`/appointments?mode=${mode}`);
        set({ [mode]: list, source: 'server' } as Partial<AppointmentsState>);
      } catch (err) {
        if (isOffline(err)) set({ source: 'local' });
        else set({ error: message(err) });
      }
    },

    cancel: (id, reason) => {
      const { patient, doctor } = get();
      const mode = modeForAppointment(id);
      set({
        patient: update(patient, id, () => ({ status: 'cancelled', statusNote: 'Cancelled', cancelReason: reason })),
        doctor: update(doctor, id, () => ({ status: 'cancelled', statusNote: 'Cancelled', cancelReason: reason })),
      });
      void save({ patient, doctor }, async () => {
        const saved = await gateway<Appointment>(`/appointments/${encodeURIComponent(id)}/cancel`, {
          method: 'PATCH',
          body: { reason },
        });
        set((s) => ({ [mode]: replace(s[mode], id, saved) }) as Partial<AppointmentsState>);
      });
    },

    reschedule: (id, date, time) => {
      const { patient, doctor } = get();
      const mode = modeForAppointment(id);
      set({
        // A patient asks for a new time; the provider still has to confirm it.
        patient: update(patient, id, () => ({ date, time, status: 'requested', statusNote: 'New time requested' })),
        // A doctor's change is final.
        doctor: update(doctor, id, () => ({ date, time, status: 'upcoming', statusNote: 'Rescheduled' })),
      });
      void save({ patient, doctor }, async () => {
        const saved = await gateway<Appointment>(`/appointments/${encodeURIComponent(id)}/reschedule`, {
          method: 'PATCH',
          body: { date, time, mode },
        });
        set((s) => ({ [mode]: replace(s[mode], id, saved) }) as Partial<AppointmentsState>);
      });
    },

    book: (mode, { optionId, ...appointment }) => {
      createdCount += 1;
      const tempId = `${mode === 'patient' ? 'p' : 'd'}-new-${createdCount}`;
      const { patient, doctor } = get();
      set((state) => ({ [mode]: [...state[mode], { ...appointment, id: tempId }] }) as Partial<AppointmentsState>);
      void save({ patient, doctor }, async () => {
        const saved = await gateway<Appointment>(`/appointments?mode=${mode}`, {
          method: 'POST',
          body: { ...appointment, optionId },
        });
        set((s) => ({ [mode]: replace(s[mode], tempId, saved) }) as Partial<AppointmentsState>);
      });
      return tempId;
    },

    dismissError: () => set({ error: null }),
  };
});

export function findAppointment(state: Pick<AppointmentsState, 'patient' | 'doctor'>, id: string) {
  return state.patient.find((a) => a.id === id) ?? state.doctor.find((a) => a.id === id) ?? null;
}

export function modeForAppointment(id: string): BoardMode {
  return id.startsWith('d') ? 'doctor' : 'patient';
}
