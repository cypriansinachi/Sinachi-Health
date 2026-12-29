/**
 * Copied from apps/admin/src/data/{types,applications,providers,patients,transactions,system,notifications,team,overview}.ts.
 * Timestamps are the mock's fixed ISO strings, measured against ADMIN_MOCK_NOW; the seed
 * shifts every one of them by (seed time - ADMIN_MOCK_NOW) so relative ages are preserved.
 */

/** apps/admin/src/lib/format.ts MOCK_NOW */
export const ADMIN_MOCK_NOW = '2026-12-29T10:30:00+01:00';

export type City =
  | 'Lagos'
  | 'Abuja'
  | 'Port Harcourt'
  | 'Ibadan'
  | 'Enugu'
  | 'Kano';
export const CITIES: readonly City[] = [
  'Lagos',
  'Abuja',
  'Port Harcourt',
  'Ibadan',
  'Enugu',
  'Kano',
];

export type ProviderType = 'doctor' | 'hospital' | 'pharmacy' | 'diagnostic';

export type ApplicationStatus =
  | 'pending'
  | 'info_requested'
  | 'approved'
  | 'rejected';

export interface ApplicationDocument {
  label: string;
  value: string;
  /** Whether the number was matched against the issuing registry. */
  verified: boolean;
}

export interface Application {
  id: string;
  name: string;
  type: ProviderType;
  /** Specialty for doctors, service line for facilities. */
  detail: string;
  city: City;
  contactName: string;
  email: string;
  submittedAt: string;
  status: ApplicationStatus;
  documents: ApplicationDocument[];
  note?: string;
}

export type ProviderStatus = 'active' | 'suspended';

export interface AdminProvider {
  id: string;
  name: string;
  type: ProviderType;
  detail: string;
  city: City;
  status: ProviderStatus;
  rating: number;
  reviews: number;
  joinedAt: string;
  /** Consultations, orders or tests completed in the last 30 days. */
  volume30d: number;
  email: string;
}

export type PatientPlan = 'Basic' | 'Family' | 'Premium' | 'Corporate';
export type PatientStatus = 'active' | 'inactive';

export interface Patient {
  id: string;
  name: string;
  city: City;
  phone: string;
  plan: PatientPlan;
  lastVisit: string;
  status: PatientStatus;
}

export type TransactionKind = 'consultation' | 'pharmacy' | 'lab';
export type TransactionStatus = 'settled' | 'pending' | 'refunded' | 'flagged';

export interface Transaction {
  id: string;
  kind: TransactionKind;
  patient: string;
  provider: string;
  amount: number;
  method: 'Card' | 'Bank transfer' | 'USSD' | 'HMO';
  status: TransactionStatus;
  createdAt: string;
  flagReason?: string;
  reviewed?: boolean;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  section: 'verifications' | 'transactions' | 'system' | 'providers';
}

