import { create } from 'zustand';

/**
 * Client-side modal types (transient stack; URL-driven modals live in ModalManager).
 */
export type ModalType =
  | 'CONFIRM_ACTION'
  | 'ERROR_MESSAGE'
  | 'APPOINTMENT_CANCEL_CONFIRM'
  | 'APPOINTMENT_SCHEDULE'
  | 'APPOINTMENT_PICK_DATE'
  | 'APPOINTMENT_PICK_TIME'
  | 'APPOINTMENT_JOIN';

export interface ModalInstance {
  id: string;
  type: ModalType;
  props: Record<string, unknown>;
}

interface ModalState {
  stack: ModalInstance[];
  openModal: (type: ModalType, props?: Record<string, unknown>) => string;
  closeModal: (id: string) => void;
  closeTopModal: () => void;
  clearModals: () => void;
}

let modalCount = 0;

export const useModalStore = create<ModalState>((set) => ({
  stack: [],

  openModal: (type, props = {}) => {
    modalCount += 1;
    const id = `${type}-${modalCount}`;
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
