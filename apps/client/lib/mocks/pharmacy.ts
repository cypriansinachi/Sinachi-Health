/**
 * Mock data for the pharmacy workspace (Sinachi Pharmacy, Lekki Phase 1).
 * Names and suppliers are fictional.
 */

export const PHARMACY_FACILITY = 'Sinachi Pharmacy · Lekki Phase 1';

// ─── Prescription queue ──────────────────────────────────────────────────────

export const rxStatuses = ['New', 'Verifying', 'Filling', 'Ready', 'Picked up', 'Delivered'] as const;
export type RxStatus = (typeof rxStatuses)[number];
export type RxPriority = 'Routine' | 'Urgent' | 'STAT';

export interface Prescription {
  id: string;
  patient: string;
  prescriber: string;
  drug: string;
  dose: string;
  quantity: string;
  priority: RxPriority;
  status: RxStatus;
  fulfilment: 'Pickup' | 'Delivery';
  receivedAt: string;
  interaction?: { severity: 'Major' | 'Moderate'; reason: string };
}

export const prescriptions: Prescription[] = [
  { id: 'RX-10482', patient: 'Babajide Salami', prescriber: 'Dr. Aisha Danjuma', drug: 'Clopidogrel 75 mg', dose: '1 tab daily', quantity: '30 tabs', priority: 'STAT', status: 'New', fulfilment: 'Pickup', receivedAt: '11:42', interaction: { severity: 'Major', reason: 'Omeprazole on file reduces clopidogrel activation — consider pantoprazole.' } },
  { id: 'RX-10481', patient: 'Zainab Lawal', prescriber: 'Dr. Ifeoma Uche', drug: 'Salbutamol inhaler 100 mcg', dose: '2 puffs PRN', quantity: '1 inhaler', priority: 'Urgent', status: 'Verifying', fulfilment: 'Pickup', receivedAt: '11:30' },
  { id: 'RX-10480', patient: 'Funmilayo Adeyemi', prescriber: 'Dr. Tunde Bakare', drug: 'Artemether/Lumefantrine 80/480 mg', dose: '1 tab BD × 3 days', quantity: '6 tabs', priority: 'Urgent', status: 'New', fulfilment: 'Delivery', receivedAt: '11:18' },
  { id: 'RX-10479', patient: 'Kemi Oladipo', prescriber: 'Dr. Tunde Bakare', drug: 'Amlodipine 10 mg', dose: '1 tab daily', quantity: '30 tabs', priority: 'Routine', status: 'Filling', fulfilment: 'Delivery', receivedAt: '10:55' },
  { id: 'RX-10478', patient: 'Oluwaseun Ajayi', prescriber: 'Dr. Tunde Bakare', drug: 'Ciprofloxacin 500 mg', dose: '1 tab BD × 7 days', quantity: '14 tabs', priority: 'Urgent', status: 'Verifying', fulfilment: 'Pickup', receivedAt: '10:41', interaction: { severity: 'Moderate', reason: 'Takes metformin — monitor glucose; separate from antacids by 2 h.' } },
  { id: 'RX-10477', patient: 'Ngozi Obi', prescriber: 'Dr. Halima Sani', drug: 'Ferrous sulphate 200 mg + Folic acid 5 mg', dose: '1 tab daily', quantity: '30 tabs', priority: 'Routine', status: 'Ready', fulfilment: 'Pickup', receivedAt: '10:20' },
  { id: 'RX-10476', patient: 'Ibrahim Musa', prescriber: 'Dr. Emeka Nwosu', drug: 'Paracetamol 1 g', dose: '1 g QDS PRN', quantity: '20 tabs', priority: 'Routine', status: 'Ready', fulfilment: 'Delivery', receivedAt: '09:58' },
  { id: 'RX-10475', patient: 'Efe Omoregie', prescriber: 'Dr. Efosa Igbinedion', drug: 'Amoxicillin suspension 250 mg/5 mL', dose: '5 mL TDS × 5 days', quantity: '100 mL', priority: 'Routine', status: 'Filling', fulfilment: 'Pickup', receivedAt: '09:44' },
  { id: 'RX-10474', patient: 'Adaeze Okafor', prescriber: 'Dr. Tunde Bakare', drug: 'Warfarin 5 mg', dose: '1 tab nightly', quantity: '28 tabs', priority: 'Urgent', status: 'New', fulfilment: 'Pickup', receivedAt: '09:30', interaction: { severity: 'Major', reason: 'Recent ciprofloxacin course raises INR — confirm latest INR before release.' } },
  { id: 'RX-10473', patient: 'Chinedu Okeke', prescriber: 'Dr. Emeka Nwosu', drug: 'Diclofenac 50 mg', dose: '1 tab TDS after food', quantity: '15 tabs', priority: 'Routine', status: 'Picked up', fulfilment: 'Pickup', receivedAt: '08:52' },
  { id: 'RX-10472', patient: 'Halima Bello', prescriber: 'Dr. Halima Sani', drug: 'Metformin 500 mg', dose: '1 tab BD', quantity: '60 tabs', priority: 'Routine', status: 'Delivered', fulfilment: 'Delivery', receivedAt: '08:30' },
  { id: 'RX-10471', patient: 'Segun Afolabi', prescriber: 'Dr. Ifeoma Uche', drug: 'Tetanus toxoid 0.5 mL', dose: 'Single IM dose', quantity: '1 vial', priority: 'STAT', status: 'Picked up', fulfilment: 'Pickup', receivedAt: '08:12' },
  { id: 'RX-10470', patient: 'Temitope Ogunleye', prescriber: 'Dr. Tunde Bakare', drug: 'Lisinopril 10 mg', dose: '1 tab daily', quantity: '30 tabs', priority: 'Routine', status: 'Filling', fulfilment: 'Delivery', receivedAt: '08:05', interaction: { severity: 'Moderate', reason: 'Potassium supplement on file — risk of hyperkalaemia.' } },
];