export const applications: Application[] = [
  {
    id: 'APP-2041',
    name: 'Dr. Chiamaka Eze',
    type: 'doctor',
    detail: 'Paediatrics',
    city: 'Enugu',
    contactName: 'Chiamaka Eze',
    email: 'chiamaka.eze@gmail.com',
    submittedAt: '2026-12-22T09:14:00+01:00',
    status: 'pending',
    documents: [
      { label: 'MDCN folio number', value: 'MDCN/R/48213', verified: true },
      {
        label: 'Annual practising licence',
        value: 'APL-2026-118342',
        verified: true,
      },
      {
        label: 'Government ID (NIN)',
        value: '•••• •••• 4471',
        verified: false,
      },
    ],
  },
  {
    id: 'APP-2040',
    name: 'Lagoon Specialist Clinic, Lekki',
    type: 'hospital',
    detail: 'Multi-specialty clinic, 24 beds',
    city: 'Lagos',
    contactName: 'Folake Adeyemi',
    email: 'admin@lagoonlekki.ng',
    submittedAt: '2026-12-23T15:02:00+01:00',
    status: 'pending',
    documents: [
      { label: 'CAC registration', value: 'RC 1849203', verified: true },
      {
        label: 'State ministry licence',
        value: 'LSMOH/HF/2026/0931',
        verified: true,
      },
      { label: 'Medical director MDCN', value: 'MDCN/R/31022', verified: true },
    ],
  },
  {
    id: 'APP-2039',
    name: 'HealthPlus Pharmacy, Wuse II',
    type: 'pharmacy',
    detail: 'Retail pharmacy',
    city: 'Abuja',
    contactName: 'Ibrahim Musa',
    email: 'wuse2@healthplus.ng',
    submittedAt: '2026-12-24T11:40:00+01:00',
    status: 'pending',
    documents: [
      {
        label: 'PCN premises licence',
        value: 'PCN/PL/FCT/20931',
        verified: true,
      },
      {
        label: 'Superintendent pharmacist',
        value: 'PCN/RP/0148822',
        verified: false,
      },
      { label: 'CAC registration', value: 'RC 902114', verified: true },
    ],
  },
  {
    id: 'APP-2038',
    name: 'Clina-Lancet Laboratories, GRA',
    type: 'diagnostic',
    detail: 'Pathology and imaging',
    city: 'Port Harcourt',
    contactName: 'Tamuno Briggs',
    email: 'gra@clinalancet.ng',
    submittedAt: '2026-12-27T08:25:00+01:00',
    status: 'pending',
    documents: [
      {
        label: 'MLSCN laboratory licence',
        value: 'MLSCN/LAB/RV/0412',
        verified: true,
      },
      { label: 'CAC registration', value: 'RC 418230', verified: true },
      {
        label: 'Radiation safety permit',
        value: 'NNRA/RSP/2026/118',
        verified: false,
      },
    ],
  },
  {
    id: 'APP-2037',
    name: 'Dr. Abdullahi Bello',
    type: 'doctor',
    detail: 'Internal medicine',
    city: 'Kano',
    contactName: 'Abdullahi Bello',
    email: 'a.bello@akth.ng',
    submittedAt: '2026-12-28T13:10:00+01:00',
    status: 'pending',
    documents: [
      { label: 'MDCN folio number', value: 'MDCN/R/52190', verified: true },
      {
        label: 'Annual practising licence',
        value: 'APL-2026-120554',
        verified: true,
      },
      { label: 'Government ID (NIN)', value: '•••• •••• 9012', verified: true },
    ],
  },
  {
    id: 'APP-2036',
    name: 'MedPlus Pharmacy, Bodija',
    type: 'pharmacy',
    detail: 'Retail pharmacy',
    city: 'Ibadan',
    contactName: 'Oluwaseun Ajayi',
    email: 'bodija@medplus.ng',
    submittedAt: '2026-12-20T10:05:00+01:00',
    status: 'info_requested',
    note: 'Superintendent pharmacist licence expired in November. Asked for renewal receipt.',
    documents: [
      {
        label: 'PCN premises licence',
        value: 'PCN/PL/OY/11820',
        verified: true,
      },
      {
        label: 'Superintendent pharmacist',
        value: 'PCN/RP/0093310',
        verified: false,
      },
      { label: 'CAC registration', value: 'RC 655410', verified: true },
    ],
  },
  {
    id: 'APP-2035',
    name: 'Dr. Ngozi Okonkwo',
    type: 'doctor',
    detail: 'Obstetrics and gynaecology',
    city: 'Lagos',
    contactName: 'Ngozi Okonkwo',
    email: 'ngozi.okonkwo@luth.ng',
    submittedAt: '2026-12-18T16:45:00+01:00',
    status: 'approved',
    documents: [
      { label: 'MDCN folio number', value: 'MDCN/R/27741', verified: true },
      {
        label: 'Annual practising licence',
        value: 'APL-2026-097123',
        verified: true,
      },
      { label: 'Government ID (NIN)', value: '•••• •••• 2290', verified: true },
    ],
  },
  {
    id: 'APP-2034',
    name: 'Afriglobal Medicare, Garki',
    type: 'diagnostic',
    detail: 'Imaging and cardiology',
    city: 'Abuja',
    contactName: 'Hauwa Sani',
    email: 'garki@afriglobal.ng',
    submittedAt: '2026-12-16T09:30:00+01:00',
    status: 'approved',
    documents: [
      {
        label: 'MLSCN laboratory licence',
        value: 'MLSCN/LAB/FCT/0291',
        verified: true,
      },
      { label: 'CAC registration', value: 'RC 301822', verified: true },
      {
        label: 'Radiation safety permit',
        value: 'NNRA/RSP/2026/077',
        verified: true,
      },
    ],
  },
  {
    id: 'APP-2033',
    name: 'Grace Family Clinic, Trans-Ekulu',
    type: 'hospital',
    detail: 'Primary care clinic, 8 beds',
    city: 'Enugu',
    contactName: 'Emeka Nwosu',
    email: 'hello@gracefamily.ng',
    submittedAt: '2026-12-14T12:00:00+01:00',
    status: 'rejected',
    note: 'State licence number did not match the Enugu State Ministry of Health register.',
    documents: [
      { label: 'CAC registration', value: 'RC 1220934', verified: true },
      {
        label: 'State ministry licence',
        value: 'ENSMOH/PHC/0442',
        verified: false,
      },
      { label: 'Medical director MDCN', value: 'MDCN/R/40115', verified: true },
    ],
  },
];

