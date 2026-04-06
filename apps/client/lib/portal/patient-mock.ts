import type { PatientDashboardData } from './types';

/**
 * Typed mock fixture for the patient dashboard.
 * Simulates an async API call with a small delay.
 */
export async function getPatientDashboardMock(): Promise<PatientDashboardData> {
  await new Promise((r) => setTimeout(r, 300));

  return {
    profile: {
      id: 'pat-001',
      fullName: 'Monica Geller',
      email: 'monica@sinachi.com',
      avatarUrl: 'https://i.pravatar.cc/150?u=monica',
    },
    healthMetrics: [
      { id: 'hr', label: 'Heart Rate', value: '120', unit: 'bpm', status: 'normal', iconKey: 'heart' },
      { id: 'bc', label: 'Blood Count', value: '80-90', unit: 'ml', status: 'good', iconKey: 'drop' },
      { id: 'gl', label: 'Glucose', value: '230', unit: '/ml', status: 'normal', iconKey: 'lightning' },
      { id: 'hb', label: 'Hemoglobin', value: '56', unit: '/ml', status: 'low', iconKey: 'eye' },
    ],
    appointments: [
      {
        id: 'apt-1',
        title: 'MRI-Right thing',
        doctorName: 'Dr. Damian Lewis',
        specialty: 'Cardiologist',
        time: '06:00PM',
        date: '2026-04-10',
        isActive: true,
      },
      {
        id: 'apt-2',
        title: 'Surgery preparation',
        doctorName: 'Dr. Dianne Russell',
        specialty: 'Cardiologist',
        time: '08:00PM',
        date: '2026-04-10',
        isActive: false,
      },
      {
        id: 'apt-3',
        title: 'Metabolic Follow-up',
        doctorName: 'Dr. Michael Chen',
        specialty: 'Internal Medicine',
        time: '10:00AM',
        date: '2026-04-11',
        isActive: false,
      },
    ],
    prescriptions: [
      {
        id: 'rx-1',
        name: 'Paracetamol - 500mg',
        instruction: '1 tablet every day for 2 weeks',
        schedule: { morning: true, afternoon: true, evening: true },
      },
      {
        id: 'rx-2',
        name: 'Liquifying - 450ml',
        instruction: '1 teaspoon every day for 2 weeks',
        schedule: { morning: true, afternoon: false, evening: true },
      },
    ],
    diagnosticResults: {
      'Brain Optimization': {
        id: 'diag-1',
        title: 'Brain Problem',
        iconKey: 'brain',
        images: [
          'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=300',
          'https://images.unsplash.com/photo-1544367567-0f239282009d?w=300',
        ],
        feedbacks: [
          {
            doctor: 'Dr. Sarah Connor',
            avatar: 'https://i.pravatar.cc/150?u=sarah',
            description: 'Advanced neuro-imaging showing optimal cortical thickness with no significant deviations in the parietal lobe.',
          },
          {
            doctor: 'Dr. Michael Chen',
            avatar: 'https://i.pravatar.cc/150?u=michael',
            description: 'Secondary analysis confirms high neural density. Suggesting 8 weeks of cognitive training for further optimization.',
          },
        ],
      },
      'Heart Rhythm': {
        id: 'diag-2',
        title: 'Heart Problem',
        iconKey: 'heart',
        images: [
          'https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=300',
          'https://images.unsplash.com/photo-1460672503848-8981f73ee19c?w=300',
        ],
        feedbacks: [
          {
            doctor: 'Dr. Ronald Richards',
            avatar: 'https://i.pravatar.cc/150?u=ronald',
            description: 'Consistent heart rhythm with minor variations under stress. Sinus node function within expected range for age.',
          },
        ],
      },
      'Digestive System': {
        id: 'diag-3',
        title: 'Kidney Problem',
        iconKey: 'stethoscope',
        images: [
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=300',
          'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=300',
        ],
        feedbacks: [
          {
            doctor: 'Dr. Leslie Alexander',
            avatar: 'https://i.pravatar.cc/150?u=leslie',
            description: 'Kidney function is within optimal parameters. Minor metabolic fluctuations noted during peak activity cycles.',
          },
        ],
      },
      'Leg Stability': {
        id: 'diag-4',
        title: 'Knee Problem',
        iconKey: 'bone',
        images: [
          'https://images.unsplash.com/photo-1617042375876-a13e36734a02?w=300',
          'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300',
        ],
        feedbacks: [
          {
            doctor: 'Dr. Robert Fox',
            avatar: 'https://i.pravatar.cc/150?u=robert',
            description: 'Symmetry is maintained at 98%. Minor calcification noted in the left patellar region, requiring light physiotherapy.',
          },
        ],
      },
    },
  };
}
