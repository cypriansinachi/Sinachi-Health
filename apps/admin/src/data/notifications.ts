import type { Notification } from './types';

export const notifications: Notification[] = [
  { id: 'NTF-301', title: 'Payments latency is elevated', body: 'p95 settlement latency is above 500 ms on eu-west-1.', at: '2026-12-29T10:02:00+01:00', read: false, section: 'system' },
  { id: 'NTF-300', title: '2 transactions flagged', body: 'Review TXN-90415 and TXN-90411 before settlement.', at: '2026-12-28T22:35:00+01:00', read: false, section: 'transactions' },
  { id: 'NTF-299', title: 'Verification overdue', body: 'Dr. Chiamaka Eze has waited 7 days for review.', at: '2026-12-28T09:00:00+01:00', read: false, section: 'verifications' },
  { id: 'NTF-298', title: 'Provider suspended', body: 'Alpha Pharmacy, Wuse Market was suspended by Kunle Adeyemi.', at: '2026-12-28T18:04:00+01:00', read: true, section: 'providers' },
];
