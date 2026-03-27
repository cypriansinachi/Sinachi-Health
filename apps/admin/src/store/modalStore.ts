import { create } from 'zustand';

import type { AdminModalType } from '../components/modals/config';

/**
 * Define all possible modal types in your application here.
 * This provides full type safety when opening modals.
 */
export type ModalType = AdminModalType;

/**
 * Each active modal in the stack needs a unique ID and its type/props.
 */
export interface ModalInstance {
  id: string;
  type: ModalType;
  props: Record<string, any>;
}

interface ModalState {
  // A stack of active modals (allows modals on modals)
  stack: ModalInstance[];
  
  /**
   * Open a new modal. If multiple are opened, they stack on top of each other.
   * @param type - The type of modal to open
   * @param props - Custom props to pass to the modal component
   */
  openModal: (type: ModalType, props?: Record<string, any>) => string;
  
  /**
   * Close a specific modal by its unique instance ID.
   */
  closeModal: (id: string) => void;
  
  /**
   * Close the top-most modal in the stack.
   */
  closeTopModal: () => void;
  
  /**
   * Close all active modals.
   */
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
