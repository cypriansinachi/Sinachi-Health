import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { parseJson, toJson } from '../common/json';
import { PrismaService } from '../prisma/prisma.service';
import type { UpdateSettingsDto } from './dto/update-settings.dto';

type Settings = Record<string, unknown>;

/** Defaults from apps/client/store/settingsStore.ts. */
const CLIENT_DEFAULTS: Settings = {
  notifications: {
    appointments: true,
    refills: true,
    labResults: true,
    tribeDigest: false,
    marketing: false,
  },
  channels: { email: true, sms: true, push: true },
  privacy: {
    twoFactor: false,
    shareWithProviders: true,
    researchConsent: false,
    loginAlerts: true,
  },
  revokedSessions: [],
  theme: 'system',
};

/** Defaults from apps/admin/src/sections/Settings.tsx. */
const ADMIN_DEFAULTS: Settings = {
  notificationPrefs: {
    applications: true,
    flags: true,
    incidents: true,
    digest: false,
  },
  theme: 'system',
};

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** One-level-deep merge: nested objects merge key-by-key; everything else replaces. */
export function mergeSettings(base: Settings, patch: Settings): Settings {
  const out: Settings = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    out[key] =
      isPlainObject(value) && isPlainObject(base[key])
        ? { ...base[key], ...value }
        : value;
  }
  return out;
}

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  private defaultsFor(user: AuthUser): Settings {
    return user.role === 'admin'
      ? { ...ADMIN_DEFAULTS, profile: { name: user.name } }
      : CLIENT_DEFAULTS;
  }

  async get(user: AuthUser): Promise<Settings> {
    const row = await this.prisma.userSettings.findUnique({
      where: { userId: user.id },
    });
    return mergeSettings(
      this.defaultsFor(user),
      parseJson<Settings>(row?.data, {}),
    );
  }

  async update(user: AuthUser, dto: UpdateSettingsDto): Promise<Settings> {
    const row = await this.prisma.userSettings.findUnique({
      where: { userId: user.id },
    });
    const stored = mergeSettings(parseJson<Settings>(row?.data, {}), {
      ...dto,
    } as Settings);
    await this.prisma.userSettings.upsert({
      where: { userId: user.id },
      create: { userId: user.id, data: toJson(stored) },
      update: { data: toJson(stored) },
    });
    return mergeSettings(this.defaultsFor(user), stored);
  }
}
