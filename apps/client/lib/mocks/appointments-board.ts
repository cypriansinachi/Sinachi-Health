/**
 * Appointment mocks for the patient and doctor appointment boards.
 *
 * Dates are stored as plain `YYYY-MM-DD` / `HH:MM` strings (never `Date`
 * objects) so server and client render identical labels — no timezone or
 * ICU drift, no hydration mismatches.
 */

export type AppointmentsViewMode = 'board' | 'list';
export type BoardMode = 'patient' | 'doctor';
export type AppointmentStatus = 'requested' | 'upcoming' | 'in_progress' | 'completed' | 'cancelled';
export type VisitMode = 'in_person' | 'video';

export interface Appointment {
  id: string;
  title: string;
  description: string;
  status: AppointmentStatus;
  /** Finer-grained state shown on the badge, e.g. "Awaiting confirmation", "Waiting room". */
  statusNote: string;
  mode: VisitMode;
  /** `YYYY-MM-DD` */
  date: string;
  /** `HH:MM` (24h). Omitted while the provider has not offered a slot yet. */
  time?: string;
  durationMinutes: number;
  /** The provider (patient view) or the patient (doctor view). */
  counterpart: { name: string; subtitle: string };
  /** Care setting, e.g. Clinic, Pharmacy, Diagnostic centre. */
  careSetting: string;
  location?: string;
  meetingUrl?: string;
  prepNote?: string;
  attachments: string[];
  cancelReason?: string;
}

export interface BoardColumn {
  id: string;
  title: string;
  description: string;
  statuses: AppointmentStatus[];
  tone: 'brand' | 'warning' | 'info' | 'success';
}

export const boardColumns: Record<BoardMode, BoardColumn[]> = {
  patient: [
    { id: 'requested', title: 'Requested', description: 'Waiting for the provider to confirm', statuses: ['requested'], tone: 'warning' },
    { id: 'upcoming', title: 'Upcoming', description: 'Confirmed visits', statuses: ['upcoming', 'in_progress'], tone: 'brand' },
    { id: 'completed', title: 'Completed', description: 'Past visits and summaries', statuses: ['completed'], tone: 'success' },
  ],
  doctor: [
    { id: 'in_progress', title: 'In progress', description: 'Checked in or in the waiting room', statuses: ['in_progress'], tone: 'brand' },
    { id: 'upcoming', title: 'Upcoming', description: 'Confirmed and requested visits', statuses: ['upcoming', 'requested'], tone: 'info' },
    { id: 'completed', title: 'Completed', description: 'Signed-off consultations', statuses: ['completed'], tone: 'success' },
  ],
};

export const patientAppointments: Appointment[] = [
  {
    id: 'p1',
    title: 'Follow-up consultation',
    description: 'Review recent lab results and adjust blood pressure medication if needed.',
    status: 'requested',
    statusNote: 'Awaiting confirmation',
    mode: 'in_person',
    date: '2027-01-08',
    time: '10:30',
    durationMinutes: 30,
    counterpart: { name: 'Dr. Sarah Okonkwo', subtitle: 'Cardiology' },
    careSetting: 'Clinic',
    location: 'Sinachi Heart Centre, 14 Admiralty Way, Lekki',
    prepNote: 'Bring your latest lab printout or upload it to Records before the visit.',
    attachments: ['Lipid panel — Dec 2026.pdf', 'BP log — December.csv'],
  },
  {
    id: 'p2',
    title: 'Telehealth intake',
    description: 'Initial video visit to assess recurring headaches and sleep problems.',
    status: 'requested',
    statusNote: 'Awaiting a slot',
    mode: 'video',
    date: '2027-01-11',
    durationMinutes: 20,
    counterpart: { name: 'Dr. Michael Chen', subtitle: 'Internal medicine' },
    careSetting: 'Telehealth',
    meetingUrl: 'https://sinachi.health/meet/intake-p2',
    prepNote: 'You will receive a join link once the slot is confirmed.',
    attachments: [],
  },
  {
    id: 'p3',
    title: 'Medication review',
    description: 'Adjust prescriptions after your latest blood pressure readings.',
    status: 'requested',
    statusNote: 'Awaiting confirmation',
    mode: 'in_person',
    date: '2027-01-14',
    time: '14:00',
    durationMinutes: 15,
    counterpart: { name: 'Amina Bello, PharmD', subtitle: 'Clinical pharmacist' },
    careSetting: 'Pharmacy',
    location: 'HealthPlus Pharmacy, Admiralty Road, Lekki Phase 1',
    prepNote: 'Bring your current medication packs or a photo of each label.',
    attachments: ['Current prescriptions.pdf'],
  },
  {
    id: 'p4',
    title: 'Neurology check-in',
    description: 'Review tremor progression and discuss the results of your recent MRI.',
    status: 'upcoming',
    statusNote: 'Confirmed',
    mode: 'video',
    date: '2027-01-05',
    time: '15:30',
    durationMinutes: 30,
    counterpart: { name: 'Dr. Darrell Steward', subtitle: 'Neurology' },
    careSetting: 'Telehealth',
    meetingUrl: 'https://sinachi.health/meet/neuro-p4',
    prepNote: 'Join from a quiet room with good lighting — the doctor may ask you to do short movement tests.',
    attachments: ['MRI brain — report.pdf', 'MRI brain — images.zip', 'Referral letter.pdf', 'Symptom diary.pdf'],
  },
  {
    id: 'p5',
    title: 'Annual physical',
    description: 'Routine vitals, preventive screening and vaccination review.',
    status: 'upcoming',
    statusNote: 'Confirmed',
    mode: 'in_person',
    date: '2027-01-18',
    time: '09:00',
    durationMinutes: 45,
    counterpart: { name: 'Dr. Eleanor Pena', subtitle: 'Family medicine' },
    careSetting: 'Clinic',
    location: 'Sinachi Family Clinic, 3 Ozumba Mbadiwe Ave, Victoria Island',
    prepNote: 'Fast for 8 hours before the visit — water is fine.',
    attachments: ['Vaccination card.pdf'],
  },
  {
    id: 'p6',
    title: 'Diagnostic imaging review',
    description: 'MRI results discussion and next steps with the radiologist.',
    status: 'completed',
    statusNote: 'Summary available',
    mode: 'video',
    date: '2026-12-08',
    time: '14:00',
    durationMinutes: 20,
    counterpart: { name: 'Dr. James Wilson', subtitle: 'Radiology' },
    careSetting: 'Diagnostic centre',
    meetingUrl: 'https://sinachi.health/meet/mri-review-p6',
    attachments: ['Visit summary.pdf', 'MRI brain — report.pdf', 'Follow-up plan.pdf'],
  },
  {
    id: 'p7',
    title: 'Dental cleaning',
    description: 'Scale and polish with a gum health check.',
    status: 'completed',
    statusNote: 'Completed',
    mode: 'in_person',
    date: '2026-12-02',
    time: '11:15',
    durationMinutes: 40,
    counterpart: { name: 'Dr. Kemi Adebayo', subtitle: 'Dentistry' },
    careSetting: 'Clinic',
    location: 'Smile Studio, 22 Awolowo Road, Ikoyi',
    attachments: ['Visit summary.pdf'],
  },
];