// ─── Inventory ───────────────────────────────────────────────────────────────

export const inventoryCategories = ['Antibiotics', 'Antimalarials', 'Cardiovascular', 'Diabetes', 'Analgesics', 'Respiratory', 'Supplements'] as const;
export type InventoryCategory = (typeof inventoryCategories)[number];

export interface InventoryItem {
  id: string;
  drug: string;
  form: string;
  category: InventoryCategory;
  stock: number;
  reorderLevel: number;
  unit: string;
  /** Days from today until the earliest batch expires. */
  expiresInDays: number;
  supplier: string;
  batch: string;
}

export const inventory: InventoryItem[] = [
  { id: 'SKU-0101', drug: 'Artemether/Lumefantrine', form: '80/480 mg tablets', category: 'Antimalarials', stock: 46, reorderLevel: 120, unit: 'packs', expiresInDays: 210, supplier: 'Savanna Pharma', batch: 'AL-2291' },
  { id: 'SKU-0102', drug: 'Artesunate injection', form: '60 mg vial', category: 'Antimalarials', stock: 34, reorderLevel: 30, unit: 'vials', expiresInDays: 38, supplier: 'Atlantic Drugs Ltd', batch: 'AS-1180' },
  { id: 'SKU-0201', drug: 'Amoxicillin', form: '500 mg capsules', category: 'Antibiotics', stock: 840, reorderLevel: 400, unit: 'caps', expiresInDays: 320, supplier: 'Medivance Nigeria', batch: 'AMX-7741' },
  { id: 'SKU-0202', drug: 'Ciprofloxacin', form: '500 mg tablets', category: 'Antibiotics', stock: 180, reorderLevel: 200, unit: 'tabs', expiresInDays: 145, supplier: 'Medivance Nigeria', batch: 'CIP-3302' },
  { id: 'SKU-0203', drug: 'Ceftriaxone injection', form: '1 g vial', category: 'Antibiotics', stock: 22, reorderLevel: 60, unit: 'vials', expiresInDays: 51, supplier: 'Lagos Pharma Distributors', batch: 'CTX-0915' },
  { id: 'SKU-0204', drug: 'Amoxicillin suspension', form: '250 mg/5 mL', category: 'Antibiotics', stock: 64, reorderLevel: 40, unit: 'bottles', expiresInDays: 24, supplier: 'Medivance Nigeria', batch: 'AMS-5520' },
  { id: 'SKU-0301', drug: 'Amlodipine', form: '10 mg tablets', category: 'Cardiovascular', stock: 1_250, reorderLevel: 500, unit: 'tabs', expiresInDays: 410, supplier: 'Atlantic Drugs Ltd', batch: 'AML-6610' },
  { id: 'SKU-0302', drug: 'Lisinopril', form: '10 mg tablets', category: 'Cardiovascular', stock: 390, reorderLevel: 300, unit: 'tabs', expiresInDays: 260, supplier: 'Atlantic Drugs Ltd', batch: 'LIS-2045' },
  { id: 'SKU-0303', drug: 'Clopidogrel', form: '75 mg tablets', category: 'Cardiovascular', stock: 90, reorderLevel: 150, unit: 'tabs', expiresInDays: 190, supplier: 'Lagos Pharma Distributors', batch: 'CLP-8812' },
  { id: 'SKU-0304', drug: 'Warfarin', form: '5 mg tablets', category: 'Cardiovascular', stock: 140, reorderLevel: 100, unit: 'tabs', expiresInDays: 55, supplier: 'Savanna Pharma', batch: 'WRF-1107' },
  { id: 'SKU-0401', drug: 'Metformin', form: '500 mg tablets', category: 'Diabetes', stock: 2_100, reorderLevel: 800, unit: 'tabs', expiresInDays: 380, supplier: 'Medivance Nigeria', batch: 'MET-4410' },
  { id: 'SKU-0402', drug: 'Insulin glargine', form: '100 IU/mL pen', category: 'Diabetes', stock: 12, reorderLevel: 25, unit: 'pens', expiresInDays: 44, supplier: 'Lagos Pharma Distributors', batch: 'INS-0302' },
  { id: 'SKU-0501', drug: 'Paracetamol', form: '500 mg tablets', category: 'Analgesics', stock: 4_800, reorderLevel: 1_500, unit: 'tabs', expiresInDays: 540, supplier: 'Savanna Pharma', batch: 'PCM-9901' },
  { id: 'SKU-0502', drug: 'Diclofenac', form: '50 mg tablets', category: 'Analgesics', stock: 620, reorderLevel: 300, unit: 'tabs', expiresInDays: 17, supplier: 'Atlantic Drugs Ltd', batch: 'DCF-3318' },
  { id: 'SKU-0601', drug: 'Salbutamol inhaler', form: '100 mcg/dose', category: 'Respiratory', stock: 18, reorderLevel: 40, unit: 'inhalers', expiresInDays: 300, supplier: 'Lagos Pharma Distributors', batch: 'SAL-7720' },
  { id: 'SKU-0701', drug: 'Ferrous sulphate + Folic acid', form: '200 mg / 5 mg tablets', category: 'Supplements', stock: 960, reorderLevel: 400, unit: 'tabs', expiresInDays: 230, supplier: 'Savanna Pharma', batch: 'FEF-1150' },
];

