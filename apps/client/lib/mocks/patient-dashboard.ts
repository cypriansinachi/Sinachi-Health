import type { ElementType } from 'react';
import { Brain, Heart, Stethoscope, Bone } from '@phosphor-icons/react';

export interface Feedback {
  doctor: string;
  avatar: string;
  desc: string;
}

export interface DiagnosisDetail {
  title: string;
  icon: ElementType;
  feedbacks: Feedback[];
  images: string[];
}

export const patientDiagnosesMock: Record<string, DiagnosisDetail> = {
  'Brain Optimization': {
    title: 'Brain Problem',
    icon: Brain,
    images: [
      'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=300',
      'https://images.unsplash.com/photo-1544367567-0f239282009d?w=300',
    ],
    feedbacks: [
      {
        doctor: 'Dr. Sarah Connor',
        avatar: 'https://i.pravatar.cc/150?u=sarah',
        desc: 'Advanced neuro-imaging showing optimal cortical thickness with no significant deviations in the parietal lobe.',
      },
      {
        doctor: 'Dr. Michael Chen',
        avatar: 'https://i.pravatar.cc/150?u=michael',
        desc: 'Secondary analysis confirms high neural density. Suggesting 8 weeks of cognitive training for further optimization.',
      },
    ],
  },
  'Heart Rhythm': {
    title: 'Heart Problem',
    icon: Heart,
    images: [
      'https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=300',
      'https://images.unsplash.com/photo-1460672503848-8981f73ee19c?w=300',
    ],
    feedbacks: [
      {
        doctor: 'Dr. Ronald Richards',
        avatar: 'https://i.pravatar.cc/150?u=ronald',
        desc: 'Consistent heart rhythm with minor variations under stress. Sinus node function within expected range for age.',
      },
    ],
  },
  'Digestive System': {
    title: 'Kidney Problem',
    icon: Stethoscope,
    images: [
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=300',
      'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=300',
    ],
    feedbacks: [
      {
        doctor: 'Dr. Leslie Alexander',
        avatar: 'https://i.pravatar.cc/150?u=leslie',
        desc: 'Kidney function is within optimal parameters. Minor metabolic fluctuations noted during peak activity cycles.',
      },
    ],
  },
  'Leg Stability': {
    title: 'Knee Problem',
    icon: Bone,
    images: [
      'https://images.unsplash.com/photo-1617042375876-a13e36734a02?w=300',
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300',
    ],
    feedbacks: [
      {
        doctor: 'Dr. Robert Fox',
        avatar: 'https://i.pravatar.cc/150?u=robert',
        desc: 'Symmetry is maintained at 98%. Minor calcification noted in the left patellar region, requiring light physiotherapy.',
      },
    ],
  },
};
