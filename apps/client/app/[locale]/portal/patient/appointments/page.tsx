'use client';

import { AppointmentsBoard } from '@/components/portal/appointments/AppointmentsBoard';
import { patientAppointmentColumns } from '@/lib/mocks/appointments-board';

export default function PatientAppointmentsPage() {
  return (
    <AppointmentsBoard mode="patient" columns={patientAppointmentColumns} />
  );
}
