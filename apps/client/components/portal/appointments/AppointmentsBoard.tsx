'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useModalStore } from '@/store/modalStore';
import {
  Brain,
  Clock,
  DotsThreeVertical,
  List,
  Paperclip,
  SquaresFour,
  Phone,
  ChatCircle,
  ArrowsClockwise,
  Trash,
  FileText,
  Stethoscope,
} from '@phosphor-icons/react';
import {
  Box,
  Button,
  DateSelect,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Heading,
  HStack,
  Text,
  VStack,
  Grid,
  cn,
} from '@sinachi/ui';
import type { AppointmentBoardCard, AppointmentBoardColumn } from '@/lib/mocks/appointments-board';

type BoardMode = 'patient' | 'doctor';

interface AppointmentsBoardProps {
  mode: BoardMode;
  columns: AppointmentBoardColumn[];
}

export function AppointmentsBoard({ mode, columns }: AppointmentsBoardProps) {
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [listStatusFilter, setListStatusFilter] = useState<'all' | string>('all');
  const openModal = useModalStore((s) => s.openModal);

  const openPatientCancel = (card: AppointmentBoardCard) => {
    openModal('APPOINTMENT_CANCEL_CONFIRM', {
      appointmentId: card.id,
      providerName: card.primaryName,
    });
  };

  const openPatientSchedule = (card: AppointmentBoardCard) => {
    openModal('APPOINTMENT_SCHEDULE', {
      appointmentId: card.id,
      providerName: card.primaryName,
    });
  };

  const title =
    mode === 'patient' ? 'My appointments' : 'Patients schedule';

  const footerPrimaryLabel =
    mode === 'patient' ? 'Healthcare provider' : 'Patient';

  const listFilterOptions = [
    { id: 'all', label: 'All' },
    ...columns.map((c) => ({ id: c.id, label: c.title })),
  ];

  const listColumns =
    listStatusFilter === 'all'
      ? columns
      : columns.filter((c) => c.id === listStatusFilter);

  return (
    <VStack gap={6} className="w-full pb-6">
      <HStack
        align="center"
        justify="between"
        className="flex-wrap gap-4"
      >
        <Heading size="4" as="h1" className="font-bold tracking-tight text-foreground">
          {title}
        </Heading>
        <HStack gap={2} align="center" className="flex-wrap">
          <HStack
            gap={0}
            className="rounded-xl border border-border/60 bg-surface/80 p-0.5"
          >
            <Button
              type="button"
              variant={view === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              className={cn(
                'h-9 px-3 rounded-lg gap-2',
                view === 'list' && 'bg-brand-primary/10 text-brand-primary'
              )}
              onClick={() => setView('list')}
            >
              <List size={18} weight="bold" />
              <Text as="span" variant="xs" className="font-semibold text-inherit">
                List
              </Text>
            </Button>
            <Button
              type="button"
              variant={view === 'kanban' ? 'secondary' : 'ghost'}
              size="sm"
              className={cn(
                'h-9 px-3 rounded-lg gap-2',
                view === 'kanban' && 'bg-brand-primary/10 text-brand-primary'
              )}
              onClick={() => setView('kanban')}
            >
              <SquaresFour size={18} weight="bold" />
              <Text as="span" variant="xs" className="font-semibold text-inherit">
                Board
              </Text>
            </Button>
          </HStack>
          <DateSelect />
        </HStack>
      </HStack>

      {view === 'kanban' ? (
        <Grid
          cols={{ initial: 1, lg: 3 }}
          gap={{ initial: 4, lg: 5 }}
          className="w-full items-start"
        >
          {columns.map((col) => (
            <VStack key={col.id} gap={3} className="min-w-0 w-full">
              <HStack
                align="center"
                justify="between"
                px={3}
                py={2.5}
                className={cn(
                  'rounded-xl border w-full',
                  col.headerClassName
                )}
              >
                <Text as="span" variant="sm" className="font-bold text-inherit">
                  {col.title}{' '}
                  <Text as="span" variant="xs" className="font-semibold opacity-80">
                    ({String(col.count).padStart(2, '0')})
                  </Text>
                </Text>
                <Button variant="ghost" size="none" className="p-1 h-8 w-8 rounded-lg">
                  <DotsThreeVertical size={18} className="opacity-50" />
                </Button>
              </HStack>
              <VStack gap={3}>
                {col.cards.map((card) => (
                  <AppointmentCard
                    key={card.id}
                    card={card}
                    mode={mode}
                    onPatientCancel={
                      mode === 'patient'
                        ? () => openPatientCancel(card)
                        : undefined
                    }
                    onPatientReschedule={
                      mode === 'patient'
                        ? () => openPatientSchedule(card)
                        : undefined
                    }
                  />
                ))}
              </VStack>
            </VStack>
          ))}
        </Grid>
      ) : (
        <VStack gap={3} className="w-full">
          <HStack gap={1.5} className="flex-wrap">
            {listFilterOptions.map((opt) => (
              <Button
                key={opt.id}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setListStatusFilter(opt.id)}
                className={cn(
                  'h-9 px-3.5 rounded-lg',
                  listStatusFilter === opt.id
                    ? 'bg-surface border border-border/60 text-foreground shadow-sm'
                    : 'text-text-muted hover:text-foreground'
                )}
              >
                <Text as="span" variant="sm" className="font-semibold text-inherit">
                  {opt.label}
                </Text>
              </Button>
            ))}
          </HStack>
          <AppointmentsListTable
            columns={listColumns}
            footerPrimaryLabel={footerPrimaryLabel}
            mode={mode}
            onPatientCancel={
              mode === 'patient' ? openPatientCancel : undefined
            }
            onPatientReschedule={
              mode === 'patient' ? openPatientSchedule : undefined
            }
          />
        </VStack>
      )}
    </VStack>
  );
}

