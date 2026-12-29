/**
 * Mock data for the patient "care" pages: provider directory, medical records,
 * chronic-care (NCD) programmes and Sinachi Tribe communities.
 *
 * Dates are ISO strings and relative times are pre-rendered labels so the pages
 * render identically on the server and the client (no `Date.now()` at render).
 */

// ─── Providers ───────────────────────────────────────────────────────────────

export const PROVIDER_TYPES = ['Doctor', 'Hospital', 'Pharmacy', 'Diagnostic Center'] as const;
export type ProviderType = (typeof PROVIDER_TYPES)[number];

export interface Provider {
  id: string;
  name: string;
  type: ProviderType;
  specialty: string;
  /** Hospital / clinic the doctor practises from. */
  facility?: string;
  area: string;
  address: string;
  distanceKm: number;
  rating: number;
  reviews: number;
  /** Human label for the next open slot, e.g. "Today, 4:30 PM". */
  nextSlot: string;
  /** Hours until the next slot — used for "soonest" sorting. */
  nextSlotInHours: number;
  hours: string;
  languages: string[];
  hmos: string[];
  /** Consultation / visit fee in naira (omitted for pharmacies). */
  fee?: number;
  telehealth: boolean;
  verified: boolean;
  about: string;
  services: string[];
  yearsExperience?: number;
}

