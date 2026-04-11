/**
 * Mocks for patient and doctor appointment boards.
 * Pharmacy / hospital-specific flows can extend these shapes later.
 */
export type AppointmentsViewMode = 'kanban' | 'list';

export interface AppointmentBoardCard {
  id: string;
  title: string;
  description: string;
  fileCount: number;
  timeLabel: string;
  avatarUrl: string;
  primaryName: string;
  /** Shown under name: specialty (patient view) or role (doctor view) */
  subtitle?: string;
  /** Care setting — Doctor, Hospital, Pharmacy, Telehealth, etc. */
  visitType?: string;
  /** Explicit status for list row (e.g. Completed, Confirmed) */
  appointmentStatus?: string;
  /** Join / telehealth URL */
  meetingUrl?: string;
  /** Short pre-visit instruction */
  prepNote?: string;
  /** Whether primary join action is available */
  joinCallEnabled?: boolean;
  /** Show “Records” style action */
  showRecordsAction?: boolean;
}

export interface AppointmentBoardColumn {
  id: string;
  title: string;
  count: number;
  headerClassName: string;
  cards: AppointmentBoardCard[];
}

export const patientAppointmentColumns: AppointmentBoardColumn[] = [
  {
    id: 'requested',
    title: 'Requested',
    count: 3,
    headerClassName:
      'bg-brand-primary/10 text-brand-primary border-brand-primary/20',
    cards: [
      {
        id: 'p1',
        title: 'Follow-up consultation',
        description: 'Review recent lab results and adjust medication if needed.',
        fileCount: 2,
        timeLabel: 'Awaiting confirmation',
        avatarUrl: 'https://i.pravatar.cc/150?u=dr1',
        primaryName: 'Dr. Sarah Okonkwo',
        subtitle: 'Cardiology',
        visitType: 'Doctor',
        appointmentStatus: 'Pending confirmation',
        prepNote: 'Bring your latest lab printout or upload in Records before the visit.',
        joinCallEnabled: false,
        showRecordsAction: true,
      },
      {
        id: 'p2',
        title: 'Telehealth intake',
        description: 'Initial video visit for symptoms assessment.',
        fileCount: 0,
        timeLabel: 'Pending slot',
        avatarUrl: 'https://i.pravatar.cc/150?u=dr2',
        primaryName: 'Dr. Michael Chen',
        subtitle: 'Internal Medicine',
        visitType: 'Telehealth',
        appointmentStatus: 'Awaiting schedule',
        meetingUrl: 'https://sinachi.health/meet/intake-p2',
        prepNote: 'You will receive a link once the slot is confirmed.',
        joinCallEnabled: false,
        showRecordsAction: false,
      },
      {
        id: 'p2b',
        title: 'Medication review',
        description: 'Adjust prescriptions after your latest blood pressure readings.',
        fileCount: 1,
        timeLabel: 'Awaiting confirmation',
        avatarUrl: 'https://i.pravatar.cc/150?u=dr6',
        primaryName: 'Dr. Amina Bello',
        subtitle: 'Pharmacy / Clinical pharmacist',
        visitType: 'Pharmacy',
        appointmentStatus: 'Pending confirmation',
        prepNote: 'Have your current medication bottles or a photo list ready.',
        joinCallEnabled: false,
        showRecordsAction: true,
      },
    ],
  },
  {
    id: 'upcoming',
    title: 'Upcoming',
    count: 4,
    headerClassName:
      'bg-warning/10 text-warning border-warning/25 dark:bg-warning/15 dark:border-warning/30',
    cards: [
      {
        id: 'p3',
        title: 'Neurology check-in',
        description: 'Neurology is a branch of medicine that focuses on the intricate nervous system…',
        fileCount: 4,
        timeLabel: '14 Feb 2026 · 3:30 PM',
        avatarUrl: 'https://i.pravatar.cc/150?u=dr3',
        primaryName: 'Dr. Darrell Steward',
        subtitle: 'Neurologist',
        visitType: 'Doctor',
        appointmentStatus: 'Confirmed',
        meetingUrl: 'https://sinachi.health/meet/neuro-p3',
        prepNote: 'Bring prior imaging on a USB or upload to Records.',
        joinCallEnabled: true,
        showRecordsAction: true,
      },
      {
        id: 'p4',
        title: 'Annual physical',
        description: 'Routine vitals and preventive screening.',
        fileCount: 1,
        timeLabel: '18 Feb 2026 · 10:00 AM',
        avatarUrl: 'https://i.pravatar.cc/150?u=dr4',
        primaryName: 'Dr. Eleanor Pena',
        subtitle: 'Family Medicine',
        visitType: 'Doctor',
        appointmentStatus: 'Confirmed',
        meetingUrl: 'https://sinachi.health/meet/physical-p4',
        joinCallEnabled: true,
        showRecordsAction: false,
      },
    ],
  },
  {
    id: 'completed',
    title: 'Completed',
    count: 3,
    headerClassName:
      'bg-success/10 text-success border-success/25 dark:bg-success/15 dark:border-success/30',
    cards: [
      {
        id: 'p5',
        title: 'Diagnostic imaging review',
        description: 'MRI results discussion and next steps.',
        fileCount: 6,
        timeLabel: '8 Feb 2026 · 2:00 PM',
        avatarUrl: 'https://i.pravatar.cc/150?u=dr5',
        primaryName: 'Dr. James Wilson',
        subtitle: 'Radiology',
        visitType: 'Diagnostic center',
        appointmentStatus: 'Completed',
        meetingUrl: 'https://sinachi.health/meet/mri-review-p5',
        joinCallEnabled: false,
        showRecordsAction: true,
      },
    ],
  },
];

