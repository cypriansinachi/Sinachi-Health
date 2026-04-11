"use client";

import { WarningCircle } from "@phosphor-icons/react";
import {
  Button,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@sinachi/ui";
import { useModalStore } from "@/store/modalStore";

export interface CancelAppointmentModalProps {
  instanceId: string;
  appointmentId?: string;
  providerName?: string;
}

export function CancelAppointmentModal({
  instanceId,
  providerName,
}: CancelAppointmentModalProps) {
  const closeModal = useModalStore((s) => s.closeModal);

  const handleConfirm = () => {
    closeModal(instanceId);
  };

  return (
    <DialogContent className="max-w-md border-border bg-surface shadow-premium sm:rounded-2xl">
      <div className="flex flex-col items-center px-1 pt-1 text-center">
        <div
          className="mb-5 flex size-16 items-center justify-center rounded-full bg-warning/15 text-warning ring-4 ring-warning/10"
          aria-hidden
        >
          <WarningCircle className="size-9" weight="fill" />
        </div>
        <DialogHeader className="w-full space-y-2 text-center sm:text-center">
          <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
            Cancel appointment
          </DialogTitle>
          <DialogDescription className="text-balance text-sm text-text-muted">
            Are you sure you want to cancel
            {providerName ? (
              <>
                {" "}
                your visit with{" "}
                <span className="font-semibold text-foreground">
                  {providerName}
                </span>
              </>
            ) : (
              " this appointment"
            )}
            ? This cannot be undone from here.
          </DialogDescription>
        </DialogHeader>
      </div>
      <div className="mt-6 flex flex-col gap-2.5">
        <Button
          type="button"
          variant="primary"
          className="h-12 w-full rounded-xl border-0 bg-error font-bold text-text-light shadow-sm hover:opacity-95"
          onClick={handleConfirm}
        >
          Yes, cancel appointment
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="h-12 w-full rounded-xl font-bold"
          onClick={() => closeModal(instanceId)}
        >
          Keep appointment
        </Button>
      </div>
    </DialogContent>
  );
}
