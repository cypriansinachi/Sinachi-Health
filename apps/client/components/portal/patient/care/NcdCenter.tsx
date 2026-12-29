'use client';

import * as React from 'react';
import { CheckCircle, Circle, Plus } from '@phosphor-icons/react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Grid,
  Heading,
  HStack,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { PageHeader, PortalPage, ProgressBar, SectionCard, surfaceClass } from '@/components/portal/shared/PortalKit';
import { ncdPrograms, type NcdMetric, type NcdProgram, type NcdReading } from '@/lib/mocks/patient-resources';
import { Eyebrow, FlashNotice, fieldLabelClass, formatCount, formatDay, textareaClass, useFlash } from './care-ui';

function latest(metric: NcdMetric): NcdReading | undefined {
  return metric.readings[metric.readings.length - 1];
}

function onTarget(metric: NcdMetric, reading: NcdReading) {
  if (metric.max !== undefined && reading.value > metric.max) return false;
  if (metric.min !== undefined && reading.value < metric.min) return false;
  if (metric.paired && metric.max2 !== undefined && (reading.value2 ?? 0) > metric.max2) return false;
  return true;
}

function formatReading(metric: NcdMetric, reading: NcdReading) {
  if (metric.paired) return `${reading.value}/${reading.value2}`;
  return metric.unit === 'steps' ? formatCount(reading.value) : String(reading.value);
}

export function NcdCenter() {
  const [programs, setPrograms] = React.useState<NcdProgram[]>(ncdPrograms);
  const [logFor, setLogFor] = React.useState<string | null>(null);
  const { flash, notify } = useFlash();

  const active = programs.filter((p) => p.status === 'Active');
  const recommended = programs.filter((p) => p.status === 'Recommended');

  const update = (id: string, fn: (p: NcdProgram) => NcdProgram) =>
    setPrograms((prev) => prev.map((p) => (p.id === id ? fn(p) : p)));

  const toggleGoal = (programId: string, index: number) =>
    update(programId, (p) => ({ ...p, goals: p.goals.map((g, i) => (i === index ? { ...g, done: !g.done } : g)) }));

  const enrol = (program: NcdProgram) => {
    update(program.id, (p) => ({ ...p, status: 'Active', week: 1, enrolledSince: '2026-12-29', nextCheckIn: 'Mon 5 Jan, 11:00 AM' }));
    notify(`You’re enrolled in ${program.name}. ${program.nextCheckInWith} will be in touch this week.`);
  };

  const logReading = (programId: string, metricId: string, reading: NcdReading) => {
    const metric = programs.find((p) => p.id === programId)?.metrics.find((m) => m.id === metricId);
    update(programId, (p) => ({
      ...p,
      metrics: p.metrics.map((m) =>
        m.id === metricId ? { ...m, readings: [...m.readings, reading].sort((a, b) => a.date.localeCompare(b.date)) } : m,
      ),
    }));
    setLogFor(null);
    if (metric) {
      const ok = onTarget(metric, reading);
      notify(
        `${metric.label} ${formatReading(metric, reading)} ${metric.unit} saved — ${ok ? 'on target' : 'outside your target; your care team will review it'}`,
        ok ? 'success' : 'info',
      );
    }
  };

  const next = active[0];

  return (
    <PortalPage>
      <PageHeader
        title="Chronic care"
        description={
          next
            ? `${active.length} active programmes. Next check-in ${next.nextCheckIn} with ${next.nextCheckInWith}.`
            : 'Home readings, goals and check-ins for your long-term conditions.'
        }
        actions={
          <Button size="sm" onClick={() => setLogFor(active[0]?.id ?? null)} disabled={!active.length}>
            <Plus size={16} /> Log reading
          </Button>
        }
      />

      <Grid cols={{ initial: 1, xl: 2 }} gap={{ initial: 6, lg: 8 }}>
        {active.map((program) => (
          <ProgramCard key={program.id} program={program} onLog={() => setLogFor(program.id)} onToggleGoal={(i) => toggleGoal(program.id, i)} />
        ))}
      </Grid>

      {recommended.map((program) => (
        <SectionCard key={program.id}>
          <HStack direction={{ initial: 'col', md: 'row' }} align={{ initial: 'start', md: 'center' }} justify="between" gap={4}>
            <VStack gap={1}>
              <Text as="span" variant="sm" className="font-medium text-foreground">
                Recommended: {program.name}
              </Text>
              <Text variant="sm" className="text-text-muted">
                Suggested after your December lipid profile. {program.totalWeeks} weeks with {program.careTeam[0].name} — free with Sinachi Care+.
              </Text>
            </VStack>
            <Button size="sm" variant="outline" onClick={() => enrol(program)} className="shrink-0">
              Enrol
            </Button>
          </HStack>
        </SectionCard>
      ))}

      <Dialog open={Boolean(logFor)} onOpenChange={(open) => !open && setLogFor(null)}>
        {logFor && <LogReadingDialog programs={active} initialProgramId={logFor} onSubmit={logReading} />}
      </Dialog>

      <FlashNotice flash={flash} />
    </PortalPage>
  );
}

