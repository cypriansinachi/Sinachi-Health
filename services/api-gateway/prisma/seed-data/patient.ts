/**
 * Ashley Curtin's patient record. Copied from apps/client/lib/portal/patient-mock.ts
 * (getPatientDashboardMock). Relative dates are expressed as day offsets from the
 * day the seed runs, like the mock's isoDaysFromNow().
 */

export type TrendPeriod = '7d' | '30d' | '90d';

/**
 * Deterministic reading series (same as the client mock): eases from `start` to `end`
 * with a small repeatable wobble. The last point is always exactly `end`.
 */
export function trend(
  start: number,
  end: number,
  points: number,
  wobble: number,
  seed: number,
  decimals = 0,
): number[] {
  const factor = 10 ** decimals;
  return Array.from({ length: points }, (_, i) => {
    const t = points === 1 ? 1 : i / (points - 1);
    const base = start + (end - start) * t;
    const noise =
      i === points - 1
        ? 0
        : Math.sin((i + 1) * 12.9898 + seed * 78.233) * wobble;
    return Math.round((base + noise) * factor) / factor;
  });
}

export interface SeedMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
  status: 'normal' | 'good' | 'low' | 'high' | 'critical';
  iconKey: string;
  kind?: string;
  /** Mock label, e.g. "Today, 07:40"; the seed turns it into a timestamp. */
  measuredAt?: string;
  source?: string;
  series?: Record<TrendPeriod, number[]>;
  secondarySeries?: Record<TrendPeriod, number[]>;
}

/** When each mock `measuredAt` label happened: [days ago, "HH:MM"]. "Mon" is modelled as 3 days ago. */
export const MEASURED_AT: Record<string, [number, string]> = {
  'Today, 07:40': [0, '07:40'],
  'Today, 07:41': [0, '07:41'],
  'Yesterday, 07:15': [1, '07:15'],
  'Mon, 06:50': [3, '06:50'],
};

export const ashleyProfile = {
  id: 'pat-001',
  fullName: 'Ashley Curtin',
  avatarUrl: 'https://i.pravatar.cc/150?u=ashley-patient',
  dateOfBirth: '1988-07-14',
  heightCm: 168,
  sex: 'F',
  mrn: '10482',
  city: 'Lagos',
  phone: '+2348035550142',
  plan: 'Family',
  status: 'active',
};

export const healthMetrics: SeedMetric[] = [
  {
    id: 'bp',
    kind: 'bloodPressure',
    label: 'Blood pressure',
    value: '128/82',
    unit: 'mmHg',
    status: 'high',
    iconKey: 'pressure',
    measuredAt: 'Today, 07:40',
    source: 'Home monitor',
    series: {
      '7d': trend(131, 128, 7, 2.5, 1),
      '30d': trend(134, 128, 10, 3, 2),
      '90d': trend(142, 128, 13, 3, 3),
    },
    secondarySeries: {
      '7d': trend(84, 82, 7, 1.5, 4),
      '30d': trend(86, 82, 10, 2, 5),
      '90d': trend(91, 82, 13, 2, 6),
    },
  },
  {
    id: 'hr',
    kind: 'heartRate',
    label: 'Resting heart rate',
    value: '72',
    unit: 'bpm',
    status: 'normal',
    iconKey: 'heart',
    measuredAt: 'Today, 07:40',
    source: 'Home monitor',
    series: {
      '7d': trend(74, 72, 7, 2, 7),
      '30d': trend(76, 72, 10, 3, 8),
      '90d': trend(79, 72, 13, 3, 9),
    },
  },
  {
    id: 'gl',
    kind: 'glucose',
    label: 'Fasting glucose',
    value: '5.4',
    unit: 'mmol/L',
    status: 'normal',
    iconKey: 'drop',
    measuredAt: 'Yesterday, 07:15',
    source: 'Glucometer',
    series: {
      '7d': trend(5.5, 5.4, 7, 0.15, 10, 1),
      '30d': trend(5.7, 5.4, 10, 0.2, 11, 1),
      '90d': trend(6.1, 5.4, 13, 0.2, 12, 1),
    },
  },
  {
    id: 'spo2',
    kind: 'spo2',
    label: 'Oxygen saturation',
    value: '98',
    unit: '%',
    status: 'normal',
    iconKey: 'lungs',
    measuredAt: 'Today, 07:41',
    source: 'Pulse oximeter',
    series: {
      '7d': trend(98, 98, 7, 0.8, 13),
      '30d': trend(97, 98, 10, 0.8, 14),
      '90d': trend(97, 98, 13, 0.8, 15),
    },
  },
  {
    id: 'wt',
    kind: 'weight',
    label: 'Weight',
    value: '74.2',
    unit: 'kg',
    status: 'high',
    iconKey: 'scale',
    measuredAt: 'Mon, 06:50',
    source: 'Smart scale',
    series: {
      '7d': trend(74.6, 74.2, 7, 0.2, 16, 1),
      '30d': trend(75.8, 74.2, 10, 0.3, 17, 1),
      '90d': trend(78.1, 74.2, 13, 0.4, 18, 1),
    },
  },
];