export const VERIFICATION_SLA_DAYS = 3;

export const adminProviders: AdminProvider[] = [
  {
    id: 'PRV-1001',
    name: 'Reddington Hospital, Victoria Island',
    type: 'hospital',
    detail: 'Multi-specialty, 120 beds',
    city: 'Lagos',
    status: 'active',
    rating: 4.8,
    reviews: 1284,
    joinedAt: '2025-03-11T09:00:00+01:00',
    volume30d: 1840,
    email: 'ops@reddington.ng',
  },
  {
    id: 'PRV-1002',
    name: 'Dr. Adaobi Nnamdi',
    type: 'doctor',
    detail: 'Cardiology',
    city: 'Lagos',
    status: 'active',
    rating: 4.9,
    reviews: 412,
    joinedAt: '2025-05-02T09:00:00+01:00',
    volume30d: 164,
    email: 'adaobi.nnamdi@sinachi.health',
  },
  {
    id: 'PRV-1003',
    name: 'Nizamiye Hospital, Life Camp',
    type: 'hospital',
    detail: 'Tertiary care, 150 beds',
    city: 'Abuja',
    status: 'active',
    rating: 4.7,
    reviews: 966,
    joinedAt: '2025-04-19T09:00:00+01:00',
    volume30d: 1512,
    email: 'partners@nizamiye.ng',
  },
  {
    id: 'PRV-1004',
    name: 'HealthPlus Pharmacy, Ikeja City Mall',
    type: 'pharmacy',
    detail: 'Retail pharmacy',
    city: 'Lagos',
    status: 'active',
    rating: 4.6,
    reviews: 2210,
    joinedAt: '2025-02-07T09:00:00+01:00',
    volume30d: 3120,
    email: 'ikeja@healthplus.ng',
  },
  {
    id: 'PRV-1005',
    name: 'Clina-Lancet Laboratories, Ikoyi',
    type: 'diagnostic',
    detail: 'Pathology',
    city: 'Lagos',
    status: 'active',
    rating: 4.7,
    reviews: 1033,
    joinedAt: '2025-03-28T09:00:00+01:00',
    volume30d: 2290,
    email: 'ikoyi@clinalancet.ng',
  },
  {
    id: 'PRV-1006',
    name: 'Dr. Tunde Bakare',
    type: 'doctor',
    detail: 'General practice',
    city: 'Ibadan',
    status: 'active',
    rating: 4.5,
    reviews: 287,
    joinedAt: '2025-07-14T09:00:00+01:00',
    volume30d: 221,
    email: 'tunde.bakare@sinachi.health',
  },
  {
    id: 'PRV-1007',
    name: 'University of Port Harcourt Teaching Hospital',
    type: 'hospital',
    detail: 'Teaching hospital, 800 beds',
    city: 'Port Harcourt',
    status: 'active',
    rating: 4.3,
    reviews: 742,
    joinedAt: '2025-06-01T09:00:00+01:00',
    volume30d: 1186,
    email: 'telehealth@upth.ng',
  },
  {
    id: 'PRV-1008',
    name: 'Alpha Pharmacy, Wuse Market',
    type: 'pharmacy',
    detail: 'Retail and wholesale',
    city: 'Abuja',
    status: 'suspended',
    rating: 3.6,
    reviews: 318,
    joinedAt: '2025-08-22T09:00:00+01:00',
    volume30d: 0,
    email: 'wuse@alphapharm.ng',
  },
  {
    id: 'PRV-1009',
    name: 'Dr. Fatima Yusuf',
    type: 'doctor',
    detail: 'Dermatology',
    city: 'Kano',
    status: 'active',
    rating: 4.8,
    reviews: 356,
    joinedAt: '2025-09-09T09:00:00+01:00',
    volume30d: 142,
    email: 'fatima.yusuf@sinachi.health',
  },
  {
    id: 'PRV-1010',
    name: 'Synlab Nigeria, Trans-Amadi',
    type: 'diagnostic',
    detail: 'Pathology and imaging',
    city: 'Port Harcourt',
    status: 'active',
    rating: 4.4,
    reviews: 524,
    joinedAt: '2025-10-03T09:00:00+01:00',
    volume30d: 980,
    email: 'transamadi@synlab.ng',
  },
  {
    id: 'PRV-1011',
    name: 'Memfys Hospital, Independence Layout',
    type: 'hospital',
    detail: 'Neurosurgery, 60 beds',
    city: 'Enugu',
    status: 'active',
    rating: 4.6,
    reviews: 401,
    joinedAt: '2025-11-17T09:00:00+01:00',
    volume30d: 604,
    email: 'info@memfys.ng',
  },
  {
    id: 'PRV-1012',
    name: 'Dr. Kelechi Obi',
    type: 'doctor',
    detail: 'Psychiatry',
    city: 'Enugu',
    status: 'suspended',
    rating: 4.1,
    reviews: 98,
    joinedAt: '2026-01-12T09:00:00+01:00',
    volume30d: 0,
    email: 'kelechi.obi@sinachi.health',
  },
  {
    id: 'PRV-1013',
    name: 'MedPlus Pharmacy, Ring Road',
    type: 'pharmacy',
    detail: 'Retail pharmacy',
    city: 'Ibadan',
    status: 'active',
    rating: 4.5,
    reviews: 690,
    joinedAt: '2026-02-20T09:00:00+01:00',
    volume30d: 1420,
    email: 'ringroad@medplus.ng',
  },
  {
    id: 'PRV-1014',
    name: 'Aminu Kano Teaching Hospital',
    type: 'hospital',
    detail: 'Teaching hospital, 650 beds',
    city: 'Kano',
    status: 'active',
    rating: 4.2,
    reviews: 515,
    joinedAt: '2026-03-04T09:00:00+01:00',
    volume30d: 873,
    email: 'telehealth@akth.ng',
  },
  {
    id: 'PRV-1015',
    name: 'Dr. Olumide Adebayo',
    type: 'doctor',
    detail: 'Orthopaedics',
    city: 'Abuja',
    status: 'active',
    rating: 4.7,
    reviews: 233,
    joinedAt: '2026-04-27T09:00:00+01:00',
    volume30d: 118,
    email: 'olumide.adebayo@sinachi.health',
  },
  {
    id: 'PRV-1016',
    name: 'Afriglobal Medicare, Ikeja',
    type: 'diagnostic',
    detail: 'Imaging and cardiology',
    city: 'Lagos',
    status: 'active',
    rating: 4.6,
    reviews: 811,
    joinedAt: '2026-06-15T09:00:00+01:00',
    volume30d: 1305,
    email: 'ikeja@afriglobal.ng',
  },
];

