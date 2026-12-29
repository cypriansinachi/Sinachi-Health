import { create } from 'zustand';

/**
 * Transient, stackable dialogs that don't deserve a URL (confirmations).
 * URL-addressable dialogs (application and provider details) live in nuqs
 * params instead; see lib/params.ts.
 */
export interface ConfirmModalProps {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'default' | 'danger';
  /** When set, the dialog collects a free-text reason and passes it to onConfirm. */
  reasonLabel?: string;
  reasonRequired?: boolean;
  onConfirm: (reason: string) => void;
}

export type ModalInstance = { id: string; type: 'CONFIRM_ACTION'; props: ConfirmModalProps };

interface ModalState {
  stack: ModalInstance[];
  openConfirm: (props: ConfirmModalProps) => string;
  closeModal: (id: string) => void;
  clearModals: () => void;
}

let modalSeq = 0;

export const useModalStore = create<ModalState>((set) => ({
  stack: [],
  openConfirm: (props) => {
    modalSeq += 1;
    const id = `confirm-${modalSeq}`;
    set((state) => ({ stack: [...state.stack, { id, type: 'CONFIRM_ACTION', props }] }));
    return id;
  },
  closeModal: (id) => set((state) => ({ stack: state.stack.filter((m) => m.id !== id) })),
  clearModals: () => set({ stack: [] }),
}));
