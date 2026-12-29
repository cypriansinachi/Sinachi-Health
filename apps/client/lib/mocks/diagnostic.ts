/**
 * Mock data for the diagnostic workspace (Sinachi Diagnostics, Victoria Island).
 * Patients and clinicians are fictional; reference ranges are typical adult ranges.
 */

export const DIAGNOSTIC_FACILITY = 'Sinachi Diagnostics · Victoria Island';

export const orderStages = ['Ordered', 'Sample collected', 'Processing', 'Review', 'Released'] as const;
export type OrderStage = (typeof orderStages)[number];
export type OrderPriority = 'Routine' | 'Urgent' | 'STAT';

export interface Analyte {
  id: string;
  name: string;
  unit: string;
  low: number;
  high: number;
  value?: number;
}

export interface TestOrder {
  id: string;
  patient: string;
  age: number;
  sex: 'M' | 'F';
  test: string;
  department: 'Chemistry' | 'Haematology' | 'Imaging' | 'Microbiology';
  referrer: string;
  priority: OrderPriority;
  stage: OrderStage;
  orderedAt: string;
  /** Minutes since the order was placed. */
  elapsedMins: number;
  /** Turnaround target in minutes. */
  targetMins: number;
  specimen: string;
  clinicalNote: string;
  analytes?: Analyte[];
  findings?: string;
}

const lipidPanel = (): Analyte[] => [
  { id: 'tc', name: 'Total cholesterol', unit: 'mmol/L', low: 0, high: 5.2 },
  { id: 'ldl', name: 'LDL cholesterol', unit: 'mmol/L', low: 0, high: 3.4 },
  { id: 'hdl', name: 'HDL cholesterol', unit: 'mmol/L', low: 1.0, high: 3.0 },
  { id: 'tg', name: 'Triglycerides', unit: 'mmol/L', low: 0, high: 1.7 },
];

