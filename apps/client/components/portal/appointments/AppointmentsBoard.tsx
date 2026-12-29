'use client';

import * as React from 'react';
import {
  ArrowsClockwise,
  CalendarBlank,
  CalendarPlus,
  DotsThreeVertical,
  Eye,
  FileText,
  Kanban,
  ListBullets,
  MapPin,
  Plus,
  Trash,
  UserList,
  VideoCamera,
  X,
} from '@phosphor-icons/react';
import {
  Box,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Flex,
  HStack,
  Heading,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { Link } from '@/i18n/routing';
import {
  Avatar,
  EmptyHint,
  FilterPills,
  ListGroup,
  ListRow,
  PageHeader,
  PortalPage,
  StatusBadge,
  surfaceClass,
} from '@/components/portal/shared/PortalKit';
import { ActionLink, CellStack, DataTable, type Column } from '@/components/portal/hospital/OperationsKit';
import { SearchInput } from '@/components/portal/patient/care/care-ui';
import { useAppointmentActions } from '@/components/modals/useAppointmentActions';
import { boardColumns, type Appointment, type BoardColumn, type BoardMode } from '@/lib/mocks/appointments-board';
import { useAppointmentsStore } from './appointments-store';
import {
  canJoin,
  formatDay,
  formatMonthKey,
  formatTime,
  formatWhen,
  isActive,
  modeLabel,
  monthKey,
  sortKey,
  statusLabel,
  statusTone,
} from './format';

type View = 'board' | 'list';
type Actions = ReturnType<typeof useAppointmentActions>;

const copy = {
  patient: {
    title: 'Appointments',
    counterpart: 'Provider',
    book: 'Book appointment',
    search: 'Search provider or reason',
  },
  doctor: {
    title: 'Schedule',
    counterpart: 'Patient',
    book: 'New appointment',
    search: 'Search patient or reason',
  },
} as const;


export function AppointmentsBoard({ mode }: { mode: BoardMode }) {
  const appointments = useAppointmentsStore((s) => s[mode]);
  const hydrate = useAppointmentsStore((s) => s.hydrate);
  const saveError = useAppointmentsStore((s) => s.error);
  const dismissError = useAppointmentsStore((s) => s.dismissError);
  const actions = useAppointmentActions();
  React.useEffect(() => {
    void hydrate(mode);
  }, [hydrate, mode]);
  const [view, setView] = React.useState<View>('board');
  const [month, setMonth] = React.useState('all');
  const [query, setQuery] = React.useState('');
  const [listStatus, setListStatus] = React.useState('All');
  const text = copy[mode];

  const months = React.useMemo(
    () => Array.from(new Set(appointments.map((a) => monthKey(a.date)))).sort(),
    [appointments],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments
      .filter((a) => month === 'all' || monthKey(a.date) === month)
      .filter(
        (a) =>
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.counterpart.name.toLowerCase().includes(q) ||
          a.counterpart.subtitle.toLowerCase().includes(q),
      )
      .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  }, [appointments, month, query]);

  const nextUp = React.useMemo(() => {
    const active = [...appointments].filter((a) => a.status === 'in_progress' || a.status === 'upcoming');
    active.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'in_progress' ? -1 : 1;
      return sortKey(a).localeCompare(sortKey(b));
    });
    return active[0];
  }, [appointments]);

  const upcomingCount = appointments.filter((a) => a.status === 'upcoming' || a.status === 'in_progress').length;
  const requestedCount = appointments.filter((a) => a.status === 'requested').length;
  const cancelledCount = filtered.filter((a) => a.status === 'cancelled').length;

  const description =
    mode === 'patient'
      ? `${upcomingCount} upcoming · ${requestedCount} waiting for confirmation`
      : `${appointments.filter((a) => a.status === 'in_progress').length} in progress · ${upcomingCount} booked · ${requestedCount} to confirm`;

  const statusOptions = ['All', ...(mode === 'doctor' ? ['In progress'] : []), 'Requested', 'Upcoming', 'Completed', 'Cancelled'];
  const statusCounts = Object.fromEntries(
    statusOptions.map((option) => [
      option,
      option === 'All' ? filtered.length : filtered.filter((a) => statusLabel[a.status] === option).length,
    ]),
  );
  const listRows = listStatus === 'All' ? filtered : filtered.filter((a) => statusLabel[a.status] === listStatus);

  return (
    <PortalPage>
      <PageHeader
        title={text.title}
        description={description}
        actions={
          <Button size="sm" onClick={actions.book}>
            <Plus size={16} aria-hidden /> {text.book}
          </Button>
        }
      />
      {saveError && (
        <HStack
          role="alert"
          gap={3}
          pl={4}
          pr={2}
          py={2}
          className="rounded-lg border border-error/30 bg-error/5"
        >
          <Text as="span" variant="sm" className="min-w-0 flex-1 text-foreground">
            {saveError} The board shows the last saved version.
          </Text>
          <button
            type="button"
            onClick={dismissError}
            aria-label="Dismiss"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-foreground"
          >
            <X size={16} />
          </button>
        </HStack>
      )}

      {nextUp && <NextUpCard appointment={nextUp} mode={mode} actions={actions} />}

      <VStack gap={5}>
        {/* Toolbar — every control is h-9. */}
        <HStack direction={{ initial: 'col', md: 'row' }} align={{ initial: 'stretch', md: 'center' }} justify="between" gap={3}>
          <HStack gap={2}>
            <ViewToggle value={view} onChange={setView} />
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger
                aria-label="Filter by month"
                className="text-left h-9 min-w-0 flex-1 justify-start gap-2 rounded-lg px-3 text-sm md:w-44 md:flex-none [&>svg:last-child]:ml-auto"
              >
                <CalendarBlank size={16} className="shrink-0 text-text-muted" aria-hidden />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All dates</SelectItem>
                {months.map((key) => (
                  <SelectItem key={key} value={key}>
                    {formatMonthKey(key)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </HStack>
          <SearchInput
            id={`appointments-search-${mode}`}
            label={text.search}
            value={query}
            onChange={setQuery}
            placeholder={text.search}
            className="md:max-w-xs"
          />
        </HStack>

        {view === 'board' ? (
          <VStack gap={4}>
            <HStack
              align="start"
              gap={4}
              aria-label="Appointments board"
              className="-mx-5 snap-x snap-mandatory overflow-x-auto scroll-px-5 px-5 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0"
            >
              {boardColumns[mode].map((column) => (
                <BoardLane
                  key={column.id}
                  column={column}
                  mode={mode}
                  actions={actions}
                  items={filtered.filter((a) => column.statuses.includes(a.status))}
                  descending={column.id === 'completed'}
                />
              ))}
            </HStack>
            {cancelledCount > 0 && (
              <HStack asChild gap={1.5} className="w-fit text-sm font-medium text-text-muted transition-colors hover:text-brand-primary">
                <button
                  type="button"
                  onClick={() => {
                    setListStatus('Cancelled');
                    setView('list');
                  }}
                >
                  <Trash size={14} aria-hidden />
                  {cancelledCount} cancelled {cancelledCount === 1 ? 'appointment' : 'appointments'} — view in list
                </button>
              </HStack>
            )}
          </VStack>
        ) : (
          <VStack as="section" gap={0} aria-label="Appointments list" className={cn(surfaceClass, 'overflow-hidden')}>
            <Box px={{ initial: 4, lg: 6 }} py={4} className="border-b border-border/60">
              <FilterPills options={statusOptions} value={listStatus} onChange={setListStatus} label="Filter by status" counts={statusCounts} />
            </Box>
            <Box className="hidden md:block">
              <DataTable
                caption="Appointments"
                columns={tableColumns(mode, actions)}
                rows={listRows}
                getRowKey={(row) => row.id}
                onRowClick={(row) => actions.details(row.id)}
                emptyMessage="No appointments match these filters."
                minWidth="min-w-[860px]"
              />
            </Box>
            <Box className="md:hidden">
              {listRows.length ? (
                <ListGroup>
                  {listRows.map((appt) => (
                    <ListRow
                      key={appt.id}
                      leading={<Avatar name={appt.counterpart.name} />}
                      title={appt.title}
                      subtitle={`${appt.counterpart.name} · ${formatWhen(appt)}`}
                      trailing={<StatusBadge tone={statusTone[appt.status]}>{statusLabel[appt.status]}</StatusBadge>}
                      onClick={() => actions.details(appt.id)}
                    />
                  ))}
                </ListGroup>
              ) : (
                <EmptyHint>No appointments match these filters.</EmptyHint>
              )}
            </Box>
          </VStack>
        )}
      </VStack>
    </PortalPage>
  );
}

// ─── Toolbar pieces ──────────────────────────────────────────────────────────

function ViewToggle({ value, onChange }: { value: View; onChange: (view: View) => void }) {
  const options: { id: View; label: string; icon: typeof Kanban }[] = [
    { id: 'board', label: 'Board', icon: Kanban },
    { id: 'list', label: 'List', icon: ListBullets },
  ];
  return (
    <HStack gap={0.5} p={0.5} role="radiogroup" aria-label="View" className="h-9 shrink-0 rounded-lg border border-border/80 bg-surface-muted/60">
      {options.map(({ id, label, icon: Icon }) => {
        const active = value === id;
        return (
          <HStack
            asChild
            key={id}
            gap={1.5}
            px={3}
            className={cn(
              'h-full rounded-md text-sm transition-colors',
              active ? 'bg-surface font-medium text-foreground shadow-card' : 'text-text-muted hover:text-foreground',
            )}
          >
            <button type="button" role="radio" aria-checked={active} onClick={() => onChange(id)}>
              <Icon size={16} aria-hidden />
              {label}
            </button>
          </HStack>
        );
      })}
    </HStack>
  );
}

// ─── Next up ─────────────────────────────────────────────────────────────────

function NextUpCard({ appointment, mode, actions }: { appointment: Appointment; mode: BoardMode; actions: Actions }) {
  const live = appointment.status === 'in_progress';
  const label = live ? (mode === 'doctor' ? 'Happening now' : 'In progress') : mode === 'doctor' ? 'Next patient' : 'Next visit';
  return (
    <HStack
      direction={{ initial: 'col', md: 'row' }}
      align={{ initial: 'stretch', md: 'center' }}
      justify="between"
      gap={4}
      p={{ initial: 4, lg: 5 }}
      className={surfaceClass}
    >
      <HStack gap={4} className="min-w-0">
        <VStack gap={0.5} align="center" justify="center" className="size-12 shrink-0 rounded-lg border border-border/70">
          <Text as="span" className="text-lg font-semibold leading-none tabular-nums text-foreground">
            {Number(appointment.date.slice(8, 10))}
          </Text>
          <Text as="span" variant="caption" className="leading-none text-text-muted">
            {formatDay(appointment.date, { year: false }).slice(-3)}
          </Text>
        </VStack>
        <VStack gap={0.5} className="min-w-0">
          <Text as="span" variant="caption" className={cn('font-medium', live ? 'text-brand-primary' : 'text-text-muted')}>
            {label}
          </Text>
          <Text as="span" className="truncate text-[15px] font-semibold text-foreground">
            {appointment.title} with {appointment.counterpart.name}
          </Text>
          <Text as="span" variant="sm" className="truncate text-text-muted">
            {formatWhen(appointment)} · {appointment.mode === 'video' ? 'Video visit' : appointment.location}
          </Text>
        </VStack>
      </HStack>
      <HStack gap={2} className="shrink-0">
        <Button variant="outline" size="sm" onClick={() => actions.details(appointment.id)}>
          Details
        </Button>
        {canJoin(appointment) ? (
          // The page header already carries the primary action; this stays secondary until the visit is live.
          <Button size="sm" variant={live ? 'primary' : 'outline'} onClick={() => actions.join(appointment.id)}>
            <VideoCamera size={16} aria-hidden /> {mode === 'doctor' ? 'Start visit' : 'Join visit'}
          </Button>
        ) : live && mode === 'doctor' ? (
          <ActionLink href="/portal/doctor/patients" variant="primary">
            Open chart
          </ActionLink>
        ) : (
          <Button size="sm" variant="outline" onClick={() => actions.reschedule(appointment.id)}>
            Reschedule
          </Button>
        )}
      </HStack>
    </HStack>
  );
}

// ─── Board ───────────────────────────────────────────────────────────────────

function BoardLane({
  column,
  items,
  mode,
  actions,
  descending,
}: {
  column: BoardColumn;
  items: Appointment[];
  mode: BoardMode;
  actions: Actions;
  descending?: boolean;
}) {
  const sorted = descending ? [...items].reverse() : items;
  const headingId = `lane-${mode}-${column.id}`;
  return (
    <VStack
      as="section"
      aria-labelledby={headingId}
      gap={3}
      className="w-[86%] shrink-0 snap-start sm:w-[60%] md:w-[46%] lg:w-auto"
    >
      <HStack gap={2} title={column.description}>
        <Heading as="h2" id={headingId} size="6" className="text-sm font-semibold">
          {column.title}
        </Heading>
        <Text as="span" variant="sm" className="text-text-muted" aria-label={`${items.length} appointments`}>
          {items.length}
        </Text>
      </HStack>
      <VStack gap={2.5}>
        {sorted.length ? (
          sorted.map((appt) => <AppointmentCard key={appt.id} appointment={appt} mode={mode} actions={actions} />)
        ) : (
          <VStack gap={2} align="center" px={4} py={8} className="rounded-xl border border-dashed border-border text-center">
            <Text variant="sm" className="text-text-muted">
              {column.id === 'completed' ? 'No completed visits yet.' : 'Nothing here for these filters.'}
            </Text>
            {column.id === 'requested' && (
              <Button variant="ghost" size="sm" className="text-brand-primary hover:bg-brand-primary/5" onClick={actions.book}>
                Book appointment
              </Button>
            )}
          </VStack>
        )}
      </VStack>
    </VStack>
  );
}

function ModeLabel({ mode }: { mode: Appointment['mode'] }) {
  return (
    <HStack as="span" gap={1} className="text-sm text-text-muted">
      {mode === 'video' ? <VideoCamera size={14} aria-hidden /> : <MapPin size={14} aria-hidden />}
      {modeLabel[mode]}
    </HStack>
  );
}

/** Board card: title, who, when — everything else lives in the details dialog. */
function AppointmentCard({ appointment, mode, actions }: { appointment: Appointment; mode: BoardMode; actions: Actions }) {
  const live = appointment.status === 'in_progress';
  const needsAttention = appointment.status === 'requested' || live;
  return (
    <VStack
      as="article"
      gap={3}
      p={4}
      className={cn(surfaceClass, 'relative transition-colors hover:border-brand-primary/40 focus-within:border-brand-primary/40')}
    >
      <HStack justify="between" align="start" gap={2}>
        <VStack gap={0.5} className="min-w-0">
          <button
            type="button"
            onClick={() => actions.details(appointment.id)}
            className="truncate text-left text-sm font-semibold text-foreground outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-brand-primary/40"
          >
            {appointment.title}
          </button>
          <Text as="span" variant="sm" className="truncate text-text-muted">
            {appointment.counterpart.name} · {appointment.counterpart.subtitle}
          </Text>
        </VStack>
        <Box className="relative z-10 -mr-1.5 -mt-1 shrink-0">
          <ActionsMenu appointment={appointment} mode={mode} actions={actions} />
        </Box>
      </HStack>

      <HStack justify="between" gap={3} wrap="wrap">
        <Text as="span" variant="sm" className="text-text-medium">
          {appointment.time ? `${formatDay(appointment.date, { year: false })} · ${formatTime(appointment.time)}` : 'Time to be confirmed'}
        </Text>
        <ModeLabel mode={appointment.mode} />
      </HStack>

      {needsAttention && (
        <HStack justify="between" gap={2}>
          <StatusBadge tone={statusTone[appointment.status]}>{appointment.statusNote}</StatusBadge>
          {live && canJoin(appointment) && (
            <Button size="sm" className="relative z-10" onClick={() => actions.join(appointment.id)}>
              <VideoCamera size={16} aria-hidden /> {mode === 'doctor' ? 'Start' : 'Join'}
            </Button>
          )}
        </HStack>
      )}
    </VStack>
  );
}

function ActionsMenu({ appointment, mode, actions }: { appointment: Appointment; mode: BoardMode; actions: Actions }) {
  const active = isActive(appointment);
  return (
    // Stop clicks (including those bubbling out of the portalled menu) from reaching row/card handlers.
    <Box onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Flex
            asChild
            align="center"
            justify="center"
            className="size-8 rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 data-[state=open]:bg-surface-muted data-[state=open]:text-foreground"
          >
            <button type="button" aria-label={`Actions for ${appointment.title}`}>
              <DotsThreeVertical size={18} aria-hidden />
            </button>
          </Flex>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuItem className="gap-2" onSelect={() => actions.details(appointment.id)}>
            <Eye size={16} aria-hidden /> View details
          </DropdownMenuItem>
          {canJoin(appointment) && (
            <DropdownMenuItem className="gap-2" onSelect={() => actions.join(appointment.id)}>
              <VideoCamera size={16} aria-hidden /> {mode === 'doctor' ? 'Start video visit' : 'Join video visit'}
            </DropdownMenuItem>
          )}
          {active && (
            <DropdownMenuItem className="gap-2" onSelect={() => actions.reschedule(appointment.id)}>
              <ArrowsClockwise size={16} aria-hidden /> Reschedule
            </DropdownMenuItem>
          )}
          {!active && mode === 'patient' && (
            <DropdownMenuItem className="gap-2" onSelect={actions.book}>
              <CalendarPlus size={16} aria-hidden /> {appointment.status === 'cancelled' ? 'Book again' : 'Book follow-up'}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild className="gap-2">
            {mode === 'patient' ? (
              <Link href="/portal/patient/records">
                <FileText size={16} aria-hidden /> Open records
              </Link>
            ) : (
              <Link href="/portal/doctor/patients">
                <UserList size={16} aria-hidden /> Open patient chart
              </Link>
            )}
          </DropdownMenuItem>
          {active && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" className="gap-2" onSelect={() => actions.cancel(appointment.id)}>
                <Trash size={16} aria-hidden /> Cancel appointment
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </Box>
  );
}

// ─── List ────────────────────────────────────────────────────────────────────

function tableColumns(mode: BoardMode, actions: Actions): Column<Appointment>[] {
  return [
    {
      key: 'appointment',
      header: 'Appointment',
      render: (a) => <CellStack primary={a.title} secondary={a.careSetting} />,
    },
    {
      key: 'counterpart',
      header: copy[mode].counterpart,
      render: (a) => (
        <HStack gap={2.5}>
          <Avatar name={a.counterpart.name} className="size-8" />
          <CellStack primary={a.counterpart.name} secondary={a.counterpart.subtitle} />
        </HStack>
      ),
    },
    {
      key: 'when',
      header: 'Date & time',
      render: (a) => <CellStack primary={formatDay(a.date)} secondary={a.time ? formatTime(a.time) : 'Time to be confirmed'} />,
    },
    { key: 'mode', header: 'Type', render: (a) => <ModeLabel mode={a.mode} /> },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <StatusBadge tone={statusTone[a.status]}>{a.statusNote}</StatusBadge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      srOnlyHeader: true,
      align: 'right',
      render: (a) => (
        <Flex justify="end">
          <ActionsMenu appointment={a} mode={mode} actions={actions} />
        </Flex>
      ),
    },
  ];
}