export const patients: Patient[] = [
  {
    id: 'PT-48210',
    name: 'Amaka Obiora',
    city: 'Lagos',
    phone: '+2348031245621',
    plan: 'Family',
    lastVisit: '2026-12-28T14:20:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48197',
    name: 'Emeka Chukwu',
    city: 'Enugu',
    phone: '+2348067781034',
    plan: 'Basic',
    lastVisit: '2026-12-27T10:05:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48183',
    name: 'Zainab Abubakar',
    city: 'Kano',
    phone: '+2348129904417',
    plan: 'Premium',
    lastVisit: '2026-12-27T09:40:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48166',
    name: 'Oluwaseun Adeleke',
    city: 'Ibadan',
    phone: '+2347035568890',
    plan: 'Corporate',
    lastVisit: '2026-12-26T16:12:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48150',
    name: 'Blessing Okafor',
    city: 'Port Harcourt',
    phone: '+2348093321875',
    plan: 'Family',
    lastVisit: '2026-12-24T11:30:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48142',
    name: 'Ifeanyi Nwankwo',
    city: 'Abuja',
    phone: '+2348025567712',
    plan: 'Premium',
    lastVisit: '2026-12-23T08:50:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48121',
    name: 'Halima Garba',
    city: 'Kano',
    phone: '+2348160043398',
    plan: 'Basic',
    lastVisit: '2026-12-19T13:15:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48107',
    name: 'Chinedu Okoro',
    city: 'Lagos',
    phone: '+2349012278843',
    plan: 'Corporate',
    lastVisit: '2026-12-17T17:45:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48093',
    name: 'Funmilayo Ogunleye',
    city: 'Ibadan',
    phone: '+2348054419960',
    plan: 'Family',
    lastVisit: '2026-12-11T10:00:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48071',
    name: 'Tobechukwu Eze',
    city: 'Enugu',
    phone: '+2347068832214',
    plan: 'Basic',
    lastVisit: '2026-11-30T09:20:00+01:00',
    status: 'inactive',
  },
  {
    id: 'PT-48058',
    name: 'Aisha Mohammed',
    city: 'Abuja',
    phone: '+2348187765103',
    plan: 'Premium',
    lastVisit: '2026-11-22T15:35:00+01:00',
    status: 'active',
  },
  {
    id: 'PT-48032',
    name: 'Damilola Fashola',
    city: 'Lagos',
    phone: '+2348039912247',
    plan: 'Basic',
    lastVisit: '2026-10-14T12:10:00+01:00',
    status: 'inactive',
  },
];

