'use client';

import * as React from 'react';
import { ArrowRight, PaperPlaneTilt } from '@phosphor-icons/react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Flex,
  Grid,
  HStack,
  Input,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { StatusBadge } from '@/components/portal/shared/PortalKit';
import { ButtonLabel, DetailItem, DoneMark, formatMinutes } from '@/components/portal/hospital/OperationsKit';
import { orderStages, type TestOrder } from '@/lib/mocks/diagnostic';
import { flagFor, flagTone, formatRange, nextStage, priorityTone, stageTone, tatTone } from './diagnostic-utils';

export interface ReleasePayload {
  values: Record<string, number>;
  findings?: string;
}

interface OrderDetailDialogProps {
  order: TestOrder | null;
  onOpenChange: (open: boolean) => void;
  onAdvance: (id: string) => void;
  onRelease: (id: string, payload: ReleasePayload) => void;
}

function StageTimeline({ order }: { order: TestOrder }) {
  const current = orderStages.indexOf(order.stage);
  return (
    <VStack gap={2}>
      <Grid as="ol" aria-label="Order progress" cols={5} gap={{ initial: 1, sm: 2 }}>
        {orderStages.map((stage, index) => {
          const done = index < current || order.stage === 'Released';
          const active = index === current && order.stage !== 'Released';
          return (
            <VStack as="li" key={stage} gap={1.5} aria-current={active ? 'step' : undefined}>
              <Box
                className={cn(
                  'h-1 rounded-full',
                  done ? 'bg-brand-primary/40' : active ? 'bg-brand-primary' : 'bg-surface-muted',
                )}
              />
              {/* Five labels don't fit side by side on phones; the summary line below covers that case. */}
              <Text
                as="span"
                variant="xs"
                className={cn(
                  'sr-only sm:not-sr-only',
                  active ? 'font-medium text-foreground' : done ? 'text-text-medium' : 'text-text-muted',
                )}
              >
                {stage}
              </Text>
            </VStack>
          );
        })}
      </Grid>
      <Text as="span" variant="xs" aria-hidden className="text-text-muted sm:hidden">
        <span className="font-medium text-foreground">{order.stage}</span> · step {current + 1} of {orderStages.length}
      </Text>
    </VStack>
  );
}

function ResultsForm({ order, onRelease }: { order: TestOrder; onRelease: OrderDetailDialogProps['onRelease'] }) {
  const analytes = order.analytes ?? [];
  const [values, setValues] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(analytes.map((a) => [a.id, a.value !== undefined ? String(a.value) : ''])),
  );
  const [findings, setFindings] = React.useState(order.findings ?? '');

  const narrative = analytes.length === 0;
  const complete = narrative ? findings.trim().length > 0 : analytes.every((a) => values[a.id]?.trim() !== '');
  const abnormal = analytes.filter((a) => {
    const flag = flagFor(a, values[a.id] === '' ? undefined : Number(values[a.id]));
    return flag && flag !== 'Normal';
  }).length;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!complete) return;
    onRelease(order.id, {
      values: Object.fromEntries(analytes.map((a) => [a.id, Number(values[a.id])])),
      findings: narrative ? findings.trim() : undefined,
    });
  };

  return (
    <VStack as="form" gap={4} onSubmit={submit} aria-label={`Results entry for ${order.id}`}>
      <HStack justify="between" gap={3}>
        <Text as="span" variant="sm" className="font-medium text-foreground">
          {narrative ? 'Report' : 'Enter results'}
        </Text>
        {!narrative && abnormal > 0 && <StatusBadge tone="error">{abnormal} out of range</StatusBadge>}
      </HStack>

      {narrative ? (
        <VStack gap={1.5}>
          <label htmlFor={`findings-${order.id}`} className="text-xs font-medium text-text-medium">
            Findings & impression
          </label>
          <textarea
            id={`findings-${order.id}`}
            value={findings}
            onChange={(event) => setFindings(event.target.value)}
            rows={4}
            placeholder="e.g. Lungs clear. No pneumothorax. Undisplaced fracture of the left 6th rib."
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted hover:border-brand-primary/40 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15"
          />
        </VStack>
      ) : (
        <VStack gap={0} className="divide-y divide-border/70 rounded-lg border border-border/70">
          {analytes.map((analyte) => {
            const raw = values[analyte.id] ?? '';
            const flag = flagFor(analyte, raw === '' ? undefined : Number(raw));
            const inputId = `result-${order.id}-${analyte.id}`;
            const flagNode = flag ? (
              <StatusBadge tone={flagTone[flag]}>{flag}</StatusBadge>
            ) : (
              <Text as="span" variant="xs" className="text-text-muted">
                —
              </Text>
            );
            return (
              <Grid key={analyte.id} cols={{ initial: 1, sm: 12 }} gap={{ initial: 2, sm: 3 }} px={3} py={3} className="items-center">
                <HStack justify="between" gap={3} className="min-w-0 sm:col-span-5">
                  <VStack gap={0.5} className="min-w-0">
                    <label htmlFor={inputId} className="truncate text-sm font-medium text-foreground">
                      {analyte.name}
                    </label>
                    <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                      Ref. {formatRange(analyte)}
                    </Text>
                  </VStack>
                  <Box className="shrink-0 sm:hidden">{flagNode}</Box>
                </HStack>
                <HStack gap={2} className="sm:col-span-5">
                  <Input
                    id={inputId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    required
                    value={raw}
                    onChange={(event) => setValues((current) => ({ ...current, [analyte.id]: event.target.value }))}
                    aria-describedby={flag ? `${inputId}-flag` : undefined}
                    className={cn('h-9 text-sm tabular-nums', flag === 'High' && 'border-error', flag === 'Low' && 'border-info')}
                  />
                  <Text as="span" variant="xs" className="w-14 shrink-0 text-text-muted">
                    {analyte.unit}
                  </Text>
                </HStack>
                <Flex justify="end" className="hidden sm:col-span-2 sm:flex" id={`${inputId}-flag`}>
                  {flagNode}
                </Flex>
              </Grid>
            );
          })}
        </VStack>
      )}

      <HStack justify="end" gap={2}>
        <Button type="submit" size="sm" disabled={!complete}>
          <ButtonLabel icon={PaperPlaneTilt}>Release results</ButtonLabel>
        </Button>
      </HStack>
    </VStack>
  );
}

