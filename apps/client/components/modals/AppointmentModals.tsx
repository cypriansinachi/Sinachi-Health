"use client";

import {
  Box,
  Button,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  HStack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  VStack,
} from "@sinachi/ui";
import { useQueryState } from "nuqs";
import {
  ArrowSquareOut,
  Calendar,
  CalendarBlank,
  ChatCircle,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  NotePencil,
  Stethoscope,
  User,
  VideoCamera,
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

const consultationShell =
  "flex h-[min(100dvh,900px)] max-h-[calc(100dvh-1.5rem)] w-[min(100vw-1.5rem,1200px)] flex-col gap-0 overflow-hidden border-border bg-surface p-0 shadow-premium sm:max-h-[calc(100dvh-2.5rem)] sm:rounded-2xl";

/**
 * 2. Consultation details — large tabbed modal (screen-style)
 */
export function ViewAppointmentModal({
  appointmentId,
  patientId,
}: {
  appointmentId: string;
  patientId?: string | null;
}) {
  const [_, setModal] = useQueryState("appointment");

  return (
    <DialogContent
      className={`left-1/2 top-1/2 z-50 max-w-none translate-x-[-50%] translate-y-[-50%] gap-0 ${consultationShell}`}
    >
      <div className="shrink-0 border-b border-border/50 bg-linear-to-br from-brand-primary/12 via-surface to-brand-secondary/15 px-4 pb-4 pt-5 pr-14 sm:px-6 sm:pb-5 sm:pt-6">
        <HStack align="start" justify="between" gap={4} className="w-full">
          <VStack gap={1.5} align="start" className="min-w-0 flex-1">
            <Text
              as="span"
              variant="xs"
              className="font-bold uppercase tracking-widest text-brand-primary"
            >
              Consultation · {appointmentId}
              {patientId ? ` · Patient ${patientId}` : ""}
            </Text>
            <DialogTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Medical consultation
            </DialogTitle>
            <DialogDescription className="sr-only">
              Consultation details, schedule, clinical notes, and documents for
              this appointment.
            </DialogDescription>
            <HStack gap={2} align="center" className="mt-1">
              <span className="h-2 w-2 shrink-0 rounded-full bg-success" />
              <Text as="span" variant="xs" className="font-semibold text-text-muted">
                Confirmed · In-person & video eligible
              </Text>
            </HStack>
          </VStack>
          <Box className="hidden shrink-0 rounded-2xl border border-border/50 bg-surface/90 p-3 shadow-sm sm:block">
            <CalendarBlank
              size={28}
              weight="duotone"
              className="text-brand-primary"
            />
          </Box>
        </HStack>
      </div>

      <Tabs defaultValue="overview" className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-border/40 px-3 pt-3 sm:px-5">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-border/40 bg-muted/30 p-1.5">
            <TabsTrigger
              value="overview"
              className="rounded-lg px-3 py-2 text-xs font-semibold data-[state=active]:shadow-sm sm:px-4 sm:text-sm"
            >
              <User size={16} weight="bold" className="mr-1.5 opacity-70" />
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="schedule"
              className="rounded-lg px-3 py-2 text-xs font-semibold data-[state=active]:shadow-sm sm:px-4 sm:text-sm"
            >
              <Clock size={16} weight="bold" className="mr-1.5 opacity-70" />
              Schedule
            </TabsTrigger>
            <TabsTrigger
              value="notes"
              className="rounded-lg px-3 py-2 text-xs font-semibold data-[state=active]:shadow-sm sm:px-4 sm:text-sm"
            >
              <NotePencil
                size={16}
                weight="bold"
                className="mr-1.5 opacity-70"
              />
              Notes
            </TabsTrigger>
            <TabsTrigger
              value="documents"
              className="rounded-lg px-3 py-2 text-xs font-semibold data-[state=active]:shadow-sm sm:px-4 sm:text-sm"
            >
              <FileText
                size={16}
                weight="bold"
                className="mr-1.5 opacity-70"
              />
              Documents
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-5 sm:py-5">
          <TabsContent value="overview" className="m-0 outline-none">
            <VStack gap={5} align="stretch" className="max-w-3xl">
              <div className="grid gap-4 sm:grid-cols-2">
                <Box className="rounded-2xl border border-border/50 bg-muted/20 p-4">
                  <Text
                    as="span"
                    variant="xs"
                    className="font-bold uppercase tracking-wide text-text-muted"
                  >
                    Specialist
                  </Text>
                  <HStack gap={3} align="center" className="mt-3">
                    <Box className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
                      <Stethoscope size={22} weight="duotone" />
                    </Box>
                    <VStack gap={0.5} align="start" className="min-w-0">
                      <Text variant="sm" className="font-bold text-foreground">
                        Dr. Sarah Connor
                      </Text>
                      <Text variant="xs" className="text-text-muted">
                        Neurology
                      </Text>
                    </VStack>
                  </HStack>
                </Box>
                <Box className="rounded-2xl border border-border/50 bg-muted/20 p-4">
                  <Text
                    as="span"
                    variant="xs"
                    className="font-bold uppercase tracking-wide text-text-muted"
                  >
                    Facility
                  </Text>
                  <HStack gap={3} align="center" className="mt-3">
                    <Box className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-secondary/25 text-brand-primary">
                      <MapPin size={22} weight="duotone" />
                    </Box>
                    <VStack gap={0.5} align="start" className="min-w-0">
                      <Text variant="sm" className="font-bold text-foreground">
                        Sinachi Hub #4
                      </Text>
                      <Text variant="xs" className="text-text-muted">
                        Lagos Medical District
                      </Text>
                    </VStack>
                  </HStack>
                </Box>
              </div>
              <Box className="rounded-2xl border border-border/50 bg-surface p-4">
                <Text variant="sm" className="font-semibold text-foreground">
                  Reason for visit
                </Text>
                <Text variant="sm" className="mt-2 leading-relaxed text-text-medium">
                  Follow-up on recent labs, medication review, and assessment of
                  ongoing symptoms. Please bring prior imaging if available.
                </Text>
              </Box>
            </VStack>
          </TabsContent>

          <TabsContent value="schedule" className="m-0 outline-none">
            <VStack gap={4} align="stretch" className="max-w-2xl">
              <Box className="rounded-2xl border border-border/50 bg-muted/20 p-5">
                <HStack gap={4} align="center" justify="between" className="flex-wrap">
                  <HStack gap={3} align="center" className="min-w-0">
                    <Clock
                      size={22}
                      weight="duotone"
                      className="shrink-0 text-brand-primary"
                    />
                    <VStack gap={0.5} align="start">
                      <Text variant="sm" className="font-bold text-foreground">
                        Monday, March 30th
                      </Text>
                      <Text variant="xs" className="text-text-muted">
                        10:30 AM · WAT · 30 min slot
                      </Text>
                    </VStack>
                  </HStack>
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0 gap-2 rounded-xl font-semibold"
                  >
                    Add to calendar
                    <ArrowSquareOut size={14} weight="bold" />
                  </Button>
                </HStack>
              </Box>
              <Text variant="xs" className="text-text-muted">
                Reschedule or cancel from the actions below. Changes may require
                provider confirmation.
              </Text>
            </VStack>
          </TabsContent>

          <TabsContent value="notes" className="m-0 outline-none">
            <VStack gap={3} align="stretch" className="max-w-3xl">
              <Box className="rounded-2xl border border-dashed border-border/60 bg-muted/15 p-5">
                <HStack gap={2} align="center" className="text-text-muted">
                  <NotePencil size={18} weight="bold" />
                  <Text variant="sm" className="font-semibold">
                    Clinical notes
                  </Text>
                </HStack>
                <Text variant="sm" className="mt-3 leading-relaxed text-text-medium">
                  No clinical notes have been posted for this visit yet. After
                  your consultation, summaries and instructions will appear here
                  when released by your care team.
                </Text>
              </Box>
            </VStack>
          </TabsContent>

          <TabsContent value="documents" className="m-0 outline-none">
            <VStack gap={3} align="stretch" className="max-w-3xl">
              <HStack
                gap={3}
                align="center"
                justify="between"
                className="rounded-xl border border-border/50 bg-muted/20 px-4 py-3"
              >
                <HStack gap={2} align="center" className="min-w-0">
                  <FileText
                    size={20}
                    weight="duotone"
                    className="shrink-0 text-brand-primary"
                  />
                  <Text variant="sm" className="truncate font-semibold text-foreground">
                    Lab results — March 2025.pdf
                  </Text>
                </HStack>
                <Button size="sm" variant="ghost" className="shrink-0 font-semibold">
                  View
                </Button>
              </HStack>
              <HStack
                gap={3}
                align="center"
                justify="between"
                className="rounded-xl border border-border/50 bg-muted/20 px-4 py-3"
              >
                <HStack gap={2} align="center" className="min-w-0">
                  <FileText
                    size={20}
                    weight="duotone"
                    className="shrink-0 text-brand-primary"
                  />
                  <Text variant="sm" className="truncate font-semibold text-foreground">
                    Referral letter.pdf
                  </Text>
                </HStack>
                <Button size="sm" variant="ghost" className="shrink-0 font-semibold">
                  View
                </Button>
              </HStack>
            </VStack>
          </TabsContent>
        </div>
      </Tabs>

      <div className="shrink-0 border-t border-border/50 bg-surface/95 px-3 py-3 backdrop-blur-sm sm:px-5 sm:py-4">
        <HStack gap={2} className="w-full flex-col sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 rounded-xl font-semibold sm:w-auto"
            onClick={() => setModal(null)}
          >
            Close
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 rounded-xl font-semibold sm:w-auto"
            onClick={() => setModal(null)}
          >
            Reschedule
          </Button>
          <Button
            type="button"
            variant="primary"
            className="w-full gap-2 rounded-xl font-semibold sm:w-auto"
          >
            <VideoCamera size={18} weight="bold" />
            Join video call
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full gap-2 rounded-xl font-semibold sm:w-auto sm:ml-0"
          >
            <ChatCircle size={18} weight="bold" />
            Message clinic
          </Button>
        </HStack>
      </div>
    </DialogContent>
  );
}