export const providerDirectory: Provider[] = [
  {
    id: 'provider-maya-okafor',
    name: 'Dr. Maya Okafor',
    type: 'Doctor',
    specialty: 'Neurologist',
    facility: 'Marina Specialist Hospital',
    area: 'Victoria Island',
    address: '14 Adeola Odeku Street, Victoria Island',
    distanceKm: 3.2,
    rating: 4.9,
    reviews: 212,
    nextSlot: 'Today, 4:30 PM',
    nextSlotInHours: 3,
    hours: 'Mon – Fri, 9:00 AM – 5:00 PM',
    languages: ['English', 'Igbo'],
    hmos: ['NHIA', 'Harmony HMO', 'Sinachi Care+'],
    fee: 25000,
    telehealth: true,
    verified: true,
    about:
      'Consultant neurologist focused on migraine, epilepsy and memory clinics. Reviews MRI and EEG results with patients in plain language and follows up by video.',
    services: ['Migraine care', 'MRI review', 'EEG interpretation', 'Memory clinic'],
    yearsExperience: 14,
  },
  {
    id: 'provider-ifeoma-chukwu',
    name: 'Dr. Ifeoma Chukwu',
    type: 'Doctor',
    specialty: 'Cardiologist',
    facility: 'Lekki Bay General Hospital',
    area: 'Ikoyi',
    address: '3 Bourdillon Road, Ikoyi',
    distanceKm: 4.1,
    rating: 4.8,
    reviews: 168,
    nextSlot: 'Tomorrow, 10:00 AM',
    nextSlotInHours: 21,
    hours: 'Tue – Sat, 8:00 AM – 3:00 PM',
    languages: ['English', 'Igbo', 'Pidgin'],
    hmos: ['NHIA', 'Bluewave HMO'],
    fee: 30000,
    telehealth: true,
    verified: true,
    about:
      'Interventional cardiologist running the hypertension and heart-failure clinic. Works closely with the Sinachi blood pressure programme and reviews home BP logs.',
    services: ['Hypertension clinic', 'ECG & echo review', 'Heart failure follow-up'],
    yearsExperience: 11,
  },
  {
    id: 'provider-tunde-bello',
    name: 'Dr. Tunde Bello',
    type: 'Doctor',
    specialty: 'Physiotherapist',
    facility: 'MoveWell Physio Studio',
    area: 'Lekki Phase 1',
    address: '22 Admiralty Way, Lekki Phase 1',
    distanceKm: 5.1,
    rating: 4.8,
    reviews: 97,
    nextSlot: 'Thu, 2:00 PM',
    nextSlotInHours: 50,
    hours: 'Mon – Sat, 7:00 AM – 7:00 PM',
    languages: ['English', 'Yoruba'],
    hmos: ['Harmony HMO', 'Self-pay'],
    fee: 18000,
    telehealth: false,
    verified: true,
    about:
      'Sports and musculoskeletal physiotherapist. Builds home exercise plans for knee, back and post-surgery recovery, with progress check-ins every two weeks.',
    services: ['Knee rehab', 'Back pain', 'Post-op recovery', 'Home exercise plans'],
    yearsExperience: 9,
  },
  {
    id: 'provider-yusuf-abdullahi',
    name: 'Dr. Yusuf Abdullahi',
    type: 'Doctor',
    specialty: 'Family physician',
    facility: 'Sinachi Family Clinic',
    area: 'Yaba',
    address: '8 Herbert Macaulay Way, Yaba',
    distanceKm: 9.6,
    rating: 4.7,
    reviews: 341,
    nextSlot: 'Today, 6:15 PM',
    nextSlotInHours: 5,
    hours: 'Daily, 8:00 AM – 9:00 PM',
    languages: ['English', 'Hausa', 'Yoruba'],
    hmos: ['NHIA', 'Harmony HMO', 'Bluewave HMO', 'Sinachi Care+'],
    fee: 12000,
    telehealth: true,
    verified: true,
    about:
      'General practice for the whole family — fevers, malaria, diabetes and blood pressure reviews, school medicals and referrals to specialists.',
    services: ['General consults', 'Malaria & typhoid', 'Chronic care reviews', 'Referrals'],
    yearsExperience: 16,
  },
  {
    id: 'provider-marina-specialist',
    name: 'Marina Specialist Hospital',
    type: 'Hospital',
    specialty: 'Cardiology, neurology, emergency care',
    area: 'Lagos Island',
    address: '1 Marina Road, Lagos Island',
    distanceKm: 7.8,
    rating: 4.6,
    reviews: 1204,
    nextSlot: '24/7 emergency',
    nextSlotInHours: 0,
    hours: 'Open 24 hours',
    languages: ['English', 'Yoruba', 'Igbo', 'Hausa'],
    hmos: ['NHIA', 'Harmony HMO', 'Bluewave HMO', 'Sinachi Care+'],
    fee: 15000,
    telehealth: false,
    verified: true,
    about:
      '180-bed tertiary hospital with a 24-hour emergency unit, ICU, cath lab and stroke service. Sinachi patients get priority triage with their shared record.',
    services: ['Emergency & trauma', 'ICU', 'Cath lab', 'Stroke unit', 'Maternity'],
  },
  {
    id: 'provider-lekki-bay',
    name: 'Lekki Bay General Hospital',
    type: 'Hospital',
    specialty: 'General surgery, maternity, paediatrics',
    area: 'Lekki',
    address: 'Plot 5, Lekki–Epe Expressway',
    distanceKm: 11.2,
    rating: 4.4,
    reviews: 863,
    nextSlot: 'Tomorrow, 8:00 AM',
    nextSlotInHours: 19,
    hours: 'Open 24 hours',
    languages: ['English', 'Yoruba'],
    hmos: ['NHIA', 'Bluewave HMO', 'Self-pay'],
    fee: 10000,
    telehealth: false,
    verified: true,
    about:
      'Community general hospital with outpatient clinics, theatre, maternity and a children’s ward. Lab and pharmacy on site.',
    services: ['Outpatient clinics', 'Surgery', 'Maternity', 'Paediatrics'],
  },
  {
    id: 'provider-sinachi-pharmacy',
    name: 'Sinachi Pharmacy — Oniru',
    type: 'Pharmacy',
    specialty: 'Refills, counselling and home delivery',
    area: 'Oniru',
    address: '27 Palace Road, Oniru',
    distanceKm: 2.9,
    rating: 4.7,
    reviews: 436,
    nextSlot: 'Open now · until 9 PM',
    nextSlotInHours: 0,
    hours: 'Mon – Sat, 8:00 AM – 9:00 PM · Sun, 12 – 6 PM',
    languages: ['English', 'Yoruba', 'Pidgin'],
    hmos: ['NHIA', 'Harmony HMO', 'Sinachi Care+'],
    telehealth: true,
    verified: true,
    about:
      'Full-service pharmacy linked to your Sinachi prescriptions. Pharmacists check interactions before dispensing and deliver across the Island the same day.',
    services: ['e-Prescription refills', 'Medication review', 'BP checks', 'Same-day delivery'],
  },
  {
    id: 'provider-adeola-pharmacy',
    name: 'Adeola Pharmacy',
    type: 'Pharmacy',
    specialty: 'Community pharmacy and vaccinations',
    area: 'Surulere',
    address: '41 Adeniran Ogunsanya Street, Surulere',
    distanceKm: 12.4,
    rating: 4.5,
    reviews: 188,
    nextSlot: 'Opens 8 AM tomorrow',
    nextSlotInHours: 18,
    hours: 'Mon – Sat, 8:00 AM – 8:00 PM',
    languages: ['English', 'Yoruba'],
    hmos: ['NHIA', 'Self-pay'],
    telehealth: false,
    verified: false,
    about: 'Neighbourhood pharmacy offering refills, malaria tests, blood glucose checks and adult vaccinations.',
    services: ['Refills', 'Malaria RDT', 'Glucose checks', 'Vaccinations'],
  },
  {
    id: 'provider-sinachi-diagnostics',
    name: 'Sinachi Diagnostics — Ikoyi',
    type: 'Diagnostic Center',
    specialty: 'MRI, CT, blood work, cardiac markers',
    area: 'Ikoyi',
    address: '10 Awolowo Road, Ikoyi',
    distanceKm: 4.4,
    rating: 4.8,
    reviews: 529,
    nextSlot: 'Today, 3:00 PM',
    nextSlotInHours: 2,
    hours: 'Mon – Sat, 7:00 AM – 7:00 PM',
    languages: ['English', 'Igbo', 'Yoruba'],
    hmos: ['NHIA', 'Harmony HMO', 'Bluewave HMO', 'Sinachi Care+'],
    fee: 8500,
    telehealth: false,
    verified: true,
    about:
      'Accredited lab and imaging centre. Results land in your Sinachi record within hours and are reviewed by a pathologist or radiologist before release.',
    services: ['MRI & CT', 'Ultrasound', 'Full blood count', 'Lipid & HbA1c', 'Home sample collection'],
  },
  {
    id: 'provider-clearview-imaging',
    name: 'ClearView Imaging',
    type: 'Diagnostic Center',
    specialty: 'X-ray, ultrasound and mammography',
    area: 'Ikeja GRA',
    address: '6 Isaac John Street, Ikeja GRA',
    distanceKm: 18.3,
    rating: 4.3,
    reviews: 142,
    nextSlot: 'Fri, 9:30 AM',
    nextSlotInHours: 68,
    hours: 'Mon – Fri, 8:00 AM – 5:00 PM',
    languages: ['English', 'Yoruba'],
    hmos: ['Bluewave HMO', 'Self-pay'],
    fee: 12000,
    telehealth: false,
    verified: true,
    about: 'Imaging centre on the Mainland with walk-in X-ray, women’s health imaging and same-day ultrasound reports.',
    services: ['Digital X-ray', 'Ultrasound', 'Mammography'],
  },
];

