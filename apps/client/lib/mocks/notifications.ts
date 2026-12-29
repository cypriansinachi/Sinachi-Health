export type PortalNotificationTone = 'appointment' | 'care' | 'marketplace' | 'message' | 'system';

export interface PortalNotification {
  id: string;
  title: string;
  body: string;
  /** Minutes before "now". Rendered relatively, so the demo never looks stale. */
  minutesAgo: number;
  tone: PortalNotificationTone;
  read: boolean;
}

export const portalNotifications: PortalNotification[] = [
  {
    id: 'notif-appointment-reminder',
    title: 'Appointment today',
    body: 'Blood pressure review with Dr. Damian Lewis at 4:30 PM.',
    minutesAgo: 25,
    tone: 'appointment',
    read: false,
  },
  {
    id: 'notif-refill',
    title: 'Refill due soon',
    body: 'Atorvastatin has about 4 days left. Request a refill from Sinachi Pharmacy.',
    minutesAgo: 140,
    tone: 'care',
    read: false,
  },
  {
    id: 'notif-lab-reviewed',
    title: 'Lab result reviewed',
    body: 'Dr. Michael Chen reviewed your HbA1c. It is in the prediabetes range.',
    minutesAgo: 60 * 20,
    tone: 'care',
    read: true,
  },
  {
    id: 'notif-provider-message',
    title: 'Message from Kemi Adeyemi',
    body: 'Meal ideas for this week are ready ahead of your nutrition session.',
    minutesAgo: 60 * 26,
    tone: 'message',
    read: true,
  },
  {
    id: 'notif-order',
    title: 'Order delivered',
    body: 'Your home blood pressure monitor was delivered.',
    minutesAgo: 60 * 24 * 3,
    tone: 'marketplace',
    read: true,
  },
];

/** "25 min ago", "2 hr ago", "Yesterday", "3 days ago". */
export function formatMinutesAgo(minutes: number): string {
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}
