"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { ScrollArea } from "../scroll-area";
import { Text } from "../typography/typography";

export interface TimeWindow {
  label: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
}

const defaultWindows: TimeWindow[] = [
  { label: "Morning", startHour: 9, startMinute: 0, endHour: 12, endMinute: 0 },
  { label: "Afternoon", startHour: 14, startMinute: 0, endHour: 17, endMinute: 0 },
];

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatSlot(h: number, m: number) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function slotsForWindow(w: TimeWindow, stepMinutes: number): string[] {
  const out: string[] = [];
  let t = w.startHour * 60 + w.startMinute;
  const end = w.endHour * 60 + w.endMinute;
  while (t < end) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    out.push(formatSlot(h, m));
    t += stepMinutes;
  }
  return out;
}

export interface SinachiTimeSlotPickerProps {
  value?: string | null;
  onChange?: (slot: string) => void;
  /** e.g. 15 or 30 */
  stepMinutes?: number;
  windows?: TimeWindow[];
  className?: string;
  /** Shown under title */
  availabilitySummary?: string;
}

/**
 * Scrollable grid of discrete time slots (Radix ScrollArea).
 */
export function SinachiTimeSlotPicker({
  value,
  onChange,
  stepMinutes = 15,
  windows = defaultWindows,
  className,
  availabilitySummary,
}: SinachiTimeSlotPickerProps) {
  const sections = React.useMemo(
    () =>
      windows.map((w) => ({
        ...w,
        slots: slotsForWindow(w, stepMinutes),
      })),
    [windows, stepMinutes]
  );

  return (
    <div className={cn("space-y-3", className)}>
      {availabilitySummary ? (
        <Text variant="xs" className="text-text-muted">
          {availabilitySummary}
        </Text>
      ) : (
        <Text variant="xs" className="text-text-muted">
          {windows
            .map(
              (w) =>
                `${pad(w.startHour)}:${pad(w.startMinute)}–${pad(w.endHour)}:${pad(w.endMinute)}`
            )
            .join(" · ")}
        </Text>
      )}
      <ScrollArea className="h-[220px] rounded-xl border border-border/50 bg-muted/10 pr-2">
        <div className="space-y-4 p-2">
          {sections.map((sec) => (
            <div key={sec.label}>
              <Text
                as="span"
                variant="micro"
                className="mb-2 block font-bold uppercase tracking-wide text-text-muted"
              >
                {sec.label}
              </Text>
              <div className="flex flex-wrap gap-2">
                {sec.slots.map((slot) => {
                  const active = value === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onChange?.(slot)}
                      className={cn(
                        "min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all",
                        active
                          ? "border-brand-primary bg-brand-primary text-text-light shadow-sm"
                          : "border-border/60 bg-surface text-text-medium hover:border-brand-primary/40 hover:bg-brand-primary/5"
                      )}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