function ReleasedResults({ order }: { order: TestOrder }) {
  const analytes = order.analytes ?? [];
  return (
    <VStack gap={3}>
      <HStack justify="start">
        <DoneMark>Results released to {order.referrer}</DoneMark>
      </HStack>
      {analytes.length > 0 ? (
        <VStack gap={0} className="divide-y divide-border/70 rounded-lg border border-border/70">
          {analytes.map((a) => {
            const flag = flagFor(a, a.value);
            return (
              <HStack key={a.id} justify="between" gap={3} px={3} py={2.5}>
                <VStack gap={0.5} className="min-w-0">
                  <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                    {a.name}
                  </Text>
                  <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                    Ref. {formatRange(a)}
                  </Text>
                </VStack>
                <HStack gap={2} className="shrink-0">
                  <Text as="span" variant="sm" className="whitespace-nowrap tabular-nums text-foreground">
                    {a.value ?? '—'} {a.unit}
                  </Text>
                  {flag && <StatusBadge tone={flagTone[flag]}>{flag}</StatusBadge>}
                </HStack>
              </HStack>
            );
          })}
        </VStack>
      ) : (
        <Box px={4} py={3} className="rounded-lg border border-border/70">
          <Text variant="sm" className="text-foreground">
            {order.findings ?? 'Report filed.'}
          </Text>
        </Box>
      )}
    </VStack>
  );
}

export function OrderDetailDialog({ order, onOpenChange, onAdvance, onRelease }: OrderDetailDialogProps) {
  const next = order ? nextStage(order.stage) : null;
  return (
    <Dialog open={order !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl">
        {order && (
          <VStack gap={5}>
            <DialogHeader className="space-y-2 pr-8 text-left">
              <HStack gap={2} wrap="wrap">
                <Text as="span" variant="xs" className="font-mono text-text-muted">
                  {order.id}
                </Text>
                <StatusBadge tone={priorityTone[order.priority]}>{order.priority}</StatusBadge>
                <StatusBadge tone={stageTone[order.stage]}>{order.stage}</StatusBadge>
              </HStack>
              <DialogTitle className="text-lg font-semibold text-foreground">{order.test}</DialogTitle>
              <DialogDescription className="text-sm text-text-muted">
                {order.patient} · {order.age}
                {order.sex} · {order.clinicalNote}
              </DialogDescription>
            </DialogHeader>

            <StageTimeline order={order} />

            <Grid cols={{ initial: 2, sm: 4 }} gap={4} p={4} className="rounded-lg border border-border/70">
              <DetailItem label="Referring doctor">{order.referrer}</DetailItem>
              <DetailItem label="Department">{order.department}</DetailItem>
              <DetailItem label="Specimen">{order.specimen}</DetailItem>
              <DetailItem label="Turnaround">
                <span className={cn('tabular-nums', order.stage !== 'Released' && tatTone(order) === 'error' && 'text-error')}>
                  {formatMinutes(order.elapsedMins)} of {formatMinutes(order.targetMins)}
                </span>
              </DetailItem>
            </Grid>

            {order.stage === 'Review' && <ResultsForm key={order.id} order={order} onRelease={onRelease} />}
            {order.stage === 'Released' && <ReleasedResults order={order} />}
            {order.stage !== 'Review' && order.stage !== 'Released' && next && (
              <HStack
                direction={{ initial: 'col', sm: 'row' }}
                align={{ initial: 'stretch', sm: 'center' }}
                justify="between"
                gap={3}
                p={4}
                className="rounded-lg border border-border/70"
              >
                <Text as="span" variant="sm" className="text-text-muted">
                  Results can be entered once the order reaches Review.
                </Text>
                <Button size="sm" className="shrink-0" onClick={() => onAdvance(order.id)}>
                  <ButtonLabel icon={ArrowRight}>Move to {next}</ButtonLabel>
                </Button>
              </HStack>
            )}
          </VStack>
        )}
      </DialogContent>
    </Dialog>
  );
}