export const testOrders: TestOrder[] = [
  { id: 'LAB-24117', patient: 'Babajide Salami', age: 61, sex: 'M', test: 'Troponin I (high-sensitivity)', department: 'Chemistry', referrer: 'Dr. Aisha Danjuma', priority: 'STAT', stage: 'Review', orderedAt: '11:05', elapsedMins: 48, targetMins: 60, specimen: 'Serum', clinicalNote: 'Chest pain, ECG ST depression', analytes: [{ id: 'trop', name: 'Troponin I', unit: 'ng/L', low: 0, high: 34, value: 182 }] },
  { id: 'LAB-24116', patient: 'Kemi Oladipo', age: 52, sex: 'F', test: 'Lipid panel', department: 'Chemistry', referrer: 'Dr. Tunde Bakare', priority: 'Routine', stage: 'Review', orderedAt: '08:40', elapsedMins: 205, targetMins: 240, specimen: 'Serum (fasting)', clinicalNote: 'Hypertension follow-up', analytes: lipidPanel() },
  { id: 'LAB-24115', patient: 'Oluwaseun Ajayi', age: 45, sex: 'M', test: 'HbA1c', department: 'Chemistry', referrer: 'Dr. Tunde Bakare', priority: 'Routine', stage: 'Review', orderedAt: '09:10', elapsedMins: 175, targetMins: 240, specimen: 'Whole blood (EDTA)', clinicalNote: 'Type 2 diabetes, foot ulcer', analytes: [{ id: 'a1c', name: 'HbA1c', unit: '%', low: 4.0, high: 5.6 }, { id: 'fbg', name: 'Fasting glucose', unit: 'mmol/L', low: 3.9, high: 5.5 }] },
  { id: 'LAB-24114', patient: 'Chinedu Okeke', age: 34, sex: 'M', test: 'Chest X-ray (PA)', department: 'Imaging', referrer: 'Dr. Emeka Nwosu', priority: 'Urgent', stage: 'Review', orderedAt: '10:20', elapsedMins: 95, targetMins: 120, specimen: 'Radiograph', clinicalNote: 'RTA, chest wall tenderness' },
  { id: 'LAB-24113', patient: 'Funmilayo Adeyemi', age: 47, sex: 'F', test: 'Malaria parasite (thick & thin film)', department: 'Haematology', referrer: 'Dr. Ifeoma Uche', priority: 'Urgent', stage: 'Processing', orderedAt: '10:45', elapsedMins: 70, targetMins: 90, specimen: 'Whole blood (EDTA)', clinicalNote: 'Fever 39.4°C for 3 days' },
  { id: 'LAB-24112', patient: 'Obinna Chukwu', age: 9, sex: 'M', test: 'Electrolytes, urea & creatinine', department: 'Chemistry', referrer: 'Dr. Efosa Igbinedion', priority: 'Urgent', stage: 'Processing', orderedAt: '10:58', elapsedMins: 57, targetMins: 90, specimen: 'Serum', clinicalNote: 'Vomiting, moderate dehydration', analytes: [{ id: 'na', name: 'Sodium', unit: 'mmol/L', low: 135, high: 145 }, { id: 'k', name: 'Potassium', unit: 'mmol/L', low: 3.5, high: 5.1 }, { id: 'cr', name: 'Creatinine', unit: 'µmol/L', low: 27, high: 62 }] },
  { id: 'LAB-24111', patient: 'Adaeze Okafor', age: 38, sex: 'F', test: 'Full blood count', department: 'Haematology', referrer: 'Dr. Tunde Bakare', priority: 'Routine', stage: 'Sample collected', orderedAt: '11:15', elapsedMins: 40, targetMins: 180, specimen: 'Whole blood (EDTA)', clinicalNote: 'Post-malaria review', analytes: [{ id: 'hb', name: 'Haemoglobin', unit: 'g/dL', low: 12, high: 15.5 }, { id: 'wbc', name: 'White cell count', unit: '×10⁹/L', low: 4, high: 11 }, { id: 'plt', name: 'Platelets', unit: '×10⁹/L', low: 150, high: 400 }] },
  { id: 'LAB-24110', patient: 'Ngozi Obi', age: 29, sex: 'F', test: 'Obstetric ultrasound', department: 'Imaging', referrer: 'Dr. Halima Sani', priority: 'Routine', stage: 'Ordered', orderedAt: '11:30', elapsedMins: 25, targetMins: 240, specimen: 'Ultrasound', clinicalNote: '32 weeks, growth scan' },
  { id: 'LAB-24109', patient: 'Yusuf Abdullahi', age: 40, sex: 'M', test: 'MRI brain (with contrast)', department: 'Imaging', referrer: 'Dr. Ifeoma Uche', priority: 'Urgent', stage: 'Ordered', orderedAt: '11:40', elapsedMins: 15, targetMins: 360, specimen: 'MRI', clinicalNote: 'New-onset seizures' },
  { id: 'LAB-24108', patient: 'Temitope Ogunleye', age: 31, sex: 'F', test: 'Urine culture & sensitivity', department: 'Microbiology', referrer: 'Dr. Tunde Bakare', priority: 'Routine', stage: 'Processing', orderedAt: 'Yesterday', elapsedMins: 1_310, targetMins: 2_880, specimen: 'Mid-stream urine', clinicalNote: 'Recurrent UTI symptoms' },
  { id: 'LAB-24107', patient: 'Zainab Lawal', age: 28, sex: 'F', test: 'Arterial blood gas', department: 'Chemistry', referrer: 'Dr. Ifeoma Uche', priority: 'STAT', stage: 'Released', orderedAt: '10:05', elapsedMins: 22, targetMins: 30, specimen: 'Arterial blood', clinicalNote: 'Severe asthma', analytes: [{ id: 'ph', name: 'pH', unit: '', low: 7.35, high: 7.45, value: 7.31 }, { id: 'pco2', name: 'pCO₂', unit: 'kPa', low: 4.7, high: 6.0, value: 6.4 }] },
  { id: 'LAB-24106', patient: 'Ibrahim Musa', age: 56, sex: 'M', test: 'Lipid panel', department: 'Chemistry', referrer: 'Dr. Emeka Nwosu', priority: 'Routine', stage: 'Released', orderedAt: '07:50', elapsedMins: 190, targetMins: 240, specimen: 'Serum (fasting)', clinicalNote: 'Pre-op work-up', analytes: [{ id: 'tc', name: 'Total cholesterol', unit: 'mmol/L', low: 0, high: 5.2, value: 4.6 }, { id: 'ldl', name: 'LDL cholesterol', unit: 'mmol/L', low: 0, high: 3.4, value: 2.9 }, { id: 'hdl', name: 'HDL cholesterol', unit: 'mmol/L', low: 1.0, high: 3.0, value: 1.3 }, { id: 'tg', name: 'Triglycerides', unit: 'mmol/L', low: 0, high: 1.7, value: 1.5 }] },
  { id: 'LAB-24105', patient: 'Segun Afolabi', age: 23, sex: 'M', test: 'Forearm X-ray (2 views)', department: 'Imaging', referrer: 'Dr. Ifeoma Uche', priority: 'Urgent', stage: 'Released', orderedAt: '09:00', elapsedMins: 64, targetMins: 120, specimen: 'Radiograph', clinicalNote: 'Laceration, exclude foreign body', findings: 'No fracture or radio-opaque foreign body. Soft-tissue swelling only.' },
];