export const doctorAppointmentColumns: AppointmentBoardColumn[] = [
  {
    id: 'wip',
    title: 'Work in progress',
    count: 2,
    headerClassName:
      'bg-brand-primary/10 text-brand-primary border-brand-primary/20',
    cards: [
      {
        id: 'd1',
        title: 'Neurology follow-up',
        description:
          'Review tremor progression, adjust therapy, and confirm MRI follow-up.',
        fileCount: 4,
        timeLabel: 'Today · 3:30 PM',
        avatarUrl: 'https://i.pravatar.cc/150?u=p1',
        primaryName: 'Darrell Steward',
        subtitle: 'MRN · 49201',
        visitType: 'Doctor',
        appointmentStatus: 'In visit',
        meetingUrl: 'https://sinachi.health/meet/neuro-d1',
      },
      {
        id: 'd1b',
        title: 'Diabetes education session',
        description: 'First session on CGM use and hypo awareness.',
        fileCount: 0,
        timeLabel: 'Today · 4:15 PM',
        avatarUrl: 'https://i.pravatar.cc/150?u=p4',
        primaryName: 'Leslie Alexander',
        subtitle: 'MRN · 88340',
        visitType: 'Telehealth',
        appointmentStatus: 'Waiting room',
        meetingUrl: 'https://sinachi.health/meet/edu-d1b',
      },
    ],
  },
  {
    id: 'upcoming',
    title: 'Upcoming patients',
    count: 2,
    headerClassName:
      'bg-warning/10 text-warning border-warning/25 dark:bg-warning/15 dark:border-warning/30',
    cards: [
      {
        id: 'd2',
        title: 'Post-op follow-up',
        description: 'Surgical site review and pain management.',
        fileCount: 2,
        timeLabel: 'Tomorrow · 5:00 PM',
        avatarUrl: 'https://i.pravatar.cc/150?u=p2',
        primaryName: 'Eleanor Pena',
        subtitle: 'MRN · 11022',
        visitType: 'Doctor',
        appointmentStatus: 'Confirmed',
      },
      {
        id: 'd2b',
        title: 'Lab results discussion',
        description: 'Lipid panel and A1c from last week.',
        fileCount: 1,
        timeLabel: '19 Feb 2026 · 11:00 AM',
        avatarUrl: 'https://i.pravatar.cc/150?u=p5',
        primaryName: 'Jacob Jones',
        subtitle: 'MRN · 77401',
        visitType: 'Telehealth',
        appointmentStatus: 'Confirmed',
        meetingUrl: 'https://sinachi.health/meet/labs-d2b',
      },
    ],
  },
  {
    id: 'complete',
    title: 'Complete',
    count: 2,
    headerClassName:
      'bg-success/10 text-success border-success/25 dark:bg-success/15 dark:border-success/30',
    cards: [
      {
        id: 'd3',
        title: 'Annual wellness',
        description: 'Routine screening completed; notes uploaded.',
        fileCount: 1,
        timeLabel: '12 Jan 2026 · 9:00 AM',
        avatarUrl: 'https://i.pravatar.cc/150?u=p3',
        primaryName: 'Cody Fisher',
        subtitle: 'MRN · 33990',
        visitType: 'Doctor',
        appointmentStatus: 'Completed',
      },
      {
        id: 'd3b',
        title: 'Telehealth intake',
        description: 'Triage complete; referred to cardiology.',
        fileCount: 3,
        timeLabel: '2 Jan 2026 · 8:40 AM',
        avatarUrl: 'https://i.pravatar.cc/150?u=p6',
        primaryName: 'Jenny Wilson',
        subtitle: 'MRN · 22108',
        visitType: 'Telehealth',
        appointmentStatus: 'Completed',
      },
    ],
  },
];