function ProgramCard({
  program,
  onLog,
  onToggleGoal,
}: {
  program: NcdProgram;
  onLog: () => void;
  onToggleGoal: (index: number) => void;
}) {
  const progress = Math.round((program.week / program.totalWeeks) * 100);
  return (
    <VStack as="article" gap={0} className={cn(surfaceClass, 'overflow-hidden')}>
      <VStack gap={6} p={{ initial: 5, lg: 6 }} className="flex-1">
        <VStack gap={3}>
          <HStack justify="between" align="baseline" gap={3}>
            <Heading as="h2" size="6" className="text-[15px] font-semibold">
              {program.name}
            </Heading>
            <Text as="span" variant="caption" className="shrink-0 text-text-muted">
              Week {program.week} of {program.totalWeeks}
            </Text>
          </HStack>
          <ProgressBar value={progress} className="h-1.5" />
          <Text as="span" variant="caption" className="text-text-muted">
            {program.condition} · coordinated by {program.careTeam[1]?.name ?? program.careTeam[0].name}
          </Text>
        </VStack>

        <Grid cols={2} gap={4}>
          {program.metrics.map((metric) => (
            <MetricSummary key={metric.id} metric={metric} />
          ))}
        </Grid>

        <VStack gap={2}>
          <Eyebrow>This week’s goals</Eyebrow>
          <VStack gap={0.5}>
            {program.goals.map((goal, index) => (
              <HStack
                asChild
                key={goal.label}
                gap={2}
                px={2}
                py={1.5}
                className="-mx-2 rounded-lg text-left transition-colors hover:bg-surface-muted/60"
              >
                <button type="button" role="checkbox" aria-checked={goal.done} onClick={() => onToggleGoal(index)}>
                  {goal.done ? (
                    <CheckCircle size={16} weight="fill" className="shrink-0 text-brand-primary" aria-hidden />
                  ) : (
                    <Circle size={16} className="shrink-0 text-text-muted" aria-hidden />
                  )}
                  <Text as="span" variant="sm" className={goal.done ? 'text-text-muted' : 'text-foreground'}>
                    {goal.label}
                  </Text>
                </button>
              </HStack>
            ))}
          </VStack>
        </VStack>
      </VStack>

      <HStack justify="between" gap={3} px={{ initial: 5, lg: 6 }} py={4} className="border-t border-border/70">
        <VStack gap={0} className="min-w-0">
          <Text as="span" variant="sm" className="truncate text-foreground">
            Check-in {program.nextCheckIn}
          </Text>
          <Text as="span" variant="caption" className="truncate text-text-muted">
            with {program.nextCheckInWith}
          </Text>
        </VStack>
        <Button size="sm" variant="outline" onClick={onLog} className="shrink-0">
          Log reading
        </Button>
      </HStack>
    </VStack>
  );
}

function MetricSummary({ metric }: { metric: NcdMetric }) {
  const last = latest(metric);
  const previous = metric.readings[metric.readings.length - 2];
  const ok = last ? onTarget(metric, last) : true;
  return (
    <VStack gap={1} className="min-w-0">
      <Text as="span" variant="caption" className="text-text-muted">
        {metric.label}
      </Text>
      <HStack gap={1} align="baseline">
        <Text as="span" className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
          {last ? formatReading(metric, last) : '—'}
        </Text>
        <Text as="span" variant="caption" className="text-text-muted">
          {metric.unit}
        </Text>
      </HStack>
      <Text as="span" variant="caption" className={ok ? 'text-text-muted' : 'text-warning'}>
        {ok ? 'On target' : 'Off target'} · goal {metric.target}
      </Text>
      {previous && (
        <Text as="span" variant="caption" className="text-text-muted">
          Was {formatReading(metric, previous)} on {formatDay(previous.date, { year: false })}
        </Text>
      )}
    </VStack>
  );
}

