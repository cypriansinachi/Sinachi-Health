"use client";

import { useState } from "react";
import { CalendarBlank } from "@phosphor-icons/react";
import {
  Button,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  SinachiCalendar,
  cn,
  type DateRange,
} from "@sinachi/ui";
import { useModalStore } from "@/store/modalStore";

export interface AppointmentPickDateModalProps {
  instanceId: string;
}

type CalendarMode = "single" | "range";

export function AppointmentPickDateModal({
  instanceId,
}: AppointmentPickDateModalProps) {
  const closeModal = useModalStore((s) => s.closeModal);
  const [calendarMode, setCalendarMode] = useState<CalendarMode>("single");
  const [singleDate, setSingleDate] = useState<Date | undefined>();
  const [range, setRange] = useState<DateRange | undefined>();

  const resetMode = (mode: CalendarMode) => {
    setCalendarMode(mode);
    setSingleDate(undefined);
    setRange(undefined);
  };

  const canDone =
    calendarMode === "single"
      ? Boolean(singleDate)
      : Boolean(range?.from && range?.to);

  return (
    <DialogContent className="max-w-md border-border bg-surface shadow-premium sm:rounded-2xl">
      <DialogHeader className="space-y-1 pr-10">
        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-brand-primary">
          <CalendarBlank className="size-6" weight="duotone" />
          Choose date
        </DialogTitle>
        <DialogDescription className="text-sm text-text-muted">
          Pick a single day or a range. You can change mode anytime.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <div
          className="flex rounded-xl border border-border/60 bg-muted/15 p-0.5"
          role="group"
          aria-label="Selection mode"
        >
          <button
            type="button"
            onClick={() => resetMode("single")}
            className={cn(
              "flex-1 rounded-[10px] py-2 text-xs font-bold transition-colors",
              calendarMode === "single"
                ? "bg-surface text-brand-primary shadow-sm"
                : "text-text-muted hover:text-foreground"
            )}
          >
            Single day
          </button>
          <button
            type="button"
            onClick={() => resetMode("range")}
            className={cn(
              "flex-1 rounded-[10px] py-2 text-xs font-bold transition-colors",
              calendarMode === "range"
                ? "bg-surface text-brand-primary shadow-sm"
                : "text-text-muted hover:text-foreground"
            )}
          >
            Date range
          </button>
        </div>

        {calendarMode === "single" ? (
          <SinachiCalendar
            key="single"
            mode="single"
            selected={singleDate}
            onSelect={setSingleDate}
          />
        ) : (
          <SinachiCalendar
            key="range"
            mode="range"
            selected={range}
            onSelect={setRange}
          />
        )}

        <Button
          type="button"
          variant="primary"
          className="h-11 w-full rounded-xl font-bold"
          disabled={!canDone}
          onClick={() => closeModal(instanceId)}
        >
          Done
        </Button>
      </div>
    </DialogContent>
  );
}
