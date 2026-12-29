import type { AuthUser } from '../auth/auth.types';
import type { Appointment } from '../generated/prisma/client';
import type { NotificationsService } from '../notifications/notifications.service';
import type { PrismaService } from '../prisma/prisma.service';
import { rescheduleOutcome } from './appointment.rules';
import { AppointmentsService } from './appointments.service';

const patient: AuthUser = {
  id: 'user-patient',
  email: 'p@x.test',
  name: 'Ashley Curtin',
  role: 'patient',
  personas: ['patient'],
  initials: 'AC',
  avatarUrl: null,
  profiles: [],
};
const doctor: AuthUser = {
  ...patient,
  id: 'user-doctor',
  name: 'Dr. Damian Lewis',
  role: 'doctor',
  personas: ['doctor'],
};

function appointment(overrides: Partial<Appointment> = {}): Appointment {
  return {
    id: 'apt-1',
    patientUserId: patient.id,
    doctorUserId: doctor.id,
    providerId: null,
    title: 'Blood pressure review',
    description: 'Review',
    status: 'upcoming',
    statusNote: 'Confirmed',
    visitMode: 'in_person',
    date: '2027-01-04',
    time: '10:00',
    durationMinutes: 30,
    patientName: 'Ashley Curtin',
    patientSubtitle: 'MRN 10482 · 38F',
    providerName: 'Dr. Damian Lewis',
    providerSubtitle: 'Cardiologist',
    careSetting: 'Clinic',
    location: 'Lagoon Specialist Hospital',
    address: '12 Broad Street',
    meetingUrl: null,
    prepNote: null,
    attachments: '[]',
    cancelReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function setup(existing: Appointment) {
  const update = jest.fn(({ data }: { data: Partial<Appointment> }) =>
    Promise.resolve({ ...existing, ...data }),
  );
  const models = {
    appointment: { findUnique: jest.fn().mockResolvedValue(existing), update },
  };
  const prisma = Object.assign(models, {
    $transaction: jest.fn((fn: (tx: typeof models) => unknown) => fn(models)),
  });
  const notifyUser = jest.fn().mockResolvedValue(undefined);
  const service = new AppointmentsService(
    prisma as unknown as PrismaService,
    { notifyUser } as unknown as NotificationsService,
  );
  return { service, update, notifyUser };
}

describe('appointment reschedule semantics (mirrors appointments-store.ts)', () => {
  it('rules: patient asks for a new time, doctor change is final', () => {
    expect(rescheduleOutcome('patient')).toEqual({
      status: 'requested',
      statusNote: 'New time requested',
    });
    expect(rescheduleOutcome('doctor')).toEqual({
      status: 'upcoming',
      statusNote: 'Rescheduled',
    });
  });

  it('a patient reschedule becomes a request and notifies the doctor', async () => {
    const { service, update, notifyUser } = setup(appointment());
    const result = await service.reschedule(patient, 'apt-1', {
      date: '2027-01-07',
      time: '11:30',
      mode: 'patient',
    });

    expect(update).toHaveBeenCalledWith({
      where: { id: 'apt-1' },
      data: {
        date: '2027-01-07',
        time: '11:30',
        status: 'requested',
        statusNote: 'New time requested',
      },
    });
    expect(result).toMatchObject({
      date: '2027-01-07',
      time: '11:30',
      status: 'requested',
      statusNote: 'New time requested',
    });
    expect(result.counterpart).toEqual({
      name: 'Dr. Damian Lewis',
      subtitle: 'Cardiologist',
    });
    expect(notifyUser).toHaveBeenCalledWith(
      doctor.id,
      expect.objectContaining({ title: 'New time requested' }),
      expect.anything(),
    );
  });

  it('a doctor reschedule is confirmed as "Rescheduled" and notifies the patient', async () => {
    const { service, update, notifyUser } = setup(
      appointment({ status: 'requested', statusNote: 'Awaiting confirmation' }),
    );
    const result = await service.reschedule(doctor, 'apt-1', {
      date: '2027-01-08',
      time: '09:00',
      mode: 'doctor',
    });

    expect(update).toHaveBeenCalledWith({
      where: { id: 'apt-1' },
      data: {
        date: '2027-01-08',
        time: '09:00',
        status: 'upcoming',
        statusNote: 'Rescheduled',
      },
    });
    expect(result).toMatchObject({
      status: 'upcoming',
      statusNote: 'Rescheduled',
    });
    expect(result.counterpart).toEqual({
      name: 'Ashley Curtin',
      subtitle: 'MRN 10482 · 38F',
    });
    expect(notifyUser).toHaveBeenCalledWith(
      patient.id,
      expect.objectContaining({ title: 'Appointment rescheduled' }),
      expect.anything(),
    );
  });

  it('infers the side from the caller when mode is omitted', async () => {
    const { service } = setup(appointment());
    await expect(
      service.reschedule(doctor, 'apt-1', {
        date: '2027-01-08',
        time: '09:00',
      }),
    ).resolves.toMatchObject({
      status: 'upcoming',
      statusNote: 'Rescheduled',
    });
  });

  it('rejects acting as the doctor on someone else’s appointment', async () => {
    const { service, update } = setup(appointment());
    await expect(
      service.reschedule(patient, 'apt-1', {
        date: '2027-01-08',
        time: '09:00',
        mode: 'doctor',
      }),
    ).rejects.toThrow('You are not the doctor on this appointment');
    expect(update).not.toHaveBeenCalled();
  });

  it('refuses to move a cancelled visit', async () => {
    const { service } = setup(appointment({ status: 'cancelled' }));
    await expect(
      service.reschedule(patient, 'apt-1', {
        date: '2027-01-08',
        time: '09:00',
      }),
    ).rejects.toThrow('already cancelled');
  });
});
