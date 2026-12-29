import { parseJson } from '../common/json';
import type { Provider } from '../generated/prisma/client';

/** apps/client/lib/mocks/patient-resources.ts `Provider` (patient directory). */
export type DirectoryProviderType =
  | 'Doctor'
  | 'Hospital'
  | 'Pharmacy'
  | 'Diagnostic Center';
export interface DirectoryProvider {
  id: string;
  name: string;
  type: DirectoryProviderType;
  specialty: string;
  facility?: string;
  area: string;
  address: string;
  distanceKm: number;
  rating: number;
  reviews: number;
  nextSlot: string;
  nextSlotInHours: number;
  hours: string;
  languages: string[];
  hmos: string[];
  fee?: number;
  telehealth: boolean;
  verified: boolean;
  about: string;
  services: string[];
  yearsExperience?: number;
}

/** apps/admin/src/data/types.ts `Provider`. */
export type AdminProviderType =
  | 'doctor'
  | 'hospital'
  | 'pharmacy'
  | 'diagnostic';
export interface AdminProvider {
  id: string;
  name: string;
  type: AdminProviderType;
  detail: string;
  city: string;
  status: 'active' | 'suspended';
  rating: number;
  reviews: number;
  joinedAt: string;
  volume30d: number;
  email: string;
}

const DIRECTORY_TYPE: Record<string, DirectoryProviderType> = {
  doctor: 'Doctor',
  hospital: 'Hospital',
  pharmacy: 'Pharmacy',
  diagnostic: 'Diagnostic Center',
};

/** apps/admin PROVIDER_TYPE_LABEL */
const TYPE_LABEL: Record<string, string> = {
  doctor: 'Doctor',
  hospital: 'Hospital',
  pharmacy: 'Pharmacy',
  diagnostic: 'Diagnostic centre',
};

/**
 * Rough road distance from central Lagos, used only when a provider has no
 * directory distance yet (backoffice-onboarded providers). The directory is
 * Lagos-centred, like the client mock.
 */
const CITY_DISTANCE_KM: Record<string, number> = {
  Lagos: 12,
  Ibadan: 130,
  'Port Harcourt': 610,
  Enugu: 560,
  Abuja: 760,
  Kano: 1000,
};

/** Directory shape. Providers onboarded through the backoffice get neutral defaults for fields they never filled in. */
export function toDirectoryProvider(p: Provider): DirectoryProvider {
  return {
    id: p.id,
    name: p.name,
    type: DIRECTORY_TYPE[p.type] ?? 'Doctor',
    specialty: p.specialty ?? p.detail,
    facility: p.facility ?? undefined,
    area: p.area ?? p.city,
    address: p.address ?? p.city,
    distanceKm: p.distanceKm ?? CITY_DISTANCE_KM[p.city] ?? 0,
    rating: p.rating,
    reviews: p.reviews,
    nextSlot: p.nextSlot ?? 'Contact to book',
    nextSlotInHours: p.nextSlotInHours ?? 168,
    hours: p.hours ?? 'Hours not listed yet',
    languages: parseJson<string[]>(p.languages, []).length
      ? parseJson<string[]>(p.languages, [])
      : ['English'],
    hmos: parseJson<string[]>(p.hmos, []),
    fee: p.fee ?? undefined,
    telehealth: p.telehealth,
    verified: p.verified,
    about:
      p.about ??
      `${TYPE_LABEL[p.type] ?? 'Provider'} in ${p.city}, verified by Sinachi Health.`,
    services: parseJson<string[]>(p.services, []),
    yearsExperience: p.yearsExperience ?? undefined,
  };
}

export function toAdminProvider(p: Provider): AdminProvider {
  return {
    id: p.id,
    name: p.name,
    type: p.type as AdminProviderType,
    detail: p.detail,
    city: p.city,
    // `pending` is never listed in the admin table (it's an application until approved).
    status: p.status === 'suspended' ? 'suspended' : 'active',
    rating: p.rating,
    reviews: p.reviews,
    joinedAt: p.joinedAt.toISOString(),
    volume30d: p.volume30d,
    email: p.email,
  };
}
