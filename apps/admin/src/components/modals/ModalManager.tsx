"use client";

import { useEffect, useState } from 'react';
import { useQueryState } from 'nuqs';
import { useModalStore } from '../../store/modalStore';
import { Dialog } from '@sinachi/ui'; 

// Import Feature-Grouped Modals
import * as UserModals from './UserModals';
import { adminModalParsers } from './config';

/**
 * 🏛️ The Architect's Admin Modal Manager (Advanced)
 * -----------------------------------------------
 * Handles both Semantic URLs (?user=...) and Transitive UI Stack (Zustand).
 */
export function ModalManager() {
  const [mounted, setMounted] = useState(false);
  
  // 1. Semantic URL States (Deep-linking by Feature Domain)
  const [userId, setUser] = useQueryState('user', adminModalParsers.user);
  const [itemId, setItem] = useQueryState('item', adminModalParsers.item);
  const [view, setView] = useQueryState('view', adminModalParsers.view);
  
  // 2. Transitive State (Zustand)
  const { stack, closeModal } = useModalStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <>
      {/* 🚀 Semantic Feature: User Settings & Profile */}
      {(userId || view === 'settings') && (
        <Dialog open={true} onOpenChange={() => { setUser(null); setView(null); }}>
           <UserModals.UserSettingsModal userId={userId || undefined} />
        </Dialog>
      )}

      {/* 🚀 Semantic Feature: User Editing */}
      {(userId && view === 'edit') && (
        <Dialog open={true} onOpenChange={() => { setUser(null); setView(null); }}>
           <UserModals.EditUserModal id={userId} />
        </Dialog>
      )}

      {/* 🚀 Semantic Feature: Generic / Workspace Item */}
      {itemId && (
        <Dialog open={true} onOpenChange={() => setItem(null)}>
           <div className="p-20 border-2 rounded-2xl bg-zinc-50 dark:bg-zinc-800 text-center font-black">
             Workspace Item: #{itemId}
           </div>
        </Dialog>
      )}

      {/* 🚀 Stacked Transitive Modals (Zustand) */}
      {stack.map((instance) => (
        <Dialog 
          key={instance.id}
          open={true} 
          onOpenChange={() => closeModal(instance.id)}
        >
          <ModalResolver instance={instance} />
        </Dialog>
      ))}
    </>
  );
}

/**
 * Resolver for Transitive UI Stack
 */
function ModalResolver({ instance }: { instance: any }) {
  const { type, props } = instance;

  switch (type) {
    case 'CONFIRM_ACTION':
      return <div className="p-10 border border-zinc-200 rounded-xl bg-white dark:bg-zinc-900 shadow-xl">{props.title || 'Confirm?'}</div>;

    case 'ERROR_MESSAGE':
      return <div className="p-10 border-red-500 border rounded-xl bg-red-50 text-red-600">Admin Error: {props.message}</div>;

    default:
      console.warn(`[Admin-ModalResolver] No UI found in stack for type: ${type}`);
      return null;
  }
}
