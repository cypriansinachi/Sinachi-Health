'use client';

import * as React from 'react';
import { useQueryState } from 'nuqs';
import { CalendarPlus, MagnifyingGlass, NotePencil, Phone, VideoCamera } from '@phosphor-icons/react';
import { Box, Button, Grid, Heading, HStack, Input, Text, VStack, cn } from '@sinachi/ui';
import { formatDate } from '@/components/portal/hospital/OperationsKit';
import { modalParsers } from '@/components/modals/config';
import { doctorPatients, type DoctorPatient, type RiskLevel } from '@/lib/mocks/doctor';
import {
  Avatar,
  EmptyHint,
  FilterPills,
  ListGroup,
  PageHeader,
  PortalPage,
  SectionCard,
  StatusBadge,
  surfaceClass,
  type Tone,
} from '../shared/PortalKit';
import { useDisplayName } from '@/lib/allowed-personas';

const riskTone: Record<RiskLevel, Tone> = { Low: 'success', Moderate: 'warning', High: 'error' };
const RISK_FILTERS = ['All', 'High', 'Moderate', 'Low'] as const;
type RiskFilter = (typeof RISK_FILTERS)[number];

export function DoctorPatients() {
  const [query, setQuery] = React.useState('');
  const [risk, setRisk] = React.useState<RiskFilter>('All');
  const [selectedId, setSelectedId] = useQueryState('patient');
  // Local copy so notes added during the session show up immediately.
  const [patients, setPatients] = React.useState<DoctorPatient[]>(doctorPatients);

  const filtered = patients.filter((p) => {
    const matchesRisk = risk === 'All' || p.risk === risk;
    const haystack = [p.name, p.mrn, ...p.conditions].join(' ').toLowerCase();
    return matchesRisk && haystack.includes(query.trim().toLowerCase());
  });
  const counts = RISK_FILTERS.reduce(
    (acc, r) => ({ ...acc, [r]: r === 'All' ? patients.length : patients.filter((p) => p.risk === r).length }),
    {} as Record<RiskFilter, number>,
  );
  const selected = patients.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  const author = useDisplayName('doctor');
  const addNote = (patientId: string, body: string) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              notes: [
                { id: `n-${Date.now()}`, date: new Date().toISOString().slice(0, 10), author, body },
                ...p.notes,
              ],
            }
          : p,
      ),
    );
  };

  return (
    <PortalPage>
      <PageHeader
        title="Patients"
        description={`${patients.length} patients under your care. Search by name, MRN or condition.`}
      />

      <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 6, lg: 8 }} className="items-start">
        <VStack gap={3} className="min-w-0 lg:col-span-5 xl:col-span-4">
          <Box className="relative">
            <MagnifyingGlass
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-muted"
              aria-hidden
            />
            <label htmlFor="patient-search" className="sr-only">
              Search patients
            </label>
            <Input
              id="patient-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, MRN or condition"
              className="h-9 pl-9"
            />
          </Box>
          <FilterPills label="Filter by risk" options={RISK_FILTERS} value={risk} onChange={setRisk} counts={counts} />

          <SectionCard flush>
            {filtered.length === 0 ? (
              <EmptyHint>No patients match “{query}”.</EmptyHint>
            ) : (
              <ListGroup>
                {filtered.map((p) => {
                  const active = selected?.id === p.id;
                  return (
                    <HStack
                      asChild
                      key={p.id}
                      gap={3}
                      px={4}
                      py={3}
                      className={cn(
                        'w-full text-left transition-colors',
                        active
                          ? 'bg-surface-muted shadow-[inset_2px_0_0_var(--color-brand-primary)]'
                          : 'hover:bg-surface-muted/60',
                      )}
                    >
                      <button type="button" aria-current={active ? 'true' : undefined} onClick={() => setSelectedId(p.id)}>
                        <Avatar name={p.name} />
                        <VStack gap={0.5} className="min-w-0 flex-1">
                          <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                            {p.name}
                          </Text>
                          <Text as="span" variant="xs" className="truncate text-text-muted">
                            {p.age}
                            {p.sex} · {p.conditions[0]}
                          </Text>
                        </VStack>
                        <StatusBadge tone={riskTone[p.risk]}>{p.risk}</StatusBadge>
                      </button>
                    </HStack>
                  );
                })}
              </ListGroup>
            )}
          </SectionCard>
        </VStack>

        <Box className="min-w-0 lg:col-span-7 xl:col-span-8">
          {selected ? (
            <PatientChart key={selected.id} patient={selected} onAddNote={(body) => addNote(selected.id, body)} />
          ) : (
            <Box className={surfaceClass}>
              <EmptyHint>Select a patient to open their chart.</EmptyHint>
            </Box>
          )}
        </Box>
      </Grid>
    </PortalPage>
  );
}

