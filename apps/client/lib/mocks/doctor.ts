/**
 * Doctor workspace fixtures. Fictional patients only — swap for clinical-service
 * calls (`GET /practitioners/:id/patients`, `/encounters`) when the API lands.
 */

export type RiskLevel = 'Low' | 'Moderate' | 'High';
export type VisitType = 'Follow-up' | 'New visit' | 'Teleconsult' | 'Lab review' | 'Procedure';
export type VisitStatus = 'Checked in' | 'Confirmed' | 'Pending' | 'Completed' | 'No-show';

export interface DoctorPatient {
  id: string;
  name: string;
  age: number;
  sex: 'F' | 'M';
  mrn: string;
  phone: string;
  bloodGroup: string;
  conditions: string[];
  allergies: string[];
  medications: { name: string; dose: string; schedule: string }[];
  risk: RiskLevel;
  lastVisit: string;
  nextVisit: string | null;
  vitals: { label: string; value: string; unit: string; flag?: 'high' | 'low' }[];
  notes: { id: string; date: string; author: string; body: string }[];
}

export interface ScheduleEntry {
  id: string;
  patientId: string;
  time: string;
  type: VisitType;
  status: VisitStatus;
  reason: string;
}

export interface PendingTask {
  id: string;
  kind: 'Lab result' | 'Refill request' | 'Referral' | 'Message';
  patientId: string;
  summary: string;
  urgent?: boolean;
  receivedAt: string;
}

export const doctorPatients: DoctorPatient[] = [
  {
    id: 'pt-1001',
    name: 'Adaeze Okonkwo',
    age: 54,
    sex: 'F',
    mrn: 'SMC-204118',
    phone: '+234 803 555 0142',
    bloodGroup: 'O+',
    conditions: ['Hypertension', 'Type 2 diabetes'],
    allergies: ['Penicillin'],
    medications: [
      { name: 'Amlodipine', dose: '10 mg', schedule: 'Once daily' },
      { name: 'Metformin', dose: '1 g', schedule: 'Twice daily' },
    ],
    risk: 'High',
    lastVisit: '2026-12-02',
    nextVisit: '2026-12-29',
    vitals: [
      { label: 'Blood pressure', value: '152/96', unit: 'mmHg', flag: 'high' },
      { label: 'HbA1c', value: '8.1', unit: '%', flag: 'high' },
      { label: 'Heart rate', value: '84', unit: 'bpm' },
      { label: 'BMI', value: '31.2', unit: 'kg/m²', flag: 'high' },
    ],
    notes: [
      {
        id: 'n-1',
        date: '2026-12-02',
        author: 'Dr. Ashley Curtin',
        body: 'BP above target despite adherence. Added home BP log; review in 4 weeks. Diet referral sent.',
      },
    ],
  },
  {
    id: 'pt-1002',
    name: 'Tunde Bakare',
    age: 41,
    sex: 'M',
    mrn: 'SMC-198734',
    phone: '+234 806 555 0198',
    bloodGroup: 'A+',
    conditions: ['Asthma'],
    allergies: [],
    medications: [{ name: 'Salbutamol inhaler', dose: '100 mcg', schedule: 'As needed' }],
    risk: 'Low',
    lastVisit: '2026-11-18',
    nextVisit: '2026-12-29',
    vitals: [
      { label: 'Blood pressure', value: '118/76', unit: 'mmHg' },
      { label: 'SpO₂', value: '97', unit: '%' },
      { label: 'Heart rate', value: '72', unit: 'bpm' },
      { label: 'Peak flow', value: '480', unit: 'L/min' },
    ],
    notes: [
      { id: 'n-2', date: '2026-11-18', author: 'Dr. Ashley Curtin', body: 'Well controlled. Annual review only.' },
    ],
  },
  {
    id: 'pt-1003',
    name: 'Ngozi Eze',
    age: 29,
    sex: 'F',
    mrn: 'SMC-211502',
    phone: '+234 809 555 0177',
    bloodGroup: 'B+',
    conditions: ['Pregnancy — 24 weeks'],
    allergies: ['Sulfa drugs'],
    medications: [
      { name: 'Folic acid', dose: '5 mg', schedule: 'Once daily' },
      { name: 'Ferrous sulfate', dose: '200 mg', schedule: 'Once daily' },
    ],
    risk: 'Moderate',
    lastVisit: '2026-12-10',
    nextVisit: '2026-12-29',
    vitals: [
      { label: 'Blood pressure', value: '128/84', unit: 'mmHg' },
      { label: 'Haemoglobin', value: '10.4', unit: 'g/dL', flag: 'low' },
      { label: 'Heart rate', value: '88', unit: 'bpm' },
      { label: 'Weight', value: '68', unit: 'kg' },
    ],
    notes: [
      {
        id: 'n-3',
        date: '2026-12-10',
        author: 'Dr. Ashley Curtin',
        body: 'Mild anaemia. Continue iron, repeat FBC in 3 weeks. Glucose tolerance test booked.',
      },
    ],
  },
  {
    id: 'pt-1004',
    name: 'Ibrahim Musa',
    age: 67,
    sex: 'M',
    mrn: 'SMC-176220',
    phone: '+234 802 555 0110',
    bloodGroup: 'AB+',
    conditions: ['Chronic kidney disease (stage 3)', 'Hypertension'],
    allergies: ['NSAIDs'],
    medications: [
      { name: 'Lisinopril', dose: '20 mg', schedule: 'Once daily' },
      { name: 'Atorvastatin', dose: '40 mg', schedule: 'Nightly' },
    ],
    risk: 'High',
    lastVisit: '2026-12-15',
    nextVisit: '2026-12-29',
    vitals: [
      { label: 'Blood pressure', value: '138/88', unit: 'mmHg' },
      { label: 'eGFR', value: '48', unit: 'mL/min', flag: 'low' },
      { label: 'Potassium', value: '5.3', unit: 'mmol/L', flag: 'high' },
      { label: 'Heart rate', value: '76', unit: 'bpm' },
    ],
    notes: [
      {
        id: 'n-4',
        date: '2026-12-15',
        author: 'Dr. Ashley Curtin',
        body: 'Potassium borderline high. Repeat U&E in 1 week; dietary potassium advice given.',
      },
    ],
  },
  {
    id: 'pt-1005',
    name: 'Folake Adeyemi',
    age: 36,
    sex: 'F',
    mrn: 'SMC-220981',
    phone: '+234 805 555 0163',
    bloodGroup: 'O-',
    conditions: ['Migraine'],
    allergies: [],
    medications: [{ name: 'Sumatriptan', dose: '50 mg', schedule: 'At onset' }],
    risk: 'Low',
    lastVisit: '2026-10-30',
    nextVisit: '2026-12-29',
    vitals: [
      { label: 'Blood pressure', value: '112/70', unit: 'mmHg' },
      { label: 'Heart rate', value: '68', unit: 'bpm' },
      { label: 'Headache days', value: '3', unit: '/month' },
      { label: 'BMI', value: '23.4', unit: 'kg/m²' },
    ],
    notes: [],
  },
  {
    id: 'pt-1006',
    name: 'Chidi Nwosu',
    age: 48,
    sex: 'M',
    mrn: 'SMC-189340',
    phone: '+234 807 555 0129',
    bloodGroup: 'A-',
    conditions: ['Hyperlipidaemia', 'Pre-diabetes'],
    allergies: [],
    medications: [{ name: 'Rosuvastatin', dose: '10 mg', schedule: 'Nightly' }],
    risk: 'Moderate',
    lastVisit: '2026-12-01',
    nextVisit: null,
    vitals: [
      { label: 'LDL', value: '3.9', unit: 'mmol/L', flag: 'high' },
      { label: 'Fasting glucose', value: '6.4', unit: 'mmol/L', flag: 'high' },
      { label: 'Blood pressure', value: '126/82', unit: 'mmHg' },
      { label: 'BMI', value: '28.7', unit: 'kg/m²' },
    ],
    notes: [],
  },
];