// ─── Medical records ─────────────────────────────────────────────────────────

export const RECORD_TYPES = ['Lab', 'Imaging', 'Prescription', 'Visit note'] as const;
export type RecordType = (typeof RECORD_TYPES)[number];
export type RecordStatus = 'Normal' | 'Needs review' | 'Abnormal' | 'Pending' | 'Active' | 'Completed';

export interface LabResult {
  analyte: string;
  value: number;
  unit: string;
  low?: number;
  high?: number;
}

export interface PrescriptionLine {
  drug: string;
  dose: string;
  schedule: string;
  duration: string;
}

export interface MedicalRecord {
  id: string;
  title: string;
  type: RecordType;
  /** ISO date (yyyy-mm-dd). */
  date: string;
  provider: string;
  facility: string;
  status: RecordStatus;
  summary: string;
  fileSize: string;
  results?: LabResult[];
  findings?: string;
  impression?: string;
  prescription?: PrescriptionLine[];
  visit?: { complaint: string; assessment: string; plan: string };
}

export const medicalRecords: MedicalRecord[] = [
  {
    id: 'rec-lipid-1219',
    title: 'Lipid profile',
    type: 'Lab',
    date: '2026-12-19',
    provider: 'Dr. Ifeoma Chukwu',
    facility: 'Sinachi Diagnostics — Ikoyi',
    status: 'Needs review',
    summary: 'LDL cholesterol slightly above target; HDL and triglycerides within range.',
    fileSize: '182 KB',
    results: [
      { analyte: 'Total cholesterol', value: 5.6, unit: 'mmol/L', high: 5.2 },
      { analyte: 'LDL cholesterol', value: 3.7, unit: 'mmol/L', high: 3.0 },
      { analyte: 'HDL cholesterol', value: 1.3, unit: 'mmol/L', low: 1.0 },
      { analyte: 'Triglycerides', value: 1.4, unit: 'mmol/L', high: 1.7 },
    ],
  },
  {
    id: 'rec-hba1c-1212',
    title: 'HbA1c and fasting glucose',
    type: 'Lab',
    date: '2026-12-12',
    provider: 'Dr. Yusuf Abdullahi',
    facility: 'Sinachi Diagnostics — Ikoyi',
    status: 'Abnormal',
    summary: 'HbA1c 7.4% — above the 7.0% target. Fasting glucose also raised.',
    fileSize: '146 KB',
    results: [
      { analyte: 'HbA1c', value: 7.4, unit: '%', high: 7.0 },
      { analyte: 'Fasting glucose', value: 7.9, unit: 'mmol/L', low: 3.9, high: 5.5 },
      { analyte: 'eGFR', value: 92, unit: 'mL/min/1.73m²', low: 60 },
    ],
  },
  {
    id: 'rec-rx-1212',
    title: 'Metformin and amlodipine',
    type: 'Prescription',
    date: '2026-12-12',
    provider: 'Dr. Yusuf Abdullahi',
    facility: 'Sinachi Family Clinic',
    status: 'Active',
    summary: 'Metformin increased to 1 g twice daily; amlodipine 5 mg continued.',
    fileSize: '64 KB',
    prescription: [
      { drug: 'Metformin', dose: '1 g', schedule: 'Twice daily with meals', duration: '90 days' },
      { drug: 'Amlodipine', dose: '5 mg', schedule: 'Once daily, morning', duration: '90 days' },
    ],
  },
  {
    id: 'rec-visit-1212',
    title: 'Diabetes and blood pressure review',
    type: 'Visit note',
    date: '2026-12-12',
    provider: 'Dr. Yusuf Abdullahi',
    facility: 'Sinachi Family Clinic',
    status: 'Completed',
    summary: 'Quarterly review. Home BP improving; glucose control needs tightening.',
    fileSize: '58 KB',
    visit: {
      complaint: 'Routine quarterly review. Occasional evening headaches, no chest pain.',
      assessment:
        'Type 2 diabetes, sub-optimal control (HbA1c 7.4%). Hypertension, improving on home readings (average 136/86).',
      plan: 'Increase metformin to 1 g BD. Continue amlodipine. Repeat HbA1c in 3 months. Join Metabolic Kitchen tribe for meal planning.',
    },
  },
  {
    id: 'rec-ecg-1128',
    title: '12-lead ECG',
    type: 'Imaging',
    date: '2026-11-28',
    provider: 'Dr. Ifeoma Chukwu',
    facility: 'Lekki Bay General Hospital',
    status: 'Normal',
    summary: 'Sinus rhythm at 72 bpm. No signs of strain or ischaemia.',
    fileSize: '1.2 MB',
    findings: 'Normal sinus rhythm, rate 72 bpm. Normal axis. PR 160 ms, QRS 90 ms, QTc 410 ms. No ST changes.',
    impression: 'Normal ECG.',
  },
  {
    id: 'rec-fbc-1128',
    title: 'Full blood count',
    type: 'Lab',
    date: '2026-11-28',
    provider: 'Dr. Ifeoma Chukwu',
    facility: 'Sinachi Diagnostics — Ikoyi',
    status: 'Normal',
    summary: 'All indices within reference range.',
    fileSize: '121 KB',
    results: [
      { analyte: 'Haemoglobin', value: 13.4, unit: 'g/dL', low: 12.0, high: 15.5 },
      { analyte: 'White cell count', value: 6.2, unit: '×10⁹/L', low: 4.0, high: 11.0 },
      { analyte: 'Platelets', value: 248, unit: '×10⁹/L', low: 150, high: 400 },
      { analyte: 'MCV', value: 86, unit: 'fL', low: 80, high: 100 },
    ],
  },
  {
    id: 'rec-mri-1104',
    title: 'Brain MRI',
    type: 'Imaging',
    date: '2026-11-04',
    provider: 'Dr. Maya Okafor',
    facility: 'Sinachi Diagnostics — Ikoyi',
    status: 'Normal',
    summary: 'No acute intracranial abnormality. Findings consistent with migraine history.',
    fileSize: '48.6 MB',
    findings:
      'No restricted diffusion, haemorrhage or mass effect. Ventricles and sulci normal for age. A few tiny non-specific white-matter foci, common in migraine.',
    impression: 'No acute abnormality. No follow-up imaging required.',
  },
  {
    id: 'rec-visit-1104',
    title: 'Neurology consultation',
    type: 'Visit note',
    date: '2026-11-04',
    provider: 'Dr. Maya Okafor',
    facility: 'Marina Specialist Hospital',
    status: 'Completed',
    summary: 'Migraine without aura. Started on preventive therapy and headache diary.',
    fileSize: '72 KB',
    visit: {
      complaint: 'Recurrent one-sided headaches, 4–5 per month, with light sensitivity.',
      assessment: 'Migraine without aura. Normal neurological examination and MRI.',
      plan: 'Propranolol 40 mg daily for prevention. Keep a headache diary in Sinachi. Review in 8 weeks by video.',
    },
  },
  {
    id: 'rec-rx-1104',
    title: 'Propranolol (migraine prevention)',
    type: 'Prescription',
    date: '2026-11-04',
    provider: 'Dr. Maya Okafor',
    facility: 'Marina Specialist Hospital',
    status: 'Active',
    summary: 'Propranolol 40 mg daily; paracetamol as needed for acute attacks.',
    fileSize: '51 KB',
    prescription: [
      { drug: 'Propranolol', dose: '40 mg', schedule: 'Once daily', duration: '8 weeks' },
      { drug: 'Paracetamol', dose: '1 g', schedule: 'Up to 4 times daily as needed', duration: 'As needed' },
    ],
  },
  {
    id: 'rec-urine-1022',
    title: 'Urine albumin-to-creatinine ratio',
    type: 'Lab',
    date: '2026-10-22',
    provider: 'Dr. Yusuf Abdullahi',
    facility: 'Sinachi Diagnostics — Ikoyi',
    status: 'Pending',
    summary: 'Sample received. Results expected within 48 hours.',
    fileSize: '—',
  },
  {
    id: 'rec-knee-1015',
    title: 'Left knee X-ray',
    type: 'Imaging',
    date: '2026-10-15',
    provider: 'Dr. Tunde Bello',
    facility: 'ClearView Imaging',
    status: 'Needs review',
    summary: 'Mild medial joint-space narrowing. Physiotherapy recommended.',
    fileSize: '6.3 MB',
    findings: 'Mild narrowing of the medial compartment with small marginal osteophytes. No fracture or effusion.',
    impression: 'Early osteoarthritic change, left knee.',
  },
];

