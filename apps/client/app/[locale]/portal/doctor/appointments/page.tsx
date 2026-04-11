'use client';

import { AppointmentsBoard } from '@/components/portal/appointments/AppointmentsBoard';
import { doctorAppointmentColumns } from '@/lib/mocks/appointments-board';

export default function DoctorAppointmentsPage() {
  return (
    <AppointmentsBoard mode="doctor" columns={doctorAppointmentColumns} />
  );
}
