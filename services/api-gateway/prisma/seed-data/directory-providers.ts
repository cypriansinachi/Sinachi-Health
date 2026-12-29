/** Copied from apps/client/lib/mocks/patient-resources.ts (patient provider directory). */

export const PROVIDER_TYPES = [
  'Doctor',
  'Hospital',
  'Pharmacy',
  'Diagnostic Center',
] as const;
export type ProviderType = (typeof PROVIDER_TYPES)[number];

export interface DirectoryProvider {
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

export const providerDirectory: DirectoryProvider[] = [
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
    services: [
      'Migraine care',
      'MRI review',
      'EEG interpretation',
      'Memory clinic',
    ],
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
    services: [
      'Hypertension clinic',
      'ECG & echo review',
      'Heart failure follow-up',
    ],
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
    services: [
      'Knee rehab',
      'Back pain',
      'Post-op recovery',
      'Home exercise plans',
    ],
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
    services: [
      'General consults',
      'Malaria & typhoid',
      'Chronic care reviews',
      'Referrals',
    ],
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
    services: [
      'Emergency & trauma',
      'ICU',
      'Cath lab',
      'Stroke unit',
      'Maternity',
    ],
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
    services: [
      'e-Prescription refills',
      'Medication review',
      'BP checks',
      'Same-day delivery',
    ],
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
    about:
      'Neighbourhood pharmacy offering refills, malaria tests, blood glucose checks and adult vaccinations.',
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
    services: [
      'MRI & CT',
      'Ultrasound',
      'Full blood count',
      'Lipid & HbA1c',
      'Home sample collection',
    ],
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
    about:
      'Imaging centre on the Mainland with walk-in X-ray, women’s health imaging and same-day ultrasound reports.',
    services: ['Digital X-ray', 'Ultrasound', 'Mammography'],
  },
];