export const doctorAppointments: Appointment[] = [
  {
    id: 'd1',
    title: 'Neurology follow-up',
    description: 'Review tremor progression, adjust therapy and confirm MRI follow-up.',
    status: 'in_progress',
    statusNote: 'In visit',
    mode: 'in_person',
    date: '2026-12-29',
    time: '15:30',
    durationMinutes: 30,
    counterpart: { name: 'Darrell Steward', subtitle: 'MRN 49201 · 58M' },
    careSetting: 'Clinic',
    location: 'Consulting room 4, Sinachi Neuro Clinic',
    attachments: ['MRI brain — report.pdf', 'Medication list.pdf', 'Referral letter.pdf', 'Symptom diary.pdf'],
  },
  {
    id: 'd2',
    title: 'Diabetes education session',
    description: 'First session on CGM use and recognising hypoglycaemia.',
    status: 'in_progress',
    statusNote: 'Waiting room',
    mode: 'video',
    date: '2026-12-29',
    time: '16:15',
    durationMinutes: 30,
    counterpart: { name: 'Leslie Alexander', subtitle: 'MRN 88340 · 34F' },
    careSetting: 'Telehealth',
    meetingUrl: 'https://sinachi.health/meet/edu-d2',
    attachments: [],
  },
  {
    id: 'd3',
    title: 'Post-op follow-up',
    description: 'Surgical site review and pain management after laparoscopic cholecystectomy.',
    status: 'upcoming',
    statusNote: 'Confirmed',
    mode: 'in_person',
    date: '2026-12-30',
    time: '17:00',
    durationMinutes: 20,
    counterpart: { name: 'Eleanor Pena', subtitle: 'MRN 11022 · 46F' },
    careSetting: 'Clinic',
    location: 'Consulting room 2, Sinachi Neuro Clinic',
    attachments: ['Operation note.pdf', 'Discharge summary.pdf'],
  },
  {
    id: 'd4',
    title: 'Lab results discussion',
    description: 'Lipid panel and HbA1c from last week.',
    status: 'upcoming',
    statusNote: 'Confirmed',
    mode: 'video',
    date: '2027-01-04',
    time: '11:00',
    durationMinutes: 15,
    counterpart: { name: 'Jacob Jones', subtitle: 'MRN 77401 · 61M' },
    careSetting: 'Telehealth',
    meetingUrl: 'https://sinachi.health/meet/labs-d4',
    attachments: ['Lipid panel.pdf'],
  },
  {
    id: 'd5',
    title: 'New patient consultation',
    description: 'Referred by GP for persistent dizziness and numbness in the left hand.',
    status: 'requested',
    statusNote: 'Needs confirmation',
    mode: 'in_person',
    date: '2027-01-06',
    time: '09:30',
    durationMinutes: 45,
    counterpart: { name: 'Bukola Adeyemi', subtitle: 'New patient · 39F' },
    careSetting: 'Clinic',
    location: 'Consulting room 4, Sinachi Neuro Clinic',
    attachments: ['GP referral.pdf'],
  },
  {
    id: 'd6',
    title: 'Annual wellness',
    description: 'Routine screening completed; notes uploaded.',
    status: 'completed',
    statusNote: 'Signed off',
    mode: 'in_person',
    date: '2026-12-14',
    time: '09:00',
    durationMinutes: 30,
    counterpart: { name: 'Cody Fisher', subtitle: 'MRN 33990 · 52M' },
    careSetting: 'Clinic',
    location: 'Consulting room 2, Sinachi Neuro Clinic',
    attachments: ['Visit summary.pdf'],
  },
  {
    id: 'd7',
    title: 'Telehealth intake',
    description: 'Triage complete; referred to cardiology.',
    status: 'completed',
    statusNote: 'Signed off',
    mode: 'video',
    date: '2026-12-02',
    time: '08:40',
    durationMinutes: 20,
    counterpart: { name: 'Jenny Wilson', subtitle: 'MRN 22108 · 29F' },
    careSetting: 'Telehealth',
    meetingUrl: 'https://sinachi.health/meet/intake-d7',
    attachments: ['Triage note.pdf', 'Cardiology referral.pdf', 'ECG.pdf'],
  },
];