function PatientChart({ patient, onAddNote }: { patient: DoctorPatient; onAddNote: (body: string) => void }) {
  const [draft, setDraft] = React.useState('');
  const [, setAppointment] = useQueryState('appointment', modalParsers.appointment);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    onAddNote(body);
    setDraft('');
  };

  return (
    <VStack gap={6}>
      {/* Identity */}
      <VStack gap={5} p={{ initial: 5, lg: 6 }} className={surfaceClass}>
        <HStack justify="between" align="start" gap={4}>
          <HStack gap={4} className="min-w-0">
            <Avatar name={patient.name} className="size-12 text-sm" />
            <VStack gap={1} className="min-w-0">
              <Heading as="h2" size="6" className="truncate text-lg">
                {patient.name}
              </Heading>
              <Text variant="xs" className="tabular-nums text-text-muted">
                <span className="whitespace-nowrap">
                  {patient.age} yrs · {patient.sex === 'F' ? 'Female' : 'Male'} · {patient.bloodGroup}
                </span>{' '}
                · <span className="whitespace-nowrap">MRN {patient.mrn}</span>
              </Text>
            </VStack>
          </HStack>
          <StatusBadge tone={riskTone[patient.risk]}>{patient.risk} risk</StatusBadge>
        </HStack>

        <HStack gap={2} wrap="wrap">
          <Button size="sm" className="w-full sm:w-auto" onClick={() => setAppointment('new')}>
            <CalendarPlus size={16} /> Book follow-up
          </Button>
          <Button size="sm" variant="outline" className="flex-1 sm:flex-none">
            <VideoCamera size={16} /> Start teleconsult
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => window.location.assign(`tel:${patient.phone.replace(/\s/g, '')}`)}
            aria-label={`Call ${patient.name} on ${patient.phone}`}
          >
            <Phone size={16} /> Call
          </Button>
        </HStack>

        <Grid cols={{ initial: 2, md: 4 }} gap={3}>
          {patient.vitals.map((v) => (
            <VStack key={v.label} gap={1} p={3} className="min-w-0 rounded-lg border border-border/70">
              <Text as="span" variant="xs" className="truncate text-text-muted">
                {v.label}
              </Text>
              <HStack gap={1} align="baseline">
                <Text as="span" className={cn('text-xl font-semibold tabular-nums', v.flag ? 'text-error' : 'text-foreground')}>
                  {v.value}
                </Text>
                <Text as="span" variant="xs" className="text-text-muted">
                  {v.unit}
                </Text>
              </HStack>
              <Text as="span" variant="xs" className={v.flag ? 'text-error' : 'text-text-muted'}>
                {v.flag === 'high' ? 'Above range' : v.flag === 'low' ? 'Below range' : 'In range'}
              </Text>
            </VStack>
          ))}
        </Grid>

        <HStack gap={6} wrap="wrap">
          <Text variant="xs" className="text-text-muted">
            Last visit <span className="font-medium text-foreground">{formatDate(patient.lastVisit)}</span>
          </Text>
          <Text variant="xs" className="text-text-muted">
            Next visit{' '}
            <span className="font-medium text-foreground">{patient.nextVisit ? formatDate(patient.nextVisit) : 'Not booked'}</span>
          </Text>
        </HStack>
      </VStack>

      <Grid cols={{ initial: 1, md: 2 }} gap={6}>
        <SectionCard title="Problems and allergies">
          <VStack gap={4}>
            <VStack gap={2}>
              <Text as="span" variant="xs" className="text-text-muted">
                Active conditions
              </Text>
              <HStack gap={2} wrap="wrap">
                {patient.conditions.map((c) => (
                  <StatusBadge key={c}>{c}</StatusBadge>
                ))}
              </HStack>
            </VStack>
            <VStack gap={2}>
              <Text as="span" variant="xs" className="text-text-muted">
                Allergies
              </Text>
              <HStack gap={2} wrap="wrap">
                {patient.allergies.length ? (
                  patient.allergies.map((a) => (
                    <StatusBadge key={a} tone="error">
                      {a}
                    </StatusBadge>
                  ))
                ) : (
                  <Text variant="sm" className="text-text-muted">
                    No known allergies
                  </Text>
                )}
              </HStack>
            </VStack>
          </VStack>
        </SectionCard>

        <SectionCard title="Current medications" flush>
          <ListGroup>
            {patient.medications.map((m) => (
              <VStack key={m.name} gap={0.5} px={{ initial: 5, lg: 6 }} py={3}>
                <Text as="span" variant="sm" className="font-medium text-foreground">
                  {m.name} {m.dose}
                </Text>
                <Text as="span" variant="xs" className="text-text-muted">
                  {m.schedule}
                </Text>
              </VStack>
            ))}
          </ListGroup>
        </SectionCard>
      </Grid>

      <SectionCard title="Clinical notes" description="Visible to the care team only">
        <VStack gap={5}>
          <VStack asChild gap={3}>
            <form onSubmit={submit}>
              <label htmlFor="note-draft" className="sr-only">
                New clinical note
              </label>
              <textarea
                id="note-draft"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={3}
                placeholder="Write a note: assessment, plan, follow-up"
                className="w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted hover:border-brand-primary/40 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15"
              />
              <HStack justify="end">
                <Button type="submit" size="sm" variant="outline" disabled={!draft.trim()}>
                  <NotePencil size={16} /> Add note
                </Button>
              </HStack>
            </form>
          </VStack>

          {patient.notes.length === 0 ? (
            <Text variant="sm" className="text-text-muted">
              No notes yet for this patient.
            </Text>
          ) : (
            <VStack gap={0} className="divide-y divide-border/70 rounded-lg border border-border/70">
              {patient.notes.map((note) => (
                <VStack key={note.id} gap={1} px={4} py={3}>
                  <Text variant="sm" className="text-foreground">
                    {note.body}
                  </Text>
                  <Text variant="xs" className="tabular-nums text-text-muted">
                    {note.author} · {formatDate(note.date)}
                  </Text>
                </VStack>
              ))}
            </VStack>
          )}
        </VStack>
      </SectionCard>
    </VStack>
  );
}