export const transactions: Transaction[] = [
  {
    id: 'TXN-90418',
    kind: 'consultation',
    patient: 'Amaka Obiora',
    provider: 'Dr. Adaobi Nnamdi',
    amount: 25_000,
    method: 'Card',
    status: 'settled',
    createdAt: '2026-12-29T09:12:00+01:00',
  },
  {
    id: 'TXN-90417',
    kind: 'pharmacy',
    patient: 'Zainab Abubakar',
    provider: 'HealthPlus Pharmacy, Ikeja City Mall',
    amount: 18_450,
    method: 'Card',
    status: 'pending',
    createdAt: '2026-12-29T08:47:00+01:00',
  },
  {
    id: 'TXN-90416',
    kind: 'lab',
    patient: 'Ifeanyi Nwankwo',
    provider: 'Clina-Lancet Laboratories, Ikoyi',
    amount: 42_000,
    method: 'Bank transfer',
    status: 'settled',
    createdAt: '2026-12-29T08:05:00+01:00',
  },
  {
    id: 'TXN-90415',
    kind: 'pharmacy',
    patient: 'Chinedu Okoro',
    provider: 'Alpha Pharmacy, Wuse Market',
    amount: 386_000,
    method: 'Card',
    status: 'flagged',
    createdAt: '2026-12-28T22:31:00+01:00',
    flagReason:
      'Order value is 14x this patient’s average, from a suspended pharmacy.',
  },
  {
    id: 'TXN-90414',
    kind: 'consultation',
    patient: 'Oluwaseun Adeleke',
    provider: 'Dr. Tunde Bakare',
    amount: 15_000,
    method: 'HMO',
    status: 'settled',
    createdAt: '2026-12-28T17:20:00+01:00',
  },
  {
    id: 'TXN-90413',
    kind: 'lab',
    patient: 'Blessing Okafor',
    provider: 'Synlab Nigeria, Trans-Amadi',
    amount: 68_500,
    method: 'Card',
    status: 'pending',
    createdAt: '2026-12-28T15:02:00+01:00',
  },
  {
    id: 'TXN-90412',
    kind: 'consultation',
    patient: 'Halima Garba',
    provider: 'Dr. Fatima Yusuf',
    amount: 20_000,
    method: 'USSD',
    status: 'refunded',
    createdAt: '2026-12-28T11:44:00+01:00',
  },
  {
    id: 'TXN-90411',
    kind: 'consultation',
    patient: 'Aisha Mohammed',
    provider: 'Nizamiye Hospital, Life Camp',
    amount: 45_000,
    method: 'Card',
    status: 'flagged',
    createdAt: '2026-12-28T09:18:00+01:00',
    flagReason: 'Three card payments from different cards within 10 minutes.',
  },
  {
    id: 'TXN-90410',
    kind: 'pharmacy',
    patient: 'Funmilayo Ogunleye',
    provider: 'MedPlus Pharmacy, Ring Road',
    amount: 9_800,
    method: 'Bank transfer',
    status: 'settled',
    createdAt: '2026-12-27T19:40:00+01:00',
  },
  {
    id: 'TXN-90409',
    kind: 'lab',
    patient: 'Amaka Obiora',
    provider: 'Afriglobal Medicare, Ikeja',
    amount: 120_000,
    method: 'HMO',
    status: 'pending',
    createdAt: '2026-12-27T14:25:00+01:00',
  },
  {
    id: 'TXN-90408',
    kind: 'consultation',
    patient: 'Emeka Chukwu',
    provider: 'Memfys Hospital, Independence Layout',
    amount: 35_000,
    method: 'Card',
    status: 'settled',
    createdAt: '2026-12-27T10:10:00+01:00',
  },
  {
    id: 'TXN-90407',
    kind: 'consultation',
    patient: 'Zainab Abubakar',
    provider: 'Aminu Kano Teaching Hospital',
    amount: 12_500,
    method: 'USSD',
    status: 'settled',
    createdAt: '2026-12-26T16:55:00+01:00',
  },
  {
    id: 'TXN-90406',
    kind: 'pharmacy',
    patient: 'Ifeanyi Nwankwo',
    provider: 'HealthPlus Pharmacy, Ikeja City Mall',
    amount: 27_300,
    method: 'Card',
    status: 'settled',
    createdAt: '2026-12-26T12:30:00+01:00',
  },
  {
    id: 'TXN-90405',
    kind: 'lab',
    patient: 'Chinedu Okoro',
    provider: 'Clina-Lancet Laboratories, Ikoyi',
    amount: 55_000,
    method: 'Card',
    status: 'refunded',
    createdAt: '2026-12-25T09:05:00+01:00',
  },
];

