/**
 * Mock data for the hospital workspace (Sinachi Medical Center, Lekki).
 * Names are fictional; amounts are in Naira.
 */

export const HOSPITAL_FACILITY = 'Sinachi Medical Center · Lekki';

// ─── Overview ────────────────────────────────────────────────────────────────

export const hospitalSnapshot = {
  bedsAvailable: 38,
  bedsTotal: 186,
  bedsDelta: '-6',
  inpatients: 148,
  inpatientsDelta: '+4%',
  erQueue: 9,
  erQueueDelta: '+3',
  dischargesToday: 14,
  dischargesDelta: '+2',
  avgErWaitMins: 27,
  avgErWaitDelta: '-8%',
};

export interface Ward {
  id: string;
  name: string;
  floor: string;
  occupied: number;
  total: number;
  chargeNurse: string;
}

export const wards: Ward[] = [
  { id: 'icu', name: 'Intensive Care (ICU)', floor: 'Level 3', occupied: 11, total: 12, chargeNurse: 'Nkechi Agu' },
  { id: 'gen-m', name: 'General Medicine', floor: 'Level 2', occupied: 34, total: 40, chargeNurse: 'Blessing Etim' },
  { id: 'surg', name: 'Surgical', floor: 'Level 2', occupied: 22, total: 32, chargeNurse: 'Yetunde Olatunji' },
  { id: 'mat', name: 'Maternity', floor: 'Level 1', occupied: 19, total: 24, chargeNurse: 'Halima Bello' },
  { id: 'paed', name: 'Paediatrics', floor: 'Level 1', occupied: 13, total: 22, chargeNurse: 'Efe Omoregie' },
  { id: 'card', name: 'Cardiology', floor: 'Level 3', occupied: 11, total: 16, chargeNurse: 'Amaka Nnaji' },
];

export type TriageLevel = 1 | 2 | 3 | 4 | 5;

export interface ErPatient {
  id: string;
  patient: string;
  age: number;
  sex: 'M' | 'F';
  triage: TriageLevel;
  complaint: string;
  waitMins: number;
  arrival: 'Walk-in' | 'Ambulance' | 'Referral';
  assignedTo?: string;
}

export const erQueue: ErPatient[] = [
  { id: 'ER-3381', patient: 'Babajide Salami', age: 61, sex: 'M', triage: 1, complaint: 'Chest pain, diaphoresis', waitMins: 2, arrival: 'Ambulance' },
  { id: 'ER-3379', patient: 'Zainab Lawal', age: 28, sex: 'F', triage: 2, complaint: 'Severe asthma exacerbation', waitMins: 6, arrival: 'Walk-in', assignedTo: 'Dr. Ifeoma Uche' },
  { id: 'ER-3384', patient: 'Chinedu Okeke', age: 34, sex: 'M', triage: 2, complaint: 'RTA — suspected femur fracture', waitMins: 9, arrival: 'Ambulance' },
  { id: 'ER-3376', patient: 'Funmilayo Adeyemi', age: 47, sex: 'F', triage: 3, complaint: 'High fever, suspected malaria', waitMins: 24, arrival: 'Walk-in' },
  { id: 'ER-3380', patient: 'Obinna Chukwu', age: 9, sex: 'M', triage: 3, complaint: 'Vomiting & dehydration', waitMins: 31, arrival: 'Referral' },
  { id: 'ER-3377', patient: 'Kemi Oladipo', age: 52, sex: 'F', triage: 3, complaint: 'Hypertensive urgency (BP 190/110)', waitMins: 38, arrival: 'Walk-in' },
  { id: 'ER-3382', patient: 'Segun Afolabi', age: 23, sex: 'M', triage: 4, complaint: 'Laceration, left forearm', waitMins: 44, arrival: 'Walk-in' },
  { id: 'ER-3383', patient: 'Temitope Ogunleye', age: 31, sex: 'F', triage: 4, complaint: 'Sprained ankle', waitMins: 52, arrival: 'Walk-in' },
  { id: 'ER-3375', patient: 'Yusuf Abdullahi', age: 40, sex: 'M', triage: 5, complaint: 'Prescription refill, mild cough', waitMins: 66, arrival: 'Walk-in' },
];

export const erDoctorsOnDuty = ['Dr. Ifeoma Uche', 'Dr. Tunde Bakare', 'Dr. Aisha Danjuma', 'Dr. Emeka Nwosu'];

