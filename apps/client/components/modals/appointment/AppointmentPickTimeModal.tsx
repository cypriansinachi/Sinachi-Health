"use client";

import { useState } from "react";
import { Clock } from "@phosphor-icons/react";
import {
  Button,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  SinachiTimeSlotPicker,
} from "@sinachi/ui";
import { useModalStore } from "@/store/modalStore";

export interface AppointmentPickTimeModalProps {
  instanceId: string;
  providerName?: string;
}

export function AppointmentPickTimeModal({
  instanceId,
  providerName,
}: AppointmentPickTimeModalProps) {
  const closeModal = useModalStore((s) => s.closeModal);
  const [slot, setSlot] = useState<string | null>(null);

  return (
    <DialogContent className="max-w-md border-border bg-surface shadow-premium sm:rounded-2xl">
      <DialogHeader className="space-y-1 pr-10">
        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-brand-primary">
          <Clock className="size-6" weight="duotone" />
          Choose time
        </DialogTitle>
        <DialogDescription className="text-sm text-text-muted">
          {providerName ? (
            <>
              Available times with{" "}
              <span className="font-semibold text-foreground">
                {providerName}
              </span>
              .
            </>
          ) : (
            "Select a time that works for you."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <SinachiTimeSlotPicker
          value={slot}
          onChange={setSlot}
          availabilitySummary="Doctor is available · 9:00 AM – 12:00 PM · 2:00 PM – 5:00 PM"
        />

        <Button
          type="button"
          variant="primary"
          className="h-12 w-full rounded-xl font-bold shadow-sm"
          disabled={!slot}
          onClick={() => closeModal(instanceId)}
        >
          Request appointment
        </Button>
      </div>
    </DialogContent>
  );
}