// ─── NCD programmes ──────────────────────────────────────────────────────────

export interface NcdReading {
  /** ISO date (yyyy-mm-dd). */
  date: string;
  value: number;
  /** Second value for paired metrics (diastolic BP). */
  value2?: number;
}

export interface NcdMetric {
  id: string;
  label: string;
  unit: string;
  /** Human target, e.g. "< 135/85". */
  target: string;
  /** Upper bound for value (and value2 when paired). */
  max?: number;
  max2?: number;
  min?: number;
  paired?: boolean;
  readings: NcdReading[];
}

export interface CareTeamMember {
  name: string;
  role: string;
}

export interface NcdProgram {
  id: string;
  name: string;
  condition: string;
  status: 'Active' | 'Recommended';
  enrolledSince?: string;
  week: number;
  totalWeeks: number;
  nextCheckIn: string;
  nextCheckInWith: string;
  careTeam: CareTeamMember[];
  goals: { label: string; done: boolean }[];
  metrics: NcdMetric[];
}

export const ncdPrograms: NcdProgram[] = [
  {
    id: 'ncd-hypertension',
    name: 'Blood pressure programme',
    condition: 'Hypertension',
    status: 'Active',
    enrolledSince: '2026-08-04',
    week: 21,
    totalWeeks: 26,
    nextCheckIn: 'Fri 2 Jan, 10:00 AM',
    nextCheckInWith: 'Nurse Amara Yusuf',
    careTeam: [
      { name: 'Dr. Ifeoma Chukwu', role: 'Cardiologist' },
      { name: 'Nurse Amara Yusuf', role: 'Care coordinator' },
      { name: 'Kemi Adeyemi', role: 'Dietitian' },
    ],
    goals: [
      { label: 'Log BP 5 mornings a week', done: true },
      { label: 'Keep salt under 5 g a day', done: true },
      { label: '30-minute walk, 4 days a week', done: false },
    ],
    metrics: [
      {
        id: 'bp',
        label: 'Blood pressure',
        unit: 'mmHg',
        target: '< 135/85',
        max: 135,
        max2: 85,
        paired: true,
        readings: [
          { date: '2026-12-08', value: 142, value2: 90 },
          { date: '2026-12-15', value: 138, value2: 88 },
          { date: '2026-12-22', value: 136, value2: 86 },
          { date: '2026-12-28', value: 134, value2: 84 },
        ],
      },
      {
        id: 'hr',
        label: 'Resting heart rate',
        unit: 'bpm',
        target: '60 – 80',
        min: 60,
        max: 80,
        readings: [
          { date: '2026-12-15', value: 78 },
          { date: '2026-12-28', value: 74 },
        ],
      },
    ],
  },
  {
    id: 'ncd-diabetes',
    name: 'Metabolic balance',
    condition: 'Type 2 diabetes',
    status: 'Active',
    enrolledSince: '2026-09-15',
    week: 15,
    totalWeeks: 24,
    nextCheckIn: 'Tue 6 Jan, 2:30 PM',
    nextCheckInWith: 'Dr. Yusuf Abdullahi',
    careTeam: [
      { name: 'Dr. Yusuf Abdullahi', role: 'Family physician' },
      { name: 'Kemi Adeyemi', role: 'Dietitian' },
      { name: 'Chinedu Obi', role: 'Health coach' },
    ],
    goals: [
      { label: 'Fasting glucose 3× a week', done: true },
      { label: 'High-fibre breakfast daily', done: false },
      { label: 'Lose 3 kg by March', done: false },
    ],
    metrics: [
      {
        id: 'fbg',
        label: 'Fasting glucose',
        unit: 'mmol/L',
        target: '4.4 – 7.0',
        min: 4.4,
        max: 7.0,
        readings: [
          { date: '2026-12-10', value: 8.2 },
          { date: '2026-12-17', value: 7.6 },
          { date: '2026-12-24', value: 7.3 },
          { date: '2026-12-28', value: 7.1 },
        ],
      },
      {
        id: 'weight',
        label: 'Weight',
        unit: 'kg',
        target: '≤ 82',
        max: 82,
        readings: [
          { date: '2026-12-01', value: 85.4 },
          { date: '2026-12-15', value: 84.6 },
          { date: '2026-12-28', value: 84.1 },
        ],
      },
    ],
  },
  {
    id: 'ncd-heart',
    name: 'Heart-healthy habits',
    condition: 'Cholesterol & cardiovascular risk',
    status: 'Recommended',
    week: 0,
    totalWeeks: 12,
    nextCheckIn: 'Starts after enrolment',
    nextCheckInWith: 'Dr. Ifeoma Chukwu',
    careTeam: [
      { name: 'Dr. Ifeoma Chukwu', role: 'Cardiologist' },
      { name: 'Chinedu Obi', role: 'Health coach' },
    ],
    goals: [
      { label: 'Bring LDL under 3.0 mmol/L', done: false },
      { label: '7,000 steps a day', done: false },
      { label: 'Two fish meals a week', done: false },
    ],
    metrics: [
      {
        id: 'steps',
        label: 'Daily steps',
        unit: 'steps',
        target: '≥ 7,000',
        min: 7000,
        readings: [{ date: '2026-12-28', value: 5400 }],
      },
    ],
  },
];