export interface PatientMovement {
  id: string;
  patient: string;
  type: 'Admission' | 'Discharge';
  ward: string;
  time: string;
  clinician: string;
  note: string;
}

export const patientMovements: PatientMovement[] = [
  { id: 'MV-1', patient: 'Babajide Salami', type: 'Admission', ward: 'Cardiology', time: '07:40', clinician: 'Dr. Aisha Danjuma', note: 'Acute coronary syndrome — rule out' },
  { id: 'MV-2', patient: 'Ngozi Obi', type: 'Admission', ward: 'Maternity', time: '08:15', clinician: 'Dr. Halima Sani', note: 'Active labour, G2P1' },
  { id: 'MV-3', patient: 'Ibrahim Musa', type: 'Discharge', ward: 'Surgical', time: '09:05', clinician: 'Dr. Emeka Nwosu', note: 'Post-appendectomy, day 3' },
  { id: 'MV-4', patient: 'Adaeze Okafor', type: 'Discharge', ward: 'General Medicine', time: '09:30', clinician: 'Dr. Tunde Bakare', note: 'Treated severe malaria' },
  { id: 'MV-5', patient: 'Oluwaseun Ajayi', type: 'Admission', ward: 'General Medicine', time: '10:10', clinician: 'Dr. Tunde Bakare', note: 'Diabetic foot infection' },
  { id: 'MV-6', patient: 'Chiamaka Eze', type: 'Discharge', ward: 'Maternity', time: '10:45', clinician: 'Dr. Halima Sani', note: 'Mother & baby well' },
  { id: 'MV-7', patient: 'Kunle Adebayo', type: 'Admission', ward: 'ICU', time: '11:20', clinician: 'Dr. Ifeoma Uche', note: 'Post-op ventilation' },
  { id: 'MV-8', patient: 'Amina Garba', type: 'Discharge', ward: 'Paediatrics', time: '12:00', clinician: 'Dr. Efosa Igbinedion', note: 'Resolved bronchiolitis' },
];

export interface DepartmentPerformance {
  department: string;
  patients: number;
  avgLosDays: number;
  satisfaction: number;
  trend: string;
}

export const departmentPerformance: DepartmentPerformance[] = [
  { department: 'Emergency', patients: 412, avgLosDays: 0.4, satisfaction: 81, trend: '+3%' },
  { department: 'General Medicine', patients: 286, avgLosDays: 4.8, satisfaction: 88, trend: '+1%' },
  { department: 'Surgery', patients: 174, avgLosDays: 5.6, satisfaction: 91, trend: '+4%' },
  { department: 'Maternity', patients: 139, avgLosDays: 2.7, satisfaction: 94, trend: '+2%' },
  { department: 'Paediatrics', patients: 121, avgLosDays: 3.1, satisfaction: 92, trend: '-1%' },
  { department: 'Cardiology', patients: 88, avgLosDays: 6.2, satisfaction: 86, trend: '-2%' },
];

// ─── Staff ───────────────────────────────────────────────────────────────────

export type StaffRole = 'Doctor' | 'Nurse' | 'Lab' | 'Admin';
export type Shift = 'Day' | 'Night' | 'On-call';

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  title: string;
  department: string;
  shift: Shift;
  onDuty: boolean;
  ext: string;
}

