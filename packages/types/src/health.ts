import { User } from './user';

export interface Patient extends User {
  healthScore: number;
  dateOfBirth: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  scheduledAt: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELED';
}