export interface CriticalResult {
  id: string;
  orderId: string;
  patient: string;
  test: string;
  value: string;
  threshold: string;
  referrer: string;
  phone: string;
  minutesAgo: number;
}

export const criticalResults: CriticalResult[] = [
  { id: 'CR-1', orderId: 'LAB-24117', patient: 'Babajide Salami', test: 'Troponin I', value: '182 ng/L', threshold: '> 34', referrer: 'Dr. Aisha Danjuma', phone: '+234 802 555 0188', minutesAgo: 6 },
  { id: 'CR-2', orderId: 'LAB-24098', patient: 'Halima Bello', test: 'Potassium', value: '6.4 mmol/L', threshold: '> 6.0', referrer: 'Dr. Halima Sani', phone: '+234 803 555 0120', minutesAgo: 18 },
  { id: 'CR-3', orderId: 'LAB-24094', patient: 'Emeka Uzor', test: 'Haemoglobin', value: '5.8 g/dL', threshold: '< 7.0', referrer: 'Dr. Tunde Bakare', phone: '+234 805 555 0140', minutesAgo: 34 },
  { id: 'CR-4', orderId: 'LAB-24107', patient: 'Zainab Lawal', test: 'Arterial pH', value: '7.31', threshold: '< 7.32', referrer: 'Dr. Ifeoma Uche', phone: '+234 802 555 0101', minutesAgo: 52 },
];

export type EquipmentStatus = 'Operational' | 'Calibration due' | 'Maintenance' | 'Down';

export interface Equipment {
  id: string;
  name: string;
  model: string;
  type: string;
  location: string;
  status: EquipmentStatus;
  /** Days since last QC run. */
  lastQcDaysAgo: number;
  utilisation: number;
  /** Days until next scheduled service (negative = overdue). */
  nextServiceInDays: number;
  note?: string;
}

