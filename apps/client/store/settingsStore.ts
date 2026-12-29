import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { NotificationChannel, NotificationTopic } from '@/lib/mocks/account';

export type PrivacyKey = 'twoFactor' | 'shareWithProviders' | 'researchConsent' | 'loginAlerts';

interface SettingsState {
  notifications: Record<NotificationTopic, boolean>;
  channels: Record<NotificationChannel, boolean>;
  privacy: Record<PrivacyKey, boolean>;
  /** Session ids the user has signed out of. */
  revokedSessions: string[];
  setNotification: (topic: NotificationTopic, value: boolean) => void;
  setChannel: (channel: NotificationChannel, value: boolean) => void;
  setPrivacy: (key: PrivacyKey, value: boolean) => void;
  revokeSessions: (ids: string[]) => void;
}

/**
 * Account-wide preferences shared by every workspace.
 * `skipHydration` keeps the SSR markup on defaults; call
 * `useSettingsStore.persist.rehydrate()` after mount (see SettingsPage).
 */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      notifications: {
        appointments: true,
        refills: true,
        labResults: true,
        tribeDigest: false,
        marketing: false,
      },
      channels: { email: true, sms: true, push: true },
      privacy: { twoFactor: false, shareWithProviders: true, researchConsent: false, loginAlerts: true },
      revokedSessions: [],
      setNotification: (topic, value) => set((s) => ({ notifications: { ...s.notifications, [topic]: value } })),
      setChannel: (channel, value) => set((s) => ({ channels: { ...s.channels, [channel]: value } })),
      setPrivacy: (key, value) => set((s) => ({ privacy: { ...s.privacy, [key]: value } })),
      revokeSessions: (ids) =>
        set((s) => ({ revokedSessions: Array.from(new Set([...s.revokedSessions, ...ids])) })),
    }),
    {
      name: 'sinachi-client-settings',
      skipHydration: true,
    },
  ),
);
