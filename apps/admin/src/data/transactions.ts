import type { Transaction } from './types';

export const transactions: Transaction[] = [
  { id: 'TXN-90418', kind: 'consultation', patient: 'Amaka Obiora', provider: 'Dr. Adaobi Nnamdi', amount: 25_000, method: 'Card', status: 'settled', createdAt: '2026-12-29T09:12:00+01:00' },
  { id: 'TXN-90417', kind: 'pharmacy', patient: 'Zainab Abubakar', provider: 'HealthPlus Pharmacy, Ikeja City Mall', amount: 18_450, method: 'Card', status: 'pending', createdAt: '2026-12-29T08:47:00+01:00' },
  { id: 'TXN-90416', kind: 'lab', patient: 'Ifeanyi Nwankwo', provider: 'Clina-Lancet Laboratories, Ikoyi', amount: 42_000, method: 'Bank transfer', status: 'settled', createdAt: '2026-12-29T08:05:00+01:00' },
  { id: 'TXN-90415', kind: 'pharmacy', patient: 'Chinedu Okoro', provider: 'Alpha Pharmacy, Wuse Market', amount: 386_000, method: 'Card', status: 'flagged', createdAt: '2026-12-28T22:31:00+01:00', flagReason: 'Order value is 14x this patient’s average, from a suspended pharmacy.' },
  { id: 'TXN-90414', kind: 'consultation', patient: 'Oluwaseun Adeleke', provider: 'Dr. Tunde Bakare', amount: 15_000, method: 'HMO', status: 'settled', createdAt: '2026-12-28T17:20:00+01:00' },
  { id: 'TXN-90413', kind: 'lab', patient: 'Blessing Okafor', provider: 'Synlab Nigeria, Trans-Amadi', amount: 68_500, method: 'Card', status: 'pending', createdAt: '2026-12-28T15:02:00+01:00' },
  { id: 'TXN-90412', kind: 'consultation', patient: 'Halima Garba', provider: 'Dr. Fatima Yusuf', amount: 20_000, method: 'USSD', status: 'refunded', createdAt: '2026-12-28T11:44:00+01:00' },
  { id: 'TXN-90411', kind: 'consultation', patient: 'Aisha Mohammed', provider: 'Nizamiye Hospital, Life Camp', amount: 45_000, method: 'Card', status: 'flagged', createdAt: '2026-12-28T09:18:00+01:00', flagReason: 'Three card payments from different cards within 10 minutes.' },
  { id: 'TXN-90410', kind: 'pharmacy', patient: 'Funmilayo Ogunleye', provider: 'MedPlus Pharmacy, Ring Road', amount: 9_800, method: 'Bank transfer', status: 'settled', createdAt: '2026-12-27T19:40:00+01:00' },
  { id: 'TXN-90409', kind: 'lab', patient: 'Amaka Obiora', provider: 'Afriglobal Medicare, Ikeja', amount: 120_000, method: 'HMO', status: 'pending', createdAt: '2026-12-27T14:25:00+01:00' },
  { id: 'TXN-90408', kind: 'consultation', patient: 'Emeka Chukwu', provider: 'Memfys Hospital, Independence Layout', amount: 35_000, method: 'Card', status: 'settled', createdAt: '2026-12-27T10:10:00+01:00' },
  { id: 'TXN-90407', kind: 'consultation', patient: 'Zainab Abubakar', provider: 'Aminu Kano Teaching Hospital', amount: 12_500, method: 'USSD', status: 'settled', createdAt: '2026-12-26T16:55:00+01:00' },
  { id: 'TXN-90406', kind: 'pharmacy', patient: 'Ifeanyi Nwankwo', provider: 'HealthPlus Pharmacy, Ikeja City Mall', amount: 27_300, method: 'Card', status: 'settled', createdAt: '2026-12-26T12:30:00+01:00' },
  { id: 'TXN-90405', kind: 'lab', patient: 'Chinedu Okoro', provider: 'Clina-Lancet Laboratories, Ikoyi', amount: 55_000, method: 'Card', status: 'refunded', createdAt: '2026-12-25T09:05:00+01:00' },
];

/** Gross merchandise value booked this month, across all channels. */
export const GMV_THIS_MONTH = 48_620_000;
export const GMV_DELTA = '+12.4%';
