export type PortalNotificationTone = 'appointment' | 'care' | 'marketplace' | 'message' | 'system';

export interface PortalNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  tone: PortalNotificationTone;
  read: boolean;
}

export const portalNotifications: PortalNotification[] = [
  {
    id: 'notif-appointment-reminder',
    title: 'Appointment reminder',
    body: 'Your cardiology follow-up with Dr. Damian Lewis starts today at 6:00 PM.',
    createdAt: '2026-06-17T08:15:00+01:00',
    tone: 'appointment',
    read: false,
  },
  {
    id: 'notif-lab-reviewed',
    title: 'Lab result reviewed',
    body: 'Sinachi AI found a new care insight from your latest glucose trend.',
    createdAt: '2026-06-17T06:40:00+01:00',
    tone: 'care',
    read: false,
  },
  {
    id: 'notif-care-market',
    title: 'Care Market update',
    body: 'Your pharmacist has confirmed availability for the recommended wellness bundle.',
    createdAt: '2026-06-16T17:20:00+01:00',
    tone: 'marketplace',
    read: false,
  },
  {
    id: 'notif-provider-message',
    title: 'Provider message',
    body: 'Dr. Michael Chen added preparation notes for your metabolic follow-up.',
    createdAt: '2026-06-16T14:05:00+01:00',
    tone: 'message',
    read: true,
  },
  {
    id: 'notif-security',
    title: 'Account sign-in',
    body: 'A new session was started from your patient portal workspace.',
    createdAt: '2026-06-15T19:30:00+01:00',
    tone: 'system',
    read: true,
  },
];
