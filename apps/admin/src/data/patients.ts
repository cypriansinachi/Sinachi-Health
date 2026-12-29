import type { Patient } from './types';

export const patients: Patient[] = [
  { id: 'PT-48210', name: 'Amaka Obiora', city: 'Lagos', phone: '+2348031245621', plan: 'Family', lastVisit: '2026-12-28T14:20:00+01:00', status: 'active' },
  { id: 'PT-48197', name: 'Emeka Chukwu', city: 'Enugu', phone: '+2348067781034', plan: 'Basic', lastVisit: '2026-12-27T10:05:00+01:00', status: 'active' },
  { id: 'PT-48183', name: 'Zainab Abubakar', city: 'Kano', phone: '+2348129904417', plan: 'Premium', lastVisit: '2026-12-27T09:40:00+01:00', status: 'active' },
  { id: 'PT-48166', name: 'Oluwaseun Adeleke', city: 'Ibadan', phone: '+2347035568890', plan: 'Corporate', lastVisit: '2026-12-26T16:12:00+01:00', status: 'active' },
  { id: 'PT-48150', name: 'Blessing Okafor', city: 'Port Harcourt', phone: '+2348093321875', plan: 'Family', lastVisit: '2026-12-24T11:30:00+01:00', status: 'active' },
  { id: 'PT-48142', name: 'Ifeanyi Nwankwo', city: 'Abuja', phone: '+2348025567712', plan: 'Premium', lastVisit: '2026-12-23T08:50:00+01:00', status: 'active' },
  { id: 'PT-48121', name: 'Halima Garba', city: 'Kano', phone: '+2348160043398', plan: 'Basic', lastVisit: '2026-12-19T13:15:00+01:00', status: 'active' },
  { id: 'PT-48107', name: 'Chinedu Okoro', city: 'Lagos', phone: '+2349012278843', plan: 'Corporate', lastVisit: '2026-12-17T17:45:00+01:00', status: 'active' },
  { id: 'PT-48093', name: 'Funmilayo Ogunleye', city: 'Ibadan', phone: '+2348054419960', plan: 'Family', lastVisit: '2026-12-11T10:00:00+01:00', status: 'active' },
  { id: 'PT-48071', name: 'Tobechukwu Eze', city: 'Enugu', phone: '+2347068832214', plan: 'Basic', lastVisit: '2026-11-30T09:20:00+01:00', status: 'inactive' },
  { id: 'PT-48058', name: 'Aisha Mohammed', city: 'Abuja', phone: '+2348187765103', plan: 'Premium', lastVisit: '2026-11-22T15:35:00+01:00', status: 'active' },
  { id: 'PT-48032', name: 'Damilola Fashola', city: 'Lagos', phone: '+2348039912247', plan: 'Basic', lastVisit: '2026-10-14T12:10:00+01:00', status: 'inactive' },
];

/** Platform-wide count shown on the overview (the table above is a recent sample). */
export const REGISTERED_PATIENTS = 48_216;
