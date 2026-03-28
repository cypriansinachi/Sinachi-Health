"use client";

import { Button, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@sinachi/ui";
import { useQueryState } from 'nuqs';
import {
  Calendar,
  Clock,
  CreditCard,
  MapPin,
  ArrowSquareOut,
  Stethoscope
} from "@phosphor-icons/react";

/**
 * 🎯 Feature: Appointment Modals
 * ----------------------------
 * Grouping related modals for better scalability.
 */

/**
 * 1. Booking Flow Modal
 */
export function BookAppointmentModal() {
  const [_, setModal] = useQueryState('appointment');

  return (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-600" />
          Schedule Visit
        </DialogTitle>
        <DialogDescription>
          Find an available specialist and secure your slot instantly.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4 py-8">
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-border/10">
          <Clock className="w-5 h-5 opacity-40" />
          <div className="flex-1">
            <p className="text-sm font-bold">Standard Consultation</p>
            <p className="text-xs opacity-50">30 minute medical session</p>
          </div>
          <p className="font-bold text-teal-600">$45.00</p>
        </div>
      </div>

      <div className="flex justify-between items-center mt-6">
        <button
          onClick={() => setModal(null)}
          className="text-zinc-500 hover:text-red-500 text-sm font-semibold transition-colors"
        >
          Cancel
        </button>
        <button className="px-8 py-3 bg-teal-600 text-white rounded-2xl font-bold font-heading shadow-xl shadow-teal-500/10 hover:bg-teal-700 transition-all flex items-center gap-2">
          <CreditCard className="w-4 h-4" />
          Pay & Confirm
        </button>
      </div>
    </DialogContent>
  );
}

/**
 * 2. View Appointment Details (Premium UI)
 */
export function ViewAppointmentModal({ 
  appointmentId, 
  patientId 
}: { 
  appointmentId: string;
  patientId?: string | null;
}) {
  const [_, setModal] = useQueryState('appointment');

  return (
    <DialogContent className="max-w-xl overflow-hidden p-0 rounded-3xl border-none bg-white/50 backdrop-blur-3xl dark:bg-zinc-900/50">
      {/* Top Header Section with Color Accent */}
      <div className="bg-gradient-to-br from-teal-500/10 to-purple-500/10 p-8 border-b border-white/10">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
              Appointment ID: {appointmentId} {patientId ? `• Patient: ${patientId}` : ''}
            </span>
            <DialogTitle className="text-3xl font-black tracking-tighter">Medical Consultation</DialogTitle>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-xs font-bold opacity-60">Status: Confirmed</span>
            </div>
          </div>
          <div className="p-4 bg-white dark:bg-zinc-800 rounded-2xl shadow-premium border border-white/20">
            <Calendar className="w-6 h-6 text-teal-600" />
          </div>
        </div>
      </div>

      <div className="p-8 flex flex-col gap-8">
        {/* Patient & Doctor Context */}
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Specialist</label>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-teal-600" />
              </div>
              <div>
                <p className="text-sm font-bold">Dr. Sarah Connor</p>
                <p className="text-[10px] opacity-60 font-medium font-heading uppercase">Neurologist</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Facility</label>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-bold">Sinachi Hub #4</p>
                <p className="text-[10px] opacity-60 font-medium font-heading uppercase">Lagos Medical District</p>
              </div>
            </div>
          </div>
        </div>

        {/* Schedule Details Card */}
        <div className="bg-zinc-50/50 dark:bg-zinc-800/30 rounded-[2rem] p-6 border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Clock className="w-5 h-5 text-zinc-400" />
              <div>
                <p className="text-sm font-bold">Monday, March 30th</p>
                <p className="text-xs text-zinc-500">Starts at 10:30 AM (WAT)</p>
              </div>
            </div>
            <Button size="sm" variant="outline" className="rounded-xl font-bold gap-2">
              Add to Calendar
              <ArrowSquareOut size={12} />
            </Button>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            className="flex-1 px-6 py-4 rounded-2xl bg-teal-600 text-white font-black text-sm shadow-premium hover:bg-teal-700 transition-all"
          >
            Join Video Call
          </button>
          <button
            onClick={() => setModal(null)}
            className="flex-1 px-6 py-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold text-sm hover:scale-[0.98] transition-all"
          >
            Reschedule
          </button>
        </div>
      </div>
    </DialogContent>
  );
}