function LogReadingDialog({
  programs,
  initialProgramId,
  onSubmit,
}: {
  programs: NcdProgram[];
  initialProgramId: string;
  onSubmit: (programId: string, metricId: string, reading: NcdReading) => void;
}) {
  const [programId, setProgramId] = React.useState(initialProgramId);
  const program = programs.find((p) => p.id === programId) ?? programs[0];
  const [metricId, setMetricId] = React.useState(program.metrics[0].id);
  const metric = program.metrics.find((m) => m.id === metricId) ?? program.metrics[0];
  // Initialised only when the dialog opens on the client, so no hydration concerns.
  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [value, setValue] = React.useState('');
  const [value2, setValue2] = React.useState('');
  const [note, setNote] = React.useState('');

  const num = Number(value);
  const num2 = Number(value2);
  const valid =
    value !== '' && Number.isFinite(num) && num > 0 && (!metric.paired || (value2 !== '' && Number.isFinite(num2) && num2 > 0));

  const changeProgram = (id: string) => {
    setProgramId(id);
    const nextProgram = programs.find((p) => p.id === id);
    if (nextProgram) setMetricId(nextProgram.metrics[0].id);
    setValue('');
    setValue2('');
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    onSubmit(program.id, metric.id, { date, value: num, value2: metric.paired ? num2 : undefined });
  };

  const last = latest(metric);

  return (
    <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="text-lg font-semibold">Log a reading</DialogTitle>
        <DialogDescription>Readings go to your care team’s weekly review.</DialogDescription>
      </DialogHeader>

      <VStack asChild gap={4}>
        <form onSubmit={submit}>
          <Grid cols={{ initial: 1, sm: 2 }} gap={3}>
            <VStack gap={1.5}>
              <Text as="span" className={fieldLabelClass}>
                Programme
              </Text>
              <Select value={program.id} onValueChange={changeProgram}>
                <SelectTrigger aria-label="Programme" className="text-left h-10 rounded-lg text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {programs.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </VStack>
            <VStack gap={1.5}>
              <Text as="span" className={fieldLabelClass}>
                Measurement
              </Text>
              <Select value={metric.id} onValueChange={setMetricId}>
                <SelectTrigger aria-label="Measurement" className="text-left h-10 rounded-lg text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {program.metrics.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </VStack>
          </Grid>

          <Grid cols={metric.paired ? { initial: 2, sm: 3 } : { initial: 1, sm: 2 }} gap={3}>
            <VStack gap={1.5}>
              <label htmlFor="reading-value" className={fieldLabelClass}>
                {metric.paired ? 'Systolic' : metric.label} ({metric.unit})
              </label>
              <Input
                id="reading-value"
                inputMode="decimal"
                type="number"
                step="any"
                min={0}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={last ? String(last.value) : ''}
                required
              />
            </VStack>
            {metric.paired && (
              <VStack gap={1.5}>
                <label htmlFor="reading-value2" className={fieldLabelClass}>
                  Diastolic ({metric.unit})
                </label>
                <Input
                  id="reading-value2"
                  inputMode="decimal"
                  type="number"
                  step="any"
                  min={0}
                  value={value2}
                  onChange={(e) => setValue2(e.target.value)}
                  placeholder={last?.value2 ? String(last.value2) : ''}
                  required
                />
              </VStack>
            )}
            <VStack gap={1.5} className={metric.paired ? 'col-span-2 sm:col-span-1' : undefined}>
              <label htmlFor="reading-date" className={fieldLabelClass}>
                Date
              </label>
              <Input id="reading-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </VStack>
          </Grid>

          <Text variant="caption" className="text-text-muted">
            Your goal: {metric.target} {metric.unit}
          </Text>

          <VStack gap={1.5}>
            <label htmlFor="reading-note" className={fieldLabelClass}>
              Note <span className="font-normal text-text-muted">(optional)</span>
            </label>
            <textarea
              id="reading-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Taken after a long drive"
              className={textareaClass}
            />
          </VStack>

          <HStack justify="end">
            <Button type="submit" size="sm" disabled={!valid}>
              Save reading
            </Button>
          </HStack>
        </form>
      </VStack>
    </DialogContent>
  );
}