// ─── Sinachi Tribe ───────────────────────────────────────────────────────────

export interface TribeCommunity {
  id: string;
  name: string;
  topic: string;
  members: number;
  postsThisWeek: number;
  host: string;
  hostRole: string;
  nextSession: { title: string; when: string };
  tags: string[];
  joined: boolean;
}

export type TribeRole = 'Clinician' | 'Moderator' | 'Member';

export interface TribePost {
  id: string;
  communityId: string;
  author: string;
  role: TribeRole;
  /** Pre-rendered relative time, e.g. "2h ago". */
  time: string;
  body: string;
  likes: number;
  replies: number;
  pinned?: boolean;
}

export const tribeGroups: TribeCommunity[] = [
  {
    id: 'tribe-bp',
    name: 'Pressure Point',
    topic: 'Living well with high blood pressure — home readings, salt swaps and medication questions.',
    members: 412,
    postsThisWeek: 38,
    host: 'Dr. Ifeoma Chukwu',
    hostRole: 'Cardiologist',
    nextSession: { title: 'Ask a cardiologist: reading your home BP log', when: 'Thu 1 Jan, 7:00 PM' },
    tags: ['hypertension', 'home monitoring'],
    joined: true,
  },
  {
    id: 'tribe-metabolic',
    name: 'Metabolic Kitchen',
    topic: 'Low added-sugar versions of Nigerian staples, portion guides and weekly meal plans.',
    members: 286,
    postsThisWeek: 52,
    host: 'Kemi Adeyemi',
    hostRole: 'Dietitian',
    nextSession: { title: 'Live cook-along: unripe plantain porridge', when: 'Sat 3 Jan, 10:00 AM' },
    tags: ['nutrition', 'diabetes'],
    joined: true,
  },
  {
    id: 'tribe-migraine',
    name: 'Headache Diaries',
    topic: 'Peer support for migraine — triggers, sleep, screen time and what has worked for others.',
    members: 158,
    postsThisWeek: 17,
    host: 'Dr. Maya Okafor',
    hostRole: 'Neurologist',
    nextSession: { title: 'Sleep and migraine: a practical Q&A', when: 'Wed 7 Jan, 8:00 PM' },
    tags: ['migraine', 'sleep'],
    joined: false,
  },
  {
    id: 'tribe-mobility',
    name: 'Mobility After Work',
    topic: 'Gentle evening routines for knees, hips and backs after long days in Lagos traffic.',
    members: 203,
    postsThisWeek: 24,
    host: 'Dr. Tunde Bello',
    hostRole: 'Physiotherapist',
    nextSession: { title: '20-minute knee-friendly routine', when: 'Mon 5 Jan, 7:30 PM' },
    tags: ['physio', 'movement'],
    joined: false,
  },
  {
    id: 'tribe-mums',
    name: 'New Mums Lagos',
    topic: 'Postnatal recovery, breastfeeding and baby sleep — moderated by midwives.',
    members: 531,
    postsThisWeek: 71,
    host: 'Midwife Funmi Ola',
    hostRole: 'Midwife',
    nextSession: { title: 'Breastfeeding clinic (video)', when: 'Fri 2 Jan, 11:00 AM' },
    tags: ['maternal health', 'parenting'],
    joined: false,
  },
];

