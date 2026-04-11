import { create } from 'zustand';

/**
 * Client-side Modal types (e.g. for the patient portal)
 */
export type ModalType =
  | 'BOOK_APPOINTMENT'
  | 'VIEW_MEDICAL_RECORDS'
  | 'EDIT_PROFILE'
  | 'CONFIRM_ACTION'
  | 'ERROR_MESSAGE'
  | 'APPOINTMENT_CANCEL_CONFIRM'
  | 'APPOINTMENT_SCHEDULE'
  | 'APPOINTMENT_PICK_DATE'
  | 'APPOINTMENT_PICK_TIME';

export interface ModalInstance {
  id: string;
  type: ModalType;
  props: Record<string, any>;
}

interface ModalState {
  stack: ModalInstance[];
  openModal: (type: ModalType, props?: Record<string, any>) => string;
  closeModal: (id: string) => void;
  closeTopModal: () => void;
  clearModals: () => void;
}

export const useModalStore = create<ModalState>((set) => ({
  stack: [],

  openModal: (type, props = {}) => {
    const id = `${type}-${Math.random().toString(36).substring(2, 9)}`;
    set((state) => ({
      stack: [...state.stack, { id, type, props }],
    }));
    return id;
  },

  closeModal: (id) => {
    set((state) => ({
      stack: state.stack.filter((m) => m.id !== id),
    }));
  },

  closeTopModal: () => {
    set((state) => ({
      stack: state.stack.slice(0, -1),
    }));
  },

  clearModals: () => set({ stack: [] }),
}));