export const prescriptions = [
  {
    id: 'rx-1',
    name: 'Amlodipine 5 mg',
    instruction: '1 tablet every morning',
    purpose: 'Blood pressure',
    schedule: { morning: true, afternoon: false, evening: false },
    doses: [
      {
        id: 'rx-1-am',
        time: '08:00',
        amount: '1 tablet',
        note: 'With breakfast',
        takenAt: '08:05',
      },
    ],
    supplyDays: 21,
  },
  {
    id: 'rx-2',
    name: 'Vitamin D3 1,000 IU',
    instruction: '1 capsule daily with food',
    purpose: 'Vitamin D maintenance',
    schedule: { morning: false, afternoon: true, evening: false },
    doses: [
      { id: 'rx-2-pm', time: '13:00', amount: '1 capsule', note: 'With lunch' },
    ],
    supplyDays: 40,
  },
  {
    id: 'rx-3',
    name: 'Atorvastatin 10 mg',
    instruction: '1 tablet at bedtime',
    purpose: 'Cholesterol',
    schedule: { morning: false, afternoon: false, evening: true },
    doses: [
      {
        id: 'rx-3-night',
        time: '21:00',
        amount: '1 tablet',
        note: 'At bedtime',
      },
    ],
    supplyDays: 4,
  },
];

/** Mock dates were "14 Dec 2026" / "2 Dec 2026" against today = 29 Dec 2026. */
export const labResults = [
  {
    id: 'lab-lipid',
    title: 'Lipid panel',
    summary: 'LDL 3.1 mmol/L · HDL 1.4 mmol/L · Triglycerides 1.6 mmol/L',
    dayOffset: -15,
    status: 'borderline',
    orderedBy: 'Dr. Damian Lewis',
  },
  {
    id: 'lab-hba1c',
    title: 'HbA1c',
    summary: '5.7 % — down from 6.0 % in September',
    dayOffset: -15,
    status: 'improving',
    orderedBy: 'Dr. Michael Chen',
  },
  {
    id: 'lab-kidney',
    title: 'Kidney function',
    summary: 'eGFR 94 mL/min/1.73 m² · Creatinine 68 µmol/L',
    dayOffset: -15,
    status: 'normal',
    orderedBy: 'Dr. Michael Chen',
  },
  {
    id: 'lab-ecg',
    title: '12-lead ECG',
    summary: 'Normal sinus rhythm at 72 bpm, no ischaemic changes',
    dayOffset: -27,
    status: 'normal',
    orderedBy: 'Dr. Damian Lewis',
  },
];

export const conditions = [
  {
    id: 'cond-bp',
    name: 'Stage 1 hypertension',
    detail: 'Home readings averaging 130/84 mmHg; on amlodipine since March',
    since: 'Mar 2026',
    status: 'active',
  },
  {
    id: 'cond-prediabetes',
    name: 'Prediabetes',
    detail: 'HbA1c back to 5.7 % with diet changes; recheck in 3 months',
    since: 'Sep 2026',
    status: 'monitoring',
  },
  {
    id: 'cond-knee',
    name: 'Left knee patellar calcification',
    detail: 'Mild; managed with home physiotherapy',
    since: 'May 2026',
    status: 'monitoring',
  },
  {
    id: 'cond-vitd',
    name: 'Vitamin D deficiency',
    detail: 'Corrected; continuing a maintenance dose',
    since: 'Feb 2026',
    status: 'resolved',
  },
];

export const allergies = ['Penicillin (rash)', 'Shellfish'];

export const carePlan = [
  {
    id: 'ncd-hypertension-watch',
    name: 'Blood Pressure Watch',
    condition: 'Hypertension',
    coach: 'Nurse Amara Yusuf',
    progress: 42,
    nextStep: 'Log 2 more morning readings this week',
  },
  {
    id: 'ncd-metabolic-balance',
    name: 'Metabolic Balance Sprint',
    condition: 'Glucose and weight',
    coach: 'Dietitian Kemi Adeyemi',
    progress: 68,
    nextStep: 'Share your food diary before Thursday',
  },
];