export const equipment: Equipment[] = [
  { id: 'EQ-01', name: 'Chemistry analyzer A', model: 'Cobalt C-500', type: 'Analyzer', location: 'Core lab', status: 'Operational', lastQcDaysAgo: 0, utilisation: 82, nextServiceInDays: 41 },
  { id: 'EQ-02', name: 'Chemistry analyzer B', model: 'Cobalt C-300', type: 'Analyzer', location: 'Core lab', status: 'Calibration due', lastQcDaysAgo: 3, utilisation: 64, nextServiceInDays: 12, note: 'Creatinine calibration expires today' },
  { id: 'EQ-03', name: 'Haematology analyzer', model: 'Hemex 5-part', type: 'Analyzer', location: 'Haematology', status: 'Operational', lastQcDaysAgo: 0, utilisation: 77, nextServiceInDays: 26 },
  { id: 'EQ-04', name: 'Blood gas analyzer', model: 'GasPro 9', type: 'Analyzer', location: 'ER satellite', status: 'Operational', lastQcDaysAgo: 0, utilisation: 46, nextServiceInDays: 63 },
  { id: 'EQ-05', name: 'MRI scanner 1.5T', model: 'Magnus 1.5T', type: 'MRI', location: 'Imaging, Level B1', status: 'Operational', lastQcDaysAgo: 1, utilisation: 91, nextServiceInDays: 18 },
  { id: 'EQ-06', name: 'CT scanner 64-slice', model: 'Helix 64', type: 'CT', location: 'Imaging, Level B1', status: 'Maintenance', lastQcDaysAgo: 2, utilisation: 0, nextServiceInDays: 0, note: 'Tube replacement — back online 14:00' },
  { id: 'EQ-07', name: 'Digital X-ray room 1', model: 'Radix DR', type: 'X-ray', location: 'Imaging, Ground', status: 'Operational', lastQcDaysAgo: 0, utilisation: 73, nextServiceInDays: 55 },
  { id: 'EQ-08', name: 'Portable X-ray', model: 'Radix Mobile', type: 'X-ray', location: 'Wards', status: 'Calibration due', lastQcDaysAgo: 8, utilisation: 38, nextServiceInDays: 5 },
  { id: 'EQ-09', name: 'Ultrasound unit', model: 'Sonix 7', type: 'Ultrasound', location: 'Imaging, Ground', status: 'Operational', lastQcDaysAgo: 1, utilisation: 68, nextServiceInDays: 90 },
  { id: 'EQ-10', name: 'Centrifuge 2', model: 'Spinlab 24', type: 'Centrifuge', location: 'Sample reception', status: 'Down', lastQcDaysAgo: 5, utilisation: 0, nextServiceInDays: -2, note: 'Rotor imbalance — engineer requested' },
  { id: 'EQ-11', name: 'Centrifuge 1', model: 'Spinlab 24', type: 'Centrifuge', location: 'Sample reception', status: 'Operational', lastQcDaysAgo: 0, utilisation: 88, nextServiceInDays: 30 },
];

export type QcOutcome = 'Pass' | 'Warning' | 'Fail';

export interface QcRun {
  id: string;
  equipment: string;
  control: string;
  time: string;
  outcome: QcOutcome;
  by: string;
  note?: string;
}

export const qcLog: QcRun[] = [
  { id: 'QC-881', equipment: 'Chemistry analyzer A', control: 'Level 1 & 2 controls', time: 'Today 07:05', outcome: 'Pass', by: 'Chioma Ibe' },
  { id: 'QC-880', equipment: 'Haematology analyzer', control: 'Tri-level controls', time: 'Today 07:12', outcome: 'Pass', by: 'Chioma Ibe' },
  { id: 'QC-879', equipment: 'Blood gas analyzer', control: 'Level 2 control', time: 'Today 07:30', outcome: 'Warning', by: 'Rukayat Ogunbiyi', note: '1-2s rule on pCO₂ — rerun passed' },
  { id: 'QC-878', equipment: 'Chemistry analyzer B', control: 'Creatinine calibrator', time: 'Yesterday 18:40', outcome: 'Fail', by: 'Rukayat Ogunbiyi', note: '2-2s violation — recalibration required' },
  { id: 'QC-877', equipment: 'MRI scanner 1.5T', control: 'Phantom image QA', time: 'Yesterday 07:00', outcome: 'Pass', by: 'Ahmed Yakubu' },
  { id: 'QC-876', equipment: 'Digital X-ray room 1', control: 'Dose & image QA', time: 'Yesterday 07:20', outcome: 'Pass', by: 'Ahmed Yakubu' },
  { id: 'QC-875', equipment: 'Centrifuge 2', control: 'Speed verification', time: '24 Dec 08:10', outcome: 'Fail', by: 'Chioma Ibe', note: 'RPM drift > 5%' },
];

export const diagnosticSnapshot = {
  ordersToday: 126,
  ordersDelta: '+9%',
  avgTatMins: 158,
  avgTatDelta: '-6%',
};
