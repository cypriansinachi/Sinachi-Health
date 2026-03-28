import { DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@sinachi/ui";
import { Gear, User, Shield } from "@phosphor-icons/react";

/**
 * 🎯 Feature: User Management Modals
 * --------------------------------
 * Instead of dozens of tiny files, we group all User-related modals 
 * in this single maintenance point. 
 */

/**
 * 1. User Settings Modal
 */
export function UserSettingsModal({ userId }: { userId?: string }) {
  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Gear className="w-5 h-5" /> 
          Account Settings {userId ? `(ID: ${userId})` : ''}
        </DialogTitle>
        <DialogDescription>
          Customize your dashboard experience and profile visibility.
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6">
        <div className="p-4 border rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 flex flex-col gap-2">
           <User className="w-5 h-5 text-teal-600" />
           <p className="font-bold">Profile Details</p>
           <p className="text-sm opacity-60">Update your avatar and bio.</p>
        </div>
        <div className="p-4 border rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 flex flex-col gap-2">
           <Shield className="w-5 h-5 text-purple-600" />
           <p className="font-bold">Security</p>
           <p className="text-sm opacity-60">Two-factor authentication and passwords.</p>
        </div>
      </div>
    </DialogContent>
  );
}

/**
 * 2. Edit User Modal (Admin view)
 */
export function EditUserModal({ id }: { id: string }) {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit User Profile (ID: {id})</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4 py-4">
        <div className="space-y-1">
          <label className="text-sm font-bold opacity-60 tracking-wider uppercase">Full Name</label>
          <input className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl p-3" defaultValue="John Doe" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-bold opacity-60 tracking-wider uppercase">Email Address</label>
          <input className="w-full bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl p-3" defaultValue="john@sinachi.com" />
        </div>
      </div>
    </DialogContent>
  );
}