function AppointmentCard({
  card,
  mode,
  onPatientCancel,
  onPatientReschedule,
}: {
  card: AppointmentBoardCard;
  mode: BoardMode;
  onPatientCancel?: () => void;
  onPatientReschedule?: () => void;
}) {
  const fileLabel =
    card.fileCount === 1 ? '1 file' : `${card.fileCount} files`;

  return (
    <Box
      p={3.5}
      className="rounded-2xl border border-border/50 bg-surface shadow-sm hover:shadow-md transition-shadow"
    >
      <HStack align="start" justify="between" className="mb-2 gap-2">
        <HStack align="start" gap={2.5} className="min-w-0 flex-1">
          <Box className="shrink-0 mt-0.5 w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            {mode === 'doctor' ? (
              <Stethoscope size={22} weight="duotone" />
            ) : (
              <Brain size={22} weight="duotone" />
            )}
          </Box>
          <VStack gap={1.5} className="min-w-0">
            <Text variant="sm" className="font-bold text-foreground leading-snug line-clamp-2">
              {card.title}
            </Text>
            {card.visitType || card.appointmentStatus ? (
              <HStack gap={1.5} className="flex-wrap">
                {card.visitType ? (
                  <span className="inline-flex items-center rounded-md bg-brand-secondary/25 px-2 py-0.5 text-xs font-semibold text-brand-primary">
                    {card.visitType}
                  </span>
                ) : null}
                {card.appointmentStatus ? (
                  <span className="inline-flex items-center rounded-md border border-brand-primary/20 bg-brand-primary/8 px-2 py-0.5 text-xs font-semibold text-brand-primary">
                    {card.appointmentStatus}
                  </span>
                ) : null}
              </HStack>
            ) : null}
          </VStack>
        </HStack>
        {mode === 'patient' ? (
          <AppointmentActionsMenu
            card={card}
            onCancel={onPatientCancel}
            onReschedule={onPatientReschedule}
          />
        ) : null}
      </HStack>

      <Text variant="xs" className="text-text-medium leading-relaxed line-clamp-2 mb-2.5">
        {card.description}
      </Text>

      {mode === 'patient' && card.prepNote ? (
        <Box className="mb-2.5 rounded-xl border border-border/50 bg-muted/25 px-3 py-2">
          <Text variant="xs" className="text-text-medium leading-relaxed">
            <Text as="span" variant="xs" className="font-semibold text-foreground">
              Before you go:{' '}
            </Text>
            {card.prepNote}
          </Text>
        </Box>
      ) : null}

      <HStack
        align="center"
        justify="between"
        gap={2}
        className="mb-2.5 min-h-6 flex-wrap sm:flex-nowrap"
      >
        <HStack gap={1.5} className="min-w-0 text-text-medium shrink-0">
          <Paperclip size={16} className="shrink-0 text-text-muted" aria-hidden />
          <Text as="span" variant="xs" className="font-medium">
            {fileLabel}
          </Text>
        </HStack>
        {card.meetingUrl ? (
          <a
            href={card.meetingUrl}
            className="min-w-0 max-w-full truncate text-left text-xs font-semibold text-brand-primary underline underline-offset-2 decoration-brand-primary/40 hover:text-brand-primary-hover hover:decoration-brand-primary sm:max-w-[55%]"
            target="_blank"
            rel="noopener noreferrer"
            title={card.meetingUrl}
          >
            {card.meetingUrl.replace(/^https?:\/\//, '')}
          </a>
        ) : null}
      </HStack>

      <HStack align="center" justify="between" gap={2} className="border-t border-border/40 pt-3">
        <HStack gap={2.5} className="min-w-0 flex-1">
          <Box className="relative w-9 h-9 rounded-full overflow-hidden border border-border/40 shrink-0">
            <Image
              src={card.avatarUrl}
              alt=""
              fill
              className="object-cover"
              sizes="36px"
            />
          </Box>
          <VStack gap={0.5} className="min-w-0">
            <Text variant="sm" className="font-semibold text-foreground truncate">
              {card.primaryName}
            </Text>
            {card.subtitle ? (
              <Text
                as="span"
                variant="xs"
                className="block truncate text-text-muted"
              >
                {card.subtitle}
              </Text>
            ) : null}
          </VStack>
        </HStack>
        <HStack gap={1.5} className="shrink-0 text-text-medium">
          <Clock size={16} className="text-text-muted shrink-0" aria-hidden />
          <Text as="span" variant="xs" className="font-semibold whitespace-nowrap text-right">
            {card.timeLabel}
          </Text>
        </HStack>
      </HStack>
    </Box>
  );
}

