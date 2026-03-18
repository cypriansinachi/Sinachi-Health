export type Role = 'ADMIN' | 'DOCTOR' | 'PATIENT';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}