// ─── Deliveries ──────────────────────────────────────────────────────────────

export type DeliveryStatus = 'Scheduled' | 'Out for delivery' | 'Delivered' | 'Failed attempt';

export interface Delivery {
  id: string;
  rxId: string;
  patient: string;
  area: string;
  rider: string;
  window: string;
  status: DeliveryStatus;
}

export const deliveries: Delivery[] = [
  { id: 'DL-551', rxId: 'RX-10472', patient: 'Halima Bello', area: 'Ikoyi', rider: 'Sunday A.', window: '09:30 – 10:30', status: 'Delivered' },
  { id: 'DL-552', rxId: 'RX-10466', patient: 'Uchenna Ibe', area: 'Lekki Phase 1', rider: 'Sunday A.', window: '10:30 – 11:30', status: 'Delivered' },
  { id: 'DL-553', rxId: 'RX-10476', patient: 'Ibrahim Musa', area: 'Ajah', rider: 'Musa K.', window: '12:00 – 13:00', status: 'Out for delivery' },
  { id: 'DL-554', rxId: 'RX-10468', patient: 'Patience Udo', area: 'Victoria Island', rider: 'Musa K.', window: '12:30 – 13:30', status: 'Out for delivery' },
  { id: 'DL-555', rxId: 'RX-10463', patient: 'Bisi Coker', area: 'Yaba', rider: 'Emeka O.', window: '11:00 – 12:00', status: 'Failed attempt' },
  { id: 'DL-556', rxId: 'RX-10479', patient: 'Kemi Oladipo', area: 'Surulere', rider: 'Emeka O.', window: '15:00 – 16:00', status: 'Scheduled' },
  { id: 'DL-557', rxId: 'RX-10470', patient: 'Temitope Ogunleye', area: 'Ikeja GRA', rider: 'Unassigned', window: '16:00 – 17:00', status: 'Scheduled' },
];

export const pharmacySnapshot = {
  rxToFillDelta: '+18%',
  readyDelta: '+2',
  deliveriesDelta: '+1',
  lowStockDelta: '+3',
  avgFillMins: 14,
};
