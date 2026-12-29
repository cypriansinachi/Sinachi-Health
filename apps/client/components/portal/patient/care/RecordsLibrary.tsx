'use client';

import * as React from 'react';
import { DownloadSimple, PaperPlaneTilt, ShareNetwork } from '@phosphor-icons/react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Grid,
  Heading,
  HStack,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { Toolbar } from '@/components/portal/hospital/OperationsKit';
import { EmptyHint, FilterPills, PageHeader, PortalPage, SectionCard, StatusBadge, type Tone } from '@/components/portal/shared/PortalKit';
import {
  medicalRecords,
  providerDirectory,
  type LabResult,
  type MedicalRecord,
  type RecordStatus,
  type RecordType,
} from '@/lib/mocks/patient-resources';
import { Eyebrow, Field, FlashNotice, SearchInput, formatDay, formatMonth, useFlash } from './care-ui';

const FILTERS = ['All', 'Lab', 'Imaging', 'Prescriptions', 'Visit notes'] as const;
type Filter = (typeof FILTERS)[number];
const filterType: Record<Exclude<Filter, 'All'>, RecordType> = {
  Lab: 'Lab',
  Imaging: 'Imaging',
  Prescriptions: 'Prescription',
  'Visit notes': 'Visit note',
};

/** Only states that need the patient's attention get a coloured badge. */
const attentionTone: Partial<Record<RecordStatus, Tone>> = {
  'Needs review': 'warning',
  Abnormal: 'error',
  Pending: 'neutral',
};

type Flag = 'High' | 'Low' | 'Normal';
function flagOf(result: LabResult): Flag {
  if (result.high !== undefined && result.value > result.high) return 'High';
  if (result.low !== undefined && result.value < result.low) return 'Low';
  return 'Normal';
}

function formatRange(result: LabResult) {
  if (result.low !== undefined && result.high !== undefined) return `${result.low} – ${result.high}`;
  if (result.high !== undefined) return `< ${result.high}`;
  if (result.low !== undefined) return `> ${result.low}`;
  return '—';
}

const shareTargets = providerDirectory.filter((p) => p.type === 'Doctor' || p.type === 'Hospital');

export function MedicalRecords() {
  const [filter, setFilter] = React.useState<Filter>('All');
  const [query, setQuery] = React.useState('');
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [sharedWith, setSharedWith] = React.useState<Record<string, string[]>>({});
  const { flash, notify } = useFlash();

  const sorted = React.useMemo(() => [...medicalRecords].sort((a, b) => b.date.localeCompare(a.date)), []);
  const needle = query.trim().toLowerCase();
  const searched = sorted.filter(
    (r) => !needle || [r.title, r.provider, r.facility, r.summary, r.type].join(' ').toLowerCase().includes(needle),
  );
  const visible = searched.filter((r) => filter === 'All' || r.type === filterType[filter]);
  const counts = FILTERS.reduce(
    (acc, f) => ({ ...acc, [f]: f === 'All' ? searched.length : searched.filter((r) => r.type === filterType[f]).length }),
    {} as Record<Filter, number>,
  );

  const groups = visible.reduce<{ month: string; records: MedicalRecord[] }[]>((acc, record) => {
    const month = formatMonth(record.date);
    const last = acc[acc.length - 1];
    if (last?.month === month) last.records.push(record);
    else acc.push({ month, records: [record] });
    return acc;
  }, []);

  const attention = medicalRecords.filter((r) => r.status === 'Abnormal' || r.status === 'Needs review').length;
  const open = medicalRecords.find((r) => r.id === openId) ?? null;

  const share = (record: MedicalRecord, providerName: string) => {
    setSharedWith((prev) => ({ ...prev, [record.id]: [...new Set([...(prev[record.id] ?? []), providerName])] }));
    notify(`${record.title} shared with ${providerName}`);
  };

  return (
    <PortalPage>
      <PageHeader
        title="Medical records"
        description={`${medicalRecords.length} records from your Sinachi providers. ${attention} need your attention.`}
        actions={
          <Button size="sm" variant="outline" onClick={() => notify('Preparing your full record — the PDF will download shortly', 'info')}>
            <DownloadSimple size={16} /> Export all
          </Button>
        }
      />

      <SectionCard flush>
        <Toolbar>
          <FilterPills label="Filter by record type" options={FILTERS} value={filter} onChange={setFilter} counts={counts} />
          <SearchInput
            id="record-search"
            label="Search records"
            value={query}
            onChange={setQuery}
            placeholder="Search tests, doctors, clinics"
            className="lg:max-w-xs"
          />
        </Toolbar>

        {groups.length === 0 ? (
          <EmptyHint>No records match {needle ? `“${query}”` : 'this filter'}.</EmptyHint>
        ) : (
          groups.map((group) => (
            <VStack as="section" gap={0} key={group.month} aria-label={group.month}>
              <Box px={{ initial: 5, lg: 6 }} pt={5} pb={2}>
                <Heading as="h3" size="6" className="text-sm font-medium text-text-muted">
                  {group.month}
                </Heading>
              </Box>
              <VStack gap={0} className="divide-y divide-border/70">
                {group.records.map((record) => (
                  <RecordRow key={record.id} record={record} onOpen={() => setOpenId(record.id)} />
                ))}
              </VStack>
            </VStack>
          ))
        )}
      </SectionCard>

      <Dialog open={Boolean(open)} onOpenChange={(isOpen) => !isOpen && setOpenId(null)}>
        {open && (
          <RecordDetail
            record={open}
            sharedWith={sharedWith[open.id] ?? []}
            onShare={(name) => share(open, name)}
            onDownload={() => notify(`Downloading ${open.title} as a PDF`, 'info')}
          />
        )}
      </Dialog>

      <FlashNotice flash={flash} />
    </PortalPage>
  );
}