export const staffRoster: StaffMember[] = [
  { id: 'ST-001', name: 'Dr. Ifeoma Uche', role: 'Doctor', title: 'Emergency physician', department: 'Emergency', shift: 'Day', onDuty: true, ext: '2101' },
  { id: 'ST-002', name: 'Dr. Tunde Bakare', role: 'Doctor', title: 'Consultant, internal medicine', department: 'General Medicine', shift: 'Day', onDuty: true, ext: '2140' },
  { id: 'ST-003', name: 'Dr. Aisha Danjuma', role: 'Doctor', title: 'Cardiologist', department: 'Cardiology', shift: 'On-call', onDuty: true, ext: '2188' },
  { id: 'ST-004', name: 'Dr. Emeka Nwosu', role: 'Doctor', title: 'General surgeon', department: 'Surgery', shift: 'Day', onDuty: true, ext: '2163' },
  { id: 'ST-005', name: 'Dr. Halima Sani', role: 'Doctor', title: 'Obstetrician', department: 'Maternity', shift: 'Night', onDuty: false, ext: '2120' },
  { id: 'ST-006', name: 'Dr. Efosa Igbinedion', role: 'Doctor', title: 'Paediatrician', department: 'Paediatrics', shift: 'On-call', onDuty: false, ext: '2131' },
  { id: 'ST-007', name: 'Nkechi Agu', role: 'Nurse', title: 'Charge nurse', department: 'ICU', shift: 'Day', onDuty: true, ext: '3301' },
  { id: 'ST-008', name: 'Blessing Etim', role: 'Nurse', title: 'Charge nurse', department: 'General Medicine', shift: 'Day', onDuty: true, ext: '3214' },
  { id: 'ST-009', name: 'Yetunde Olatunji', role: 'Nurse', title: 'Theatre nurse', department: 'Surgery', shift: 'Day', onDuty: true, ext: '3240' },
  { id: 'ST-010', name: 'Halima Bello', role: 'Nurse', title: 'Midwife', department: 'Maternity', shift: 'Night', onDuty: false, ext: '3122' },
  { id: 'ST-011', name: 'Efe Omoregie', role: 'Nurse', title: 'Paediatric nurse', department: 'Paediatrics', shift: 'Day', onDuty: true, ext: '3133' },
  { id: 'ST-012', name: 'Amaka Nnaji', role: 'Nurse', title: 'Cardiac nurse', department: 'Cardiology', shift: 'Night', onDuty: false, ext: '3188' },
  { id: 'ST-013', name: 'Musa Abubakar', role: 'Nurse', title: 'Triage nurse', department: 'Emergency', shift: 'Night', onDuty: false, ext: '3101' },
  { id: 'ST-014', name: 'Chioma Ibe', role: 'Lab', title: 'Medical lab scientist', department: 'Laboratory', shift: 'Day', onDuty: true, ext: '4410' },
  { id: 'ST-015', name: 'Ahmed Yakubu', role: 'Lab', title: 'Radiographer', department: 'Radiology', shift: 'On-call', onDuty: false, ext: '4420' },
  { id: 'ST-016', name: 'Rukayat Ogunbiyi', role: 'Lab', title: 'Phlebotomist', department: 'Laboratory', shift: 'Night', onDuty: false, ext: '4412' },
  { id: 'ST-017', name: 'Victor Eze', role: 'Admin', title: 'Admissions officer', department: 'Front desk', shift: 'Day', onDuty: true, ext: '1100' },
  { id: 'ST-018', name: 'Folake Adewale', role: 'Admin', title: 'Billing officer', department: 'Finance', shift: 'Day', onDuty: true, ext: '1150' },
  { id: 'ST-019', name: 'Gbenga Ola', role: 'Admin', title: 'HMO liaison', department: 'Finance', shift: 'Day', onDuty: false, ext: '1152' },
];

export interface ShiftCoverage {
  department: string;
  day: { scheduled: number; required: number };
  night: { scheduled: number; required: number };
  onCall: number;
}

export const shiftCoverage: ShiftCoverage[] = [
  { department: 'Emergency', day: { scheduled: 8, required: 8 }, night: { scheduled: 5, required: 6 }, onCall: 2 },
  { department: 'ICU', day: { scheduled: 6, required: 6 }, night: { scheduled: 4, required: 5 }, onCall: 1 },
  { department: 'General Medicine', day: { scheduled: 9, required: 10 }, night: { scheduled: 5, required: 5 }, onCall: 1 },
  { department: 'Surgery', day: { scheduled: 7, required: 7 }, night: { scheduled: 3, required: 3 }, onCall: 2 },
  { department: 'Maternity', day: { scheduled: 5, required: 6 }, night: { scheduled: 3, required: 5 }, onCall: 1 },
  { department: 'Paediatrics', day: { scheduled: 5, required: 5 }, night: { scheduled: 3, required: 3 }, onCall: 1 },
];

// ─── Billing ─────────────────────────────────────────────────────────────────

export const billingSnapshot = {
  revenueMtd: 184_650_000,
  revenueDelta: '+12%',
  collectedMtd: 132_400_000,
  collectedDelta: '+8%',
  outstanding: 52_250_000,
  outstandingDelta: '+5%',
  claimApprovalRate: 87,
  claimApprovalDelta: '+3%',
};

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue' | 'Claim submitted';

export interface Invoice {
  id: string;
  patient: string;
  payer: string;
  service: string;
  amount: number;
  issued: string;
  due: string;
  status: InvoiceStatus;
}