export const auditLog: AuditEntry[] = [
  {
    id: 'AUD-5512',
    actor: 'Adaeze Okafor',
    action: 'approved application',
    target: 'Dr. Ngozi Okonkwo',
    at: '2026-12-29T09:58:00+01:00',
  },
  {
    id: 'AUD-5511',
    actor: 'System',
    action: 'flagged transaction',
    target: 'TXN-90415',
    at: '2026-12-28T22:31:00+01:00',
  },
  {
    id: 'AUD-5510',
    actor: 'Kunle Adeyemi',
    action: 'suspended provider',
    target: 'Alpha Pharmacy, Wuse Market',
    at: '2026-12-28T18:04:00+01:00',
  },
  {
    id: 'AUD-5509',
    actor: 'Ifeoma Uche',
    action: 'requested more information from',
    target: 'MedPlus Pharmacy, Bodija',
    at: '2026-12-28T11:20:00+01:00',
  },
  {
    id: 'AUD-5508',
    actor: 'Adaeze Okafor',
    action: 'rejected application',
    target: 'Grace Family Clinic, Trans-Ekulu',
    at: '2026-12-27T15:42:00+01:00',
  },
  {
    id: 'AUD-5507',
    actor: 'Musa Ibrahim',
    action: 'rotated API key for',
    target: 'payments',
    at: '2026-12-27T09:15:00+01:00',
  },
  {
    id: 'AUD-5506',
    actor: 'Kunle Adeyemi',
    action: 'approved application',
    target: 'Afriglobal Medicare, Garki',
    at: '2026-12-26T14:30:00+01:00',
  },
  {
    id: 'AUD-5505',
    actor: 'Ifeoma Uche',
    action: 'issued refund for',
    target: 'TXN-90405',
    at: '2026-12-25T10:12:00+01:00',
  },
];

