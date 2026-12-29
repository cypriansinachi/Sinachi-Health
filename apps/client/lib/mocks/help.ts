/**
 * Mock help-center content for `/portal/help`.
 * Replace with CMS-backed articles once the support knowledge base is live.
 */

export type HelpCategoryId = 'appointments' | 'prescriptions' | 'records' | 'payments' | 'ai' | 'account';

export interface HelpCategory {
  id: HelpCategoryId;
  label: string;
  description: string;
}

export const HELP_CATEGORIES: HelpCategory[] = [
  { id: 'appointments', label: 'Appointments', description: 'Booking, rescheduling and teleconsults' },
  { id: 'prescriptions', label: 'Prescriptions & pharmacy', description: 'Refills, delivery and pickups' },
  { id: 'records', label: 'Records & privacy', description: 'Your health records and who can see them' },
  { id: 'payments', label: 'Payments & wallet', description: 'Wallet top-ups, HMO claims and refunds' },
  { id: 'ai', label: 'Sinachi AI', description: 'How the assistant works and its limits' },
  { id: 'account', label: 'Account', description: 'Sign-in, security and workspaces' },
];

export interface HelpArticle {
  id: string;
  category: HelpCategoryId;
  question: string;
  answer: string;
  tags: string[];
}

export const HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'faq-reschedule',
    category: 'appointments',
    question: 'How do I reschedule or cancel an appointment?',
    answer:
      'Open Appointments, select the visit and choose "Reschedule" or "Cancel". Changes made more than 24 hours before the visit are free. Inside 24 hours your provider may apply their late-cancellation policy, which is shown before you confirm.',
    tags: ['cancel', 'move', 'booking', 'late'],
  },
  {
    id: 'faq-teleconsult',
    category: 'appointments',
    question: 'What do I need for a video consultation?',
    answer:
      'A stable connection (at least 2 Mbps), a device with camera and microphone, and the latest version of Chrome, Safari or the Sinachi app. Join from the appointment card up to 10 minutes early to test your audio and video.',
    tags: ['video', 'telehealth', 'camera', 'online'],
  },
  {
    id: 'faq-refill',
    category: 'prescriptions',
    question: 'How do I request a prescription refill?',
    answer:
      'Go to Prescriptions, find the medication and tap "Request refill". Your prescriber is notified and, once approved, the refill is sent to your preferred pharmacy. You will get a notification when it is ready for pickup or out for delivery.',
    tags: ['refill', 'medication', 'repeat'],
  },
  {
    id: 'faq-delivery',
    category: 'prescriptions',
    question: 'Can my medication be delivered to my home?',
    answer:
      'Yes. Partner pharmacies in Lagos, Abuja and Port Harcourt offer same-day delivery for orders placed before 2 PM. Controlled medicines require ID verification at the door.',
    tags: ['delivery', 'courier', 'pharmacy', 'shipping'],
  },
  {
    id: 'faq-records-share',
    category: 'records',
    question: 'Who can see my health records?',
    answer:
      'Only you and the providers you have an active care relationship with. You can review and revoke provider access at any time under Settings → Privacy & security. Every access is logged and visible in your record history.',
    tags: ['privacy', 'access', 'consent', 'share'],
  },
  {
    id: 'faq-records-export',
    category: 'records',
    question: 'How do I download a copy of my medical records?',
    answer:
      'Under Settings → Privacy & security choose "Download my data". We prepare a machine-readable export of your profile, appointments, prescriptions and lab results. Large exports can take a few minutes.',
    tags: ['export', 'download', 'copy', 'data'],
  },
  {
    id: 'faq-wallet-topup',
    category: 'payments',
    question: 'How do I top up my Sinachi wallet?',
    answer:
      'Open Wallet and choose "Top up". You can pay by card, bank transfer or USSD. Card top-ups are instant; bank transfers usually reflect within 15 minutes.',
    tags: ['wallet', 'fund', 'card', 'transfer'],
  },
  {
    id: 'faq-refund',
    category: 'payments',
    question: 'When will I get a refund for a cancelled visit?',
    answer:
      'Eligible refunds go back to your Sinachi wallet immediately. If you would rather receive the money in your bank account, request a withdrawal from Wallet — it arrives within 1–3 business days.',
    tags: ['refund', 'money back', 'cancel'],
  },
  {
    id: 'faq-hmo',
    category: 'payments',
    question: 'Does Sinachi accept my HMO or insurance?',
    answer:
      'We work with most major HMOs including AXA Mansard, Hygeia, Reliance and Leadway. Add your plan on your Profile and eligible services will be billed to your HMO automatically.',
    tags: ['insurance', 'hmo', 'coverage', 'claim'],
  },
  {
    id: 'faq-ai-diagnosis',
    category: 'ai',
    question: 'Can Sinachi AI diagnose me?',
    answer:
      'No. Sinachi AI helps you understand symptoms, results and care plans, and can prepare a summary for your clinician — but it does not replace professional medical advice. For any urgent concern, contact a provider or emergency services.',
    tags: ['diagnosis', 'assistant', 'chatbot', 'safety'],
  },
  {
    id: 'faq-ai-data',
    category: 'ai',
    question: 'Is my conversation with Sinachi AI private?',
    answer:
      'Conversations are encrypted and tied to your account. They are only shared with a provider when you explicitly choose "Share with my doctor". You can delete your AI history at any time.',
    tags: ['privacy', 'chat', 'history', 'data'],
  },
  {
    id: 'faq-2fa',
    category: 'account',
    question: 'How do I turn on two-factor authentication?',
    answer:
      'Go to Settings → Privacy & security and switch on two-factor authentication. You will confirm a code sent by SMS, then every new sign-in will ask for a one-time code.',
    tags: ['security', '2fa', 'otp', 'login'],
  },
  {
    id: 'faq-workspaces',
    category: 'account',
    question: 'How do I switch between my patient and provider workspaces?',
    answer:
      'Use the workspace switcher at the top of the sidebar. Each workspace keeps its own dashboard and permissions, while your profile, security and notification settings are shared across all of them.',
    tags: ['switch', 'doctor', 'hospital', 'profile'],
  },
];

export const POPULAR_SEARCHES = ['Refund', 'Reschedule', 'Refill', 'Download records', 'Two-factor'];

export type ServiceHealth = 'operational' | 'degraded' | 'outage';

export interface ServiceStatus {
  id: string;
  name: string;
  status: ServiceHealth;
  uptime: string;
}

export const SERVICE_STATUS: ServiceStatus[] = [
  { id: 'web', name: 'Web & mobile apps', status: 'operational', uptime: '99.99%' },
  { id: 'appointments', name: 'Appointments & teleconsults', status: 'operational', uptime: '99.97%' },
  { id: 'payments', name: 'Payments & wallet', status: 'operational', uptime: '99.95%' },
  { id: 'pharmacy', name: 'Pharmacy network', status: 'operational', uptime: '99.92%' },
  { id: 'ai', name: 'Sinachi AI', status: 'operational', uptime: '99.90%' },
];

export const SUPPORT_CONTACTS = {
  phone: '+234 700 746 2244',
  phoneHours: 'Mon–Sat, 7am–10pm WAT',
  email: 'support@sinachi.com',
  emailSla: 'Replies within 24 hours',
  chatWait: 'Typical wait: under 2 min',
} as const;