export const invoices: Invoice[] = [
  { id: 'INV-20871', patient: 'Babajide Salami', payer: 'Lagoon HMO', service: 'Cardiac admission (3 days)', amount: 1_850_000, issued: '22 Dec', due: '21 Jan', status: 'Claim submitted' },
  { id: 'INV-20866', patient: 'Ibrahim Musa', payer: 'Self-pay', service: 'Appendectomy package', amount: 960_000, issued: '20 Dec', due: '27 Dec', status: 'Overdue' },
  { id: 'INV-20864', patient: 'Adaeze Okafor', payer: 'NHIA', service: 'Inpatient — severe malaria', amount: 412_500, issued: '19 Dec', due: '18 Jan', status: 'Claim submitted' },
  { id: 'INV-20859', patient: 'Chiamaka Eze', payer: 'Crestview Health', service: 'Normal delivery package', amount: 680_000, issued: '18 Dec', due: '17 Jan', status: 'Paid' },
  { id: 'INV-20855', patient: 'Kemi Oladipo', payer: 'Self-pay', service: 'ER visit + labs', amount: 86_400, issued: '18 Dec', due: '25 Dec', status: 'Overdue' },
  { id: 'INV-20851', patient: 'Oluwaseun Ajayi', payer: 'Unity Care HMO', service: 'Wound care & antibiotics', amount: 238_000, issued: '17 Dec', due: '16 Jan', status: 'Pending' },
  { id: 'INV-20848', patient: 'Kunle Adebayo', payer: 'Corporate · Eko Logistics', service: 'ICU stay (2 days)', amount: 2_340_000, issued: '16 Dec', due: '15 Jan', status: 'Pending' },
  { id: 'INV-20842', patient: 'Amina Garba', payer: 'Lagoon HMO', service: 'Paediatric admission', amount: 354_000, issued: '15 Dec', due: '14 Jan', status: 'Paid' },
  { id: 'INV-20839', patient: 'Segun Afolabi', payer: 'Self-pay', service: 'Laceration repair', amount: 42_000, issued: '14 Dec', due: '21 Dec', status: 'Paid' },
  { id: 'INV-20833', patient: 'Ngozi Obi', payer: 'Crestview Health', service: 'Antenatal care bundle', amount: 175_000, issued: '12 Dec', due: '11 Jan', status: 'Claim submitted' },
  { id: 'INV-20826', patient: 'Yusuf Abdullahi', payer: 'Unity Care HMO', service: 'Outpatient consult + X-ray', amount: 64_500, issued: '10 Dec', due: '24 Dec', status: 'Overdue' },
  { id: 'INV-20819', patient: 'Temitope Ogunleye', payer: 'NHIA', service: 'Physiotherapy (4 sessions)', amount: 96_000, issued: '08 Dec', due: '07 Jan', status: 'Pending' },
];

export interface ClaimStage {
  stage: 'Submitted' | 'Under review' | 'Approved' | 'Paid';
  count: number;
  value: number;
}

export const claimsPipeline: ClaimStage[] = [
  { stage: 'Submitted', count: 42, value: 18_400_000 },
  { stage: 'Under review', count: 27, value: 11_950_000 },
  { stage: 'Approved', count: 18, value: 8_120_000 },
  { stage: 'Paid', count: 64, value: 29_700_000 },
];

export interface OutstandingBalance {
  id: string;
  account: string;
  kind: 'HMO' | 'Corporate' | 'Patient';
  amount: number;
  daysOutstanding: number;
}

export const outstandingBalances: OutstandingBalance[] = [
  { id: 'OB-1', account: 'Lagoon HMO', kind: 'HMO', amount: 14_800_000, daysOutstanding: 74 },
  { id: 'OB-2', account: 'NHIA', kind: 'HMO', amount: 11_250_000, daysOutstanding: 58 },
  { id: 'OB-3', account: 'Corporate · Eko Logistics', kind: 'Corporate', amount: 6_420_000, daysOutstanding: 41 },
  { id: 'OB-4', account: 'Unity Care HMO', kind: 'HMO', amount: 5_930_000, daysOutstanding: 33 },
  { id: 'OB-5', account: 'Ibrahim Musa', kind: 'Patient', amount: 960_000, daysOutstanding: 9 },
  { id: 'OB-6', account: 'Kemi Oladipo', kind: 'Patient', amount: 86_400, daysOutstanding: 11 },
];