export const todaySchedule: ScheduleEntry[] = [
  { id: 'v-1', patientId: 'pt-1001', time: '09:00', type: 'Follow-up', status: 'Completed', reason: 'BP and glucose review' },
  { id: 'v-2', patientId: 'pt-1003', time: '09:45', type: 'Follow-up', status: 'Checked in', reason: 'Antenatal visit, FBC' },
  { id: 'v-3', patientId: 'pt-1004', time: '10:30', type: 'Lab review', status: 'Confirmed', reason: 'U&E results' },
  { id: 'v-4', patientId: 'pt-1002', time: '11:15', type: 'Teleconsult', status: 'Confirmed', reason: 'Inhaler technique' },
  { id: 'v-5', patientId: 'pt-1005', time: '13:30', type: 'New visit', status: 'Pending', reason: 'Headache frequency' },
  { id: 'v-6', patientId: 'pt-1006', time: '14:15', type: 'Teleconsult', status: 'Pending', reason: 'Lipid panel discussion' },
];

export const pendingTasks: PendingTask[] = [
  { id: 't-1', kind: 'Lab result', patientId: 'pt-1004', summary: 'Potassium 5.3 mmol/L — above range', urgent: true, receivedAt: '08:12' },
  { id: 't-2', kind: 'Refill request', patientId: 'pt-1001', summary: 'Metformin 1 g × 60', receivedAt: '07:40' },
  { id: 't-3', kind: 'Lab result', patientId: 'pt-1003', summary: 'FBC — Hb 10.4 g/dL', receivedAt: 'Yesterday' },
  { id: 't-4', kind: 'Message', patientId: 'pt-1005', summary: 'Asks whether to continue current dose', receivedAt: 'Yesterday' },
  { id: 't-5', kind: 'Referral', patientId: 'pt-1006', summary: 'Dietitian referral awaiting signature', receivedAt: 'Mon' },
];

/** Consultations completed per weekday this week (Mon–Fri). */
export const weeklyLoad = [
  { day: 'Mon', visits: 11 },
  { day: 'Tue', visits: 14 },
  { day: 'Wed', visits: 9 },
  { day: 'Thu', visits: 13 },
  { day: 'Fri', visits: 6 },
];

export function getDoctorPatient(id: string): DoctorPatient | undefined {
  return doctorPatients.find((patient) => patient.id === id);
}