export const adminNotifications: AdminNotification[] = [
  {
    id: 'NTF-301',
    title: 'Payments latency is elevated',
    body: 'p95 settlement latency is above 500 ms on eu-west-1.',
    at: '2026-12-29T10:02:00+01:00',
    read: false,
    section: 'system',
  },
  {
    id: 'NTF-300',
    title: '2 transactions flagged',
    body: 'Review TXN-90415 and TXN-90411 before settlement.',
    at: '2026-12-28T22:35:00+01:00',
    read: false,
    section: 'transactions',
  },
  {
    id: 'NTF-299',
    title: 'Verification overdue',
    body: 'Dr. Chiamaka Eze has waited 7 days for review.',
    at: '2026-12-28T09:00:00+01:00',
    read: false,
    section: 'verifications',
  },
  {
    id: 'NTF-298',
    title: 'Provider suspended',
    body: 'Alpha Pharmacy, Wuse Market was suspended by Kunle Adeyemi.',
    at: '2026-12-28T18:04:00+01:00',
    read: true,
    section: 'providers',
  },
];

export type TeamRole = 'Owner' | 'Admin' | 'Reviewer' | 'Finance' | 'Read only';
export const TEAM_ROLES: readonly TeamRole[] = [
  'Owner',
  'Admin',
  'Reviewer',
  'Finance',
  'Read only',
];
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  lastActive: string;
}
export const CURRENT_ADMIN = {
  name: 'Adaeze Okafor',
  email: 'adaeze.okafor@sinachi.health',
  role: 'Owner' as TeamRole,
  phone: '+2348034561290',
};
export const teamMembers: TeamMember[] = [
  {
    id: 'USR-01',
    name: 'Adaeze Okafor',
    email: 'adaeze.okafor@sinachi.health',
    role: 'Owner',
    lastActive: '2026-12-29T10:28:00+01:00',
  },
  {
    id: 'USR-02',
    name: 'Kunle Adeyemi',
    email: 'kunle.adeyemi@sinachi.health',
    role: 'Admin',
    lastActive: '2026-12-29T08:41:00+01:00',
  },
  {
    id: 'USR-03',
    name: 'Ifeoma Uche',
    email: 'ifeoma.uche@sinachi.health',
    role: 'Reviewer',
    lastActive: '2026-12-28T17:12:00+01:00',
  },
  {
    id: 'USR-04',
    name: 'Musa Ibrahim',
    email: 'musa.ibrahim@sinachi.health',
    role: 'Finance',
    lastActive: '2026-12-27T13:05:00+01:00',
  },
  {
    id: 'USR-05',
    name: 'Tolu Ogundipe',
    email: 'tolu.ogundipe@sinachi.health',
    role: 'Read only',
    lastActive: '2026-12-20T09:30:00+01:00',
  },
];

export interface WeeklyPoint {
  /** ISO date of the Monday that starts the week. */
  weekOf: string;
  consultations: number;
}

/** Completed consultations per week, last 12 weeks (most recent last). */
export const weeklyConsultations: WeeklyPoint[] = [
  { weekOf: '2026-10-12T00:00:00+01:00', consultations: 3120 },
  { weekOf: '2026-10-19T00:00:00+01:00', consultations: 3305 },
  { weekOf: '2026-10-26T00:00:00+01:00', consultations: 3240 },
  { weekOf: '2026-11-02T00:00:00+01:00', consultations: 3512 },
  { weekOf: '2026-11-09T00:00:00+01:00', consultations: 3688 },
  { weekOf: '2026-11-16T00:00:00+01:00', consultations: 3604 },
  { weekOf: '2026-11-23T00:00:00+01:00', consultations: 3871 },
  { weekOf: '2026-11-30T00:00:00+01:00', consultations: 4015 },
  { weekOf: '2026-12-07T00:00:00+01:00', consultations: 4190 },
  { weekOf: '2026-12-14T00:00:00+01:00', consultations: 4302 },
  { weekOf: '2026-12-21T00:00:00+01:00', consultations: 3866 },
  { weekOf: '2026-12-28T00:00:00+01:00', consultations: 1742 },
];