export const diagnosticResults = {
  'Brain Optimization': {
    id: 'diag-1',
    title: 'Brain Problem',
    iconKey: 'brain',
    images: [
      'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=300',
      'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=300',
    ],
    feedbacks: [
      {
        doctor: 'Dr. Sarah Connor',
        avatar: 'https://i.pravatar.cc/150?u=sarah',
        description:
          'Advanced neuro-imaging showing optimal cortical thickness with no significant deviations in the parietal lobe.',
      },
      {
        doctor: 'Dr. Michael Chen',
        avatar: 'https://i.pravatar.cc/150?u=michael',
        description:
          'Secondary analysis confirms high neural density. Suggesting 8 weeks of cognitive training for further optimization.',
      },
    ],
  },
  'Heart Rhythm': {
    id: 'diag-2',
    title: 'Heart Problem',
    iconKey: 'heart',
    images: [
      'https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=300',
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300',
    ],
    feedbacks: [
      {
        doctor: 'Dr. Ronald Richards',
        avatar: 'https://i.pravatar.cc/150?u=ronald',
        description:
          'Consistent heart rhythm with minor variations under stress. Sinus node function within expected range for age.',
      },
    ],
  },
  'Digestive System': {
    id: 'diag-3',
    title: 'Kidney Problem',
    iconKey: 'stethoscope',
    images: [
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=300',
      'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=300',
    ],
    feedbacks: [
      {
        doctor: 'Dr. Leslie Alexander',
        avatar: 'https://i.pravatar.cc/150?u=leslie',
        description:
          'Kidney function is within optimal parameters. Minor metabolic fluctuations noted during peak activity cycles.',
      },
    ],
  },
  'Leg Stability': {
    id: 'diag-4',
    title: 'Knee Problem',
    iconKey: 'bone',
    images: [
      'https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=300',
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300',
    ],
    feedbacks: [
      {
        doctor: 'Dr. Robert Fox',
        avatar: 'https://i.pravatar.cc/150?u=robert',
        description:
          'Symmetry is maintained at 98%. Minor calcification noted in the left patellar region, requiring light physiotherapy.',
      },
    ],
  },
};

/**
 * The dashboard's appointment list (mock ids apt-1..apt-4). Stored as regular
 * appointments so they also show on the patient board. apt-1 is with Dr. Damian
 * Lewis, who is a real login, so it also shows on his doctor board.
 * `location` / `address` are kept apart for the dashboard shape.
 */
export const dashboardAppointments = [
  {
    id: 'apt-1',
    title: 'Blood pressure review',
    description:
      'Review your home blood pressure log and adjust amlodipine if needed.',
    doctorName: 'Dr. Damian Lewis',
    specialty: 'Cardiologist',
    time: '16:30',
    dayOffset: 0,
    mode: 'in_person' as const,
    careSetting: 'Clinic',
    location: 'Lagoon Specialist Hospital',
    address: '12 Broad Street, Lagos Island, Lagos',
    durationMins: 30,
    prep: 'Bring your home blood pressure log and current medicines. Avoid caffeine for 30 minutes before the visit.',
    withDamian: true,
  },
  {
    id: 'apt-2',
    title: 'Nutrition check-in',
    description: 'Go through your food diary and set this week’s meal goals.',
    doctorName: 'Kemi Adeyemi',
    specialty: 'Dietitian',
    time: '10:00',
    dayOffset: 2,
    mode: 'video' as const,
    careSetting: 'Telehealth',
    meetingUrl: 'https://sinachi.health/meet/nutrition-apt-2',
    durationMins: 20,
    prep: 'Have your food diary for the past week ready.',
  },
  {
    id: 'apt-3',
    title: 'Knee physiotherapy',
    description:
      'Home exercise plan review for left knee patellar calcification.',
    doctorName: 'Dr. Tunde Bello',
    specialty: 'Physiotherapist',
    time: '14:00',
    dayOffset: 6,
    mode: 'in_person' as const,
    careSetting: 'Clinic',
    location: 'Lekki Phase 1 Clinic',
    address: 'Admiralty Way, Lekki Phase 1, Lagos',
    durationMins: 45,
  },
  {
    id: 'apt-4',
    title: 'Fasting lipid panel',
    description: 'Blood draw for a repeat fasting lipid panel.',
    doctorName: 'Sinachi Diagnostics',
    specialty: 'Laboratory',
    time: '08:00',
    dayOffset: 13,
    mode: 'in_person' as const,
    careSetting: 'Diagnostic centre',
    location: 'Sinachi Diagnostics, Ikoyi',
    address: 'Awolowo Road, Ikoyi, Lagos',
    durationMins: 15,
    prep: 'Fast for 10–12 hours beforehand. Water is fine.',
  },
];
