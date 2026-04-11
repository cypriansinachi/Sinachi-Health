"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ArrowLeft, CalendarBlank, Clock } from "@phosphor-icons/react";
import {
  Button,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  SinachiCalendar,
  SinachiTimeSlotPicker,
  Text,
  cn,
  type DateRange,
} from "@sinachi/ui";
import { useModalStore } from "@/store/modalStore";

export interface AppointmentScheduleModalProps {
  instanceId: string;
  appointmentId?: string;
  providerName?: string;
}

type CalendarMode = "single" | "range";

export function AppointmentScheduleModal({
  instanceId,
  providerName,
}: AppointmentScheduleModalProps) {
  const closeModal = useModalStore((s) => s.closeModal);
  const [step, setStep] = useState<"date" | "time">("date");
  const [calendarMode, setCalendarMode] = useState<CalendarMode>("single");
  const [singleDate, setSingleDate] = useState<Date | undefined>();
  const [range, setRange] = useState<DateRange | undefined>();
  const [slot, setSlot] = useState<string | null>(null);

  const dateSummary = (() => {
    if (calendarMode === "single" && singleDate) {
      return format(singleDate, "EEEE, MMM d, yyyy");
    }
    if (calendarMode === "range" && range?.from) {
      const end = range.to ?? range.from;
      return `${format(range.from, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
    }
    return null;
  })();

  const canContinueDate =
    calendarMode === "single"
      ? Boolean(singleDate)
      : Boolean(range?.from && range?.to);

  const handleConfirmTime = () => {
    closeModal(instanceId);
  };

  const resetMode = (mode: CalendarMode) => {
    setCalendarMode(mode);
    setSingleDate(undefined);
    setRange(undefined);
  };

  return (
    <DialogContent className="max-w-lg border-border bg-surface shadow-premium sm:rounded-2xl">
      <DialogHeader className="space-y-1 pr-10">
        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-brand-primary">
          {step === "date" ? (
            <>
              <CalendarBlank className="size-6" weight="duotone" />
              Pick a date
            </>
          ) : (
            <>
              <Clock className="size-6" weight="duotone" />
              Choose time
            </>
          )}
        </DialogTitle>
        <DialogDescription className="text-sm text-text-muted">
          {step === "date"
            ? "Select one day or a range, then continue to available times."
            : `Choose a slot${providerName ? ` with ${providerName}` : ""}.`}
        </DialogDescription>
      </DialogHeader>

      {step === "date" ? (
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
            disabled={!canContinueDate}
            onClick={() => {
              setSlot(null);
              setStep("time");
            }}
          >
            Continue to time
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setStep("date")}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:underline"
          >
            <ArrowLeft className="size-4" weight="bold" />
            Back to calendar
          </button>

          {dateSummary ? (
            <div className="rounded-xl border border-brand-primary/20 bg-brand-primary/5 px-4 py-3">
              <Text variant="micro" className="font-bold uppercase tracking-wide text-text-muted">
                Selected
              </Text>
              <Text variant="sm" className="mt-0.5 font-semibold text-foreground">
                {dateSummary}
              </Text>
            </div>
          ) : null}

          <div>
            <Text variant="xs" className="mb-1 font-semibold text-foreground">
              Doctor is available
            </Text>
            <SinachiTimeSlotPicker
              value={slot}
              onChange={setSlot}
              availabilitySummary="Typical windows: 9:00 AM – 12:00 PM · 2:00 PM – 5:00 PM"
            />
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <Button
              type="button"
              variant="primary"
              className="h-12 w-full rounded-xl font-bold shadow-sm"
              disabled={!slot}
              onClick={handleConfirmTime}
            >
              Request new time
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-10 w-full rounded-xl font-semibold text-text-muted"
              onClick={() => closeModal(instanceId)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </DialogContent>
  );
}