function AppointmentActionsMenu({
  card,
  align = 'end',
  onCancel,
  onReschedule,
}: {
  card: AppointmentBoardCard;
  align?: 'start' | 'center' | 'end';
  onCancel?: () => void;
  onReschedule?: () => void;
}) {
  const joinReady = Boolean(card.joinCallEnabled && card.meetingUrl);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="none"
          className="p-1 h-8 w-8 rounded-lg shrink-0 text-text-muted hover:text-foreground"
          aria-label="Appointment actions"
        >
          <DotsThreeVertical size={18} weight="bold" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-44">
        {joinReady ? (
          <DropdownMenuItem asChild>
            <a
              href={card.meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gap-2"
            >
              <Phone size={16} weight="bold" className="shrink-0" />
              Join call
            </a>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem disabled className="gap-2">
            <Phone size={16} weight="bold" className="shrink-0" />
            Join call
          </DropdownMenuItem>
        )}
        <DropdownMenuItem className="gap-2">
          <ChatCircle size={16} weight="bold" className="shrink-0" />
          Chat
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2" onSelect={() => onReschedule?.()}>
          <ArrowsClockwise size={16} weight="bold" className="shrink-0" />
          Reschedule
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="gap-2"
          onSelect={() => onCancel?.()}
        >
          <Trash size={16} weight="bold" className="shrink-0" />
          Cancel
        </DropdownMenuItem>
        {card.showRecordsAction ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 font-bold uppercase tracking-wide text-brand-primary focus:text-brand-primary">
              <FileText size={16} weight="bold" className="shrink-0" />
              Records
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TimeTableCell({ label }: { label: string }) {
  const parts = label.split(' · ');
  if (parts.length === 2) {
    return (
      <Text as="span" variant="sm" className="text-text-medium">
        {parts[0]}{' '}
        <Text as="span" variant="sm" className="font-bold text-foreground">
          {parts[1]}
        </Text>
      </Text>
    );
  }
  return (
    <Text variant="sm" className="text-text-medium">
      {label}
    </Text>
  );
}

function AppointmentsListTable({
  columns,
  footerPrimaryLabel,
  mode,
  onPatientCancel,
  onPatientReschedule,
}: {
  columns: AppointmentBoardColumn[];
  footerPrimaryLabel: string;
  mode: BoardMode;
  onPatientCancel?: (card: AppointmentBoardCard) => void;
  onPatientReschedule?: (card: AppointmentBoardCard) => void;
}) {
  const rows = columns.flatMap((col) =>
    col.cards.map((c) => ({ ...c, columnTitle: col.title }))
  );

  const thClass =
    'px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-text-muted';

  return (
    <Box className="w-full overflow-x-auto overflow-y-visible rounded-2xl border border-border/50 bg-surface shadow-sm [-webkit-overflow-scrolling:touch]">
      <table
        className={cn(
          'w-full text-left',
          mode === 'patient' ? 'min-w-max' : 'min-w-[720px]'
        )}
      >
        <thead>
          <tr className="border-b border-border/60 bg-muted/25">
            <th className={thClass}>{footerPrimaryLabel}</th>
            <th className={thClass}>Visit type</th>
            <th className={thClass}>Reason</th>
            <th className={thClass}>Time</th>
            <th className={thClass}>Status</th>
            {mode === 'patient' ? (
              <>
                <th className={thClass}>Meeting link</th>
                <th className={cn(thClass, 'w-14 text-center')}>
                  <span className="sr-only">Actions</span>
                </th>
              </>
            ) : (
              <th className={thClass}>Files</th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.id}
              className={cn(
                'border-b border-border/40 last:border-0',
                i % 2 === 1 ? 'bg-muted/10' : ''
              )}
            >
              <td className="px-4 py-3.5 align-middle">
                <HStack gap={2.5} align="center">
                  <Box className="relative w-9 h-9 rounded-full overflow-hidden border border-border/40 shrink-0">
                    <Image
                      src={row.avatarUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="36px"
                    />
                  </Box>
                  <Text variant="sm" className="font-semibold text-foreground">
                    {row.primaryName}
                  </Text>
                </HStack>
              </td>
              <td className="px-4 py-3.5 align-middle">
                <Text variant="sm" className="text-text-medium">
                  {row.visitType ?? '—'}
                </Text>
              </td>
              <td className="px-4 py-3.5 align-middle max-w-[min(280px,32vw)]">
                <Text variant="sm" className="font-medium text-foreground line-clamp-2">
                  {row.title}
                </Text>
                {mode === 'patient' && row.prepNote ? (
                  <Text
                    as="span"
                    variant="xs"
                    className="mt-1.5 block text-text-medium leading-relaxed line-clamp-2"
                  >
                    {row.prepNote}
                  </Text>
                ) : null}
              </td>
              <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                <TimeTableCell label={row.timeLabel} />
              </td>
              <td className="px-4 py-3.5 align-middle">
                <Text variant="sm" className="font-semibold text-foreground">
                  {row.appointmentStatus ?? row.columnTitle}
                </Text>
              </td>
              {mode === 'patient' ? (
                <>
                  <td className="px-4 py-3.5 align-middle max-w-[200px]">
                    {row.meetingUrl ? (
                      <a
                        href={row.meetingUrl}
                        className="block truncate text-sm font-semibold text-brand-primary underline underline-offset-2 decoration-brand-primary/40 hover:text-brand-primary-hover hover:decoration-brand-primary"
                        title={row.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {row.meetingUrl.replace(/^https?:\/\//, '')}
                      </a>
                    ) : (
                      <Text variant="sm" className="text-text-muted">—</Text>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-middle text-center">
                    <div className="inline-flex justify-center">
                      <AppointmentActionsMenu
                        card={row}
                        align="end"
                        onCancel={
                          onPatientCancel
                            ? () => onPatientCancel(row)
                            : undefined
                        }
                        onReschedule={
                          onPatientReschedule
                            ? () => onPatientReschedule(row)
                            : undefined
                        }
                      />
                    </div>
                  </td>
                </>
              ) : (
                <td className="px-4 py-3.5 align-middle text-sm text-text-medium">
                  {row.fileCount}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  );
}