function RecordRow({ record, onOpen }: { record: MedicalRecord; onOpen: () => void }) {
  const tone = attentionTone[record.status];
  return (
    <HStack
      asChild
      gap={4}
      px={{ initial: 5, lg: 6 }}
      py={4}
      className="w-full text-left transition-colors hover:bg-surface-muted/60 focus-visible:bg-surface-muted/60"
    >
      <button type="button" onClick={onOpen}>
        <VStack gap={0.5} className="min-w-0 flex-1">
          <Text as="span" variant="sm" className="truncate font-medium text-foreground">
            {record.title}
          </Text>
          <Text as="span" variant="caption" className="truncate text-text-muted">
            <span className="sm:hidden">{formatDay(record.date, { year: false })} · </span>
            {record.type} · {record.provider}
          </Text>
        </VStack>
        <HStack gap={4} className="shrink-0">
          {tone && <StatusBadge tone={tone}>{record.status}</StatusBadge>}
          <Text as="span" variant="caption" className="hidden w-14 text-right tabular-nums text-text-muted sm:block">
            {formatDay(record.date, { year: false })}
          </Text>
        </HStack>
      </button>
    </HStack>
  );
}

function RecordDetail({
  record,
  sharedWith,
  onShare,
  onDownload,
}: {
  record: MedicalRecord;
  sharedWith: string[];
  onShare: (name: string) => void;
  onDownload: () => void;
}) {
  const [sharing, setSharing] = React.useState(false);
  const [target, setTarget] = React.useState(shareTargets.find((p) => p.name === record.provider)?.id ?? shareTargets[0].id);
  const tone = attentionTone[record.status];

  const submitShare = (event: React.FormEvent) => {
    event.preventDefault();
    const provider = shareTargets.find((p) => p.id === target);
    if (!provider) return;
    onShare(provider.name);
    setSharing(false);
  };

  return (
    <DialogContent className="max-h-[90vh] max-w-2xl gap-0 overflow-y-auto p-0">
      <VStack gap={6} p={{ initial: 5, md: 6 }}>
        <VStack gap={2} pr={8}>
          <HStack gap={3} wrap="wrap">
            <DialogTitle className="text-lg font-semibold leading-tight">{record.title}</DialogTitle>
            {tone && <StatusBadge tone={tone}>{record.status}</StatusBadge>}
          </HStack>
          <DialogDescription>
            {record.type} · {formatDay(record.date)}
          </DialogDescription>
        </VStack>

        <Text variant="sm" className="leading-relaxed text-text-medium">
          {record.summary}
        </Text>

        <RecordBody record={record} />

        <Grid cols={{ initial: 2, sm: 3 }} gapX={6} gapY={4} pt={5} className="border-t border-border/70">
          <Field label="Ordered by">{record.provider}</Field>
          <Field label="Facility">{record.facility}</Field>
          <Field label="File">{record.fileSize === '—' ? 'Not yet available' : `PDF, ${record.fileSize}`}</Field>
        </Grid>

        {sharedWith.length > 0 && (
          <Text variant="caption" className="text-text-muted">
            Shared with {sharedWith.join(', ')}
          </Text>
        )}

        {sharing && (
          <VStack asChild gap={3} p={4} className="rounded-lg border border-border">
            <form onSubmit={submitShare} aria-label="Share record with a provider">
              <Text as="span" variant="sm" className="font-medium text-foreground">
                Share with a provider
              </Text>
              <HStack direction={{ initial: 'col', sm: 'row' }} align={{ initial: 'stretch', sm: 'center' }} gap={2}>
                <Select value={target} onValueChange={setTarget}>
                  <SelectTrigger aria-label="Provider" className="text-left h-9 flex-1 rounded-lg text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {shareTargets.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="submit" size="sm">
                  <PaperPlaneTilt size={16} /> Send
                </Button>
              </HStack>
              <Text variant="caption" className="text-text-muted">
                Access expires after 30 days. You can revoke it anytime in Settings.
              </Text>
            </form>
          </VStack>
        )}
      </VStack>

      <HStack
        direction={{ initial: 'col-reverse', sm: 'row' }}
        align={{ initial: 'stretch', sm: 'center' }}
        justify="end"
        gap={2}
        px={{ initial: 5, md: 6 }}
        py={4}
        className="sticky bottom-0 border-t border-border/70 bg-surface"
      >
        <Button size="sm" variant="outline" onClick={() => setSharing((v) => !v)} aria-expanded={sharing}>
          <ShareNetwork size={16} /> Share with provider
        </Button>
        <Button size="sm" onClick={onDownload} disabled={record.status === 'Pending'}>
          <DownloadSimple size={16} /> Download PDF
        </Button>
      </HStack>
    </DialogContent>
  );
}

function NoteBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <VStack gap={1}>
      <Eyebrow>{label}</Eyebrow>
      <Text variant="sm" className="leading-relaxed text-foreground">
        {children}
      </Text>
    </VStack>
  );
}

function RecordBody({ record }: { record: MedicalRecord }) {
  if (record.status === 'Pending') {
    return (
      <Box p={4} className="rounded-lg border border-dashed border-border">
        <Text variant="sm" className="text-text-muted">
          Your sample is with the lab. We’ll notify you as soon as results are released.
        </Text>
      </Box>
    );
  }

  if (record.results) {
    return (
      <Box className="overflow-x-auto rounded-lg border border-border/70">
        <table className="w-full min-w-[460px] border-collapse text-sm">
          <caption className="sr-only">Results for {record.title}</caption>
          <thead>
            <tr className="border-b border-border/70 bg-surface-muted/40 text-left">
              {['Test', 'Result', 'Reference range'].map((h) => (
                <th key={h} scope="col" className="px-4 py-2.5 text-xs font-medium text-text-muted">
                  {h}
                </th>
              ))}
              <th scope="col" className="px-4 py-2.5">
                <span className="sr-only">Flag</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {record.results.map((result) => {
              const flag = flagOf(result);
              const flagged = flag !== 'Normal';
              return (
                <tr key={result.analyte}>
                  <td className="px-4 py-3 text-foreground">{result.analyte}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={cn('font-medium tabular-nums', flagged ? 'text-error' : 'text-foreground')}>{result.value}</span>{' '}
                    <span className="text-xs text-text-muted">{result.unit}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-text-muted">{formatRange(result)}</td>
                  <td className={cn('px-4 py-3 text-right text-xs font-medium', flagged ? 'text-error' : 'text-text-muted')}>
                    {flag}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Box>
    );
  }

  if (record.prescription) {
    return (
      <VStack gap={0} className="divide-y divide-border/70 rounded-lg border border-border/70">
        {record.prescription.map((line) => (
          <HStack key={line.drug} justify="between" gap={3} px={4} py={3}>
            <VStack gap={0.5} className="min-w-0">
              <Text as="span" variant="sm" className="font-medium text-foreground">
                {line.drug} {line.dose}
              </Text>
              <Text as="span" variant="caption" className="text-text-muted">
                {line.schedule}
              </Text>
            </VStack>
            <Text as="span" variant="caption" className="shrink-0 text-text-muted">
              {line.duration}
            </Text>
          </HStack>
        ))}
      </VStack>
    );
  }

  if (record.visit) {
    return (
      <VStack gap={4}>
        <NoteBlock label="Reason for visit">{record.visit.complaint}</NoteBlock>
        <NoteBlock label="Assessment">{record.visit.assessment}</NoteBlock>
        <NoteBlock label="Plan">{record.visit.plan}</NoteBlock>
      </VStack>
    );
  }

  return (
    <VStack gap={4}>
      {record.findings && <NoteBlock label="Findings">{record.findings}</NoteBlock>}
      {record.impression && <NoteBlock label="Impression">{record.impression}</NoteBlock>}
    </VStack>
  );
}