export const tribePosts: TribePost[] = [
  {
    id: 'post-1',
    communityId: 'tribe-bp',
    author: 'Dr. Ifeoma Chukwu',
    role: 'Clinician',
    time: '2h ago',
    body:
      'Reminder before Thursday’s session: take two readings a minute apart, seated, arm at heart level, before coffee. Bring your last 7 days and we’ll go through a few together.',
    likes: 64,
    replies: 12,
    pinned: true,
  },
  {
    id: 'post-2',
    communityId: 'tribe-metabolic',
    author: 'Bisola A.',
    role: 'Member',
    time: '4h ago',
    body:
      'Swapped white rice for ofada + extra vegetables this week and my fasting numbers dropped from 8.1 to 7.2. Small wins! Anyone have a good moi moi recipe with less oil?',
    likes: 41,
    replies: 9,
  },
  {
    id: 'post-3',
    communityId: 'tribe-metabolic',
    author: 'Kemi Adeyemi',
    role: 'Moderator',
    time: '6h ago',
    body:
      'This week’s meal plan is up in the files tab — five breakfasts under 30 g of carbs using akara, eggs, oats and beans. Tag me with photos of what you make.',
    likes: 88,
    replies: 21,
  },
  {
    id: 'post-4',
    communityId: 'tribe-bp',
    author: 'Emeka N.',
    role: 'Member',
    time: 'Yesterday',
    body:
      'Three weeks of logging every morning and my average is finally under 135/85. The reminder from the app at 7am really helps.',
    likes: 57,
    replies: 7,
  },
  {
    id: 'post-5',
    communityId: 'tribe-migraine',
    author: 'Dr. Maya Okafor',
    role: 'Clinician',
    time: 'Yesterday',
    body:
      'Quick tip: if you get headaches on weekends, keep your wake-up time within an hour of your weekday alarm. “Lie-in migraines” are very common.',
    likes: 33,
    replies: 5,
  },
  {
    id: 'post-6',
    communityId: 'tribe-mobility',
    author: 'Tolu F.',
    role: 'Member',
    time: '2 days ago',
    body: 'Did the wall-sit routine from Monday’s session three times this week — stairs at the office feel easier already.',
    likes: 19,
    replies: 3,
  },
];