// ─── Booking flow ────────────────────────────────────────────────────────────

export interface BookableOption {
  id: string;
  name: string;
  subtitle: string;
  careSetting: string;
  modes: VisitMode[];
  location?: string;
  /** Consultation fee in Naira. */
  fee: number;
  nextAvailable: string;
}

/** Providers a patient can book with. */
export const bookableProviders: BookableOption[] = [
  {
    id: 'prov-okonkwo',
    name: 'Dr. Sarah Okonkwo',
    subtitle: 'Cardiology',
    careSetting: 'Clinic',
    modes: ['in_person', 'video'],
    location: 'Sinachi Heart Centre, 14 Admiralty Way, Lekki',
    fee: 25000,
    nextAvailable: 'Next slot Mon, 4 Jan',
  },
  {
    id: 'prov-pena',
    name: 'Dr. Eleanor Pena',
    subtitle: 'Family medicine',
    careSetting: 'Clinic',
    modes: ['in_person', 'video'],
    location: 'Sinachi Family Clinic, 3 Ozumba Mbadiwe Ave, Victoria Island',
    fee: 15000,
    nextAvailable: 'Next slot tomorrow',
  },
  {
    id: 'prov-chen',
    name: 'Dr. Michael Chen',
    subtitle: 'Internal medicine',
    careSetting: 'Telehealth',
    modes: ['video'],
    fee: 12000,
    nextAvailable: 'Next slot today',
  },
  {
    id: 'prov-bello',
    name: 'Amina Bello, PharmD',
    subtitle: 'Clinical pharmacist',
    careSetting: 'Pharmacy',
    modes: ['in_person', 'video'],
    location: 'HealthPlus Pharmacy, Admiralty Road, Lekki Phase 1',
    fee: 5000,
    nextAvailable: 'Next slot Thu, 31 Dec',
  },
];

/** Patients a doctor can schedule. */
export const bookablePatients: BookableOption[] = [
  { id: 'pat-steward', name: 'Darrell Steward', subtitle: 'MRN 49201 · 58M', careSetting: 'Clinic', modes: ['in_person', 'video'], location: 'Consulting room 4, Sinachi Neuro Clinic', fee: 0, nextAvailable: 'Last seen today' },
  { id: 'pat-pena', name: 'Eleanor Pena', subtitle: 'MRN 11022 · 46F', careSetting: 'Clinic', modes: ['in_person', 'video'], location: 'Consulting room 2, Sinachi Neuro Clinic', fee: 0, nextAvailable: 'Last seen 2 Dec' },
  { id: 'pat-jones', name: 'Jacob Jones', subtitle: 'MRN 77401 · 61M', careSetting: 'Clinic', modes: ['in_person', 'video'], location: 'Consulting room 4, Sinachi Neuro Clinic', fee: 0, nextAvailable: 'Last seen 21 Dec' },
  { id: 'pat-alexander', name: 'Leslie Alexander', subtitle: 'MRN 88340 · 34F', careSetting: 'Clinic', modes: ['in_person', 'video'], location: 'Consulting room 2, Sinachi Neuro Clinic', fee: 0, nextAvailable: 'Last seen today' },
];

export const visitReasons = [
  'New symptoms',
  'Follow-up visit',
  'Test results review',
  'Prescription or refill',
  'Routine check-up',
] as const;

export const cancelReasons = [
  'I can no longer make this time',
  'I feel better',
  'I booked with another provider',
  'The cost is a concern',
  'Something else',
] as const;

/** Slots shown as already taken in the time picker. */
export const bookedSlots = ['09:30', '10:00', '11:30', '14:30', '15:00', '16:30'];

