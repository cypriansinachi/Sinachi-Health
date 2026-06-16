'use client';

import * as React from 'react';
import {
  CalendarPlus,
  CaretRight,
  ClipboardText,
  FirstAid,
  Flask,
  Heartbeat,
  Hospital,
  MagnifyingGlass,
  MapPin,
  Pulse,
  Users,
} from '@phosphor-icons/react';
import type { IconProps } from '@phosphor-icons/react';
import { Heading, Text, VStack, HStack, Grid, cn } from '@sinachi/ui';
import {
  medicalRecords,
  ncdPrograms,
  providerDirectory,
  tribeGroups,
} from '@/lib/mocks/patient-resources';

export function PatientProviderDirectory() {
  const [query, setQuery] = React.useState('');
  const [type, setType] = React.useState('All');
  const providerTypes = ['All', 'Doctor', 'Hospital', 'Pharmacy', 'Diagnostic Center'];
  const filteredProviders = providerDirectory.filter((provider) => {
    const typeMatch = type === 'All' || provider.type === type;
    const text = [provider.name, provider.type, provider.specialty, provider.city, ...provider.tags].join(' ').toLowerCase();
    return typeMatch && text.includes(query.toLowerCase());
  });

  return (
    <PatientPageShell
      title="Find Provider"
      description="Doctors, hospitals, pharmacies, and diagnostic centers connected to your care journey."
      icon={FirstAid}
    >
      <SearchToolbar query={query} onQueryChange={setQuery} placeholder="Search neurology, pharmacy, MRI, hospital..." />
      <FilterRail options={providerTypes} value={type} onChange={setType} />
      <Grid cols={{ initial: 1, lg: 2 }} gap={4}>
        {filteredProviders.map((provider) => (
          <article key={provider.id} className="rounded-2xl border border-border/60 bg-surface/85 p-5 shadow-sm transition-all hover:border-brand-primary/30 hover:shadow-premium">
            <VStack gap={4}>
              <HStack align="start" justify="between" gap={4}>
                <HStack align="center" gap={3}>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary/10 text-brand-primary">
                    {provider.type === 'Hospital' ? <Hospital size={23} weight="duotone" /> : <FirstAid size={23} weight="duotone" />}
                  </div>
                  <VStack gap={0.5}>
                    <Text variant="sm" className="font-black">{provider.name}</Text>
                    <Text variant="xs" className="text-text-muted/55">{provider.specialty}</Text>
                  </VStack>
                </HStack>
                <span className="rounded-full bg-brand-accent/10 px-2.5 py-1 text-[11px] font-black text-brand-accent">
                  {provider.rating.toFixed(1)}
                </span>
              </HStack>
              <HStack gap={3} className="flex-wrap">
                <InfoPill icon={MapPin} label={`${provider.city} · ${provider.distanceKm} km`} />
                <InfoPill icon={CalendarPlus} label={provider.availability} />
              </HStack>
              <TagRow tags={provider.tags} />
              <button className="flex h-10 items-center justify-center gap-2 rounded-xl border border-brand-primary/25 bg-brand-primary/5 text-xs font-black text-brand-primary transition-colors hover:bg-brand-primary hover:text-white">
                View slots
                <CaretRight size={14} weight="bold" />
              </button>
            </VStack>
          </article>
        ))}
      </Grid>
    </PatientPageShell>
  );
}

export function PatientMedicalRecords() {
  return (
    <PatientPageShell
      title="Medical Records"
      description="Diagnostics, imaging, medication notes, and clinician-reviewed summaries."
      icon={ClipboardText}
    >
      <Grid cols={{ initial: 1, lg: 2 }} gap={4}>
        {medicalRecords.map((record) => (
          <article key={record.id} className="rounded-2xl border border-border/60 bg-surface/85 p-5 shadow-sm">
            <VStack gap={4}>
              <HStack align="start" justify="between" gap={4}>
                <HStack align="center" gap={3}>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-secondary/10 text-brand-secondary">
                    {record.category === 'Laboratory' ? <Flask size={23} weight="duotone" /> : <ClipboardText size={23} weight="duotone" />}
                  </div>
                  <VStack gap={0.5}>
                    <Text variant="sm" className="font-black">{record.title}</Text>
                    <Text variant="xs" className="text-text-muted/55">{record.category} · {record.date}</Text>
                  </VStack>
                </HStack>
                <StatusPill value={record.status} />
              </HStack>
              <Text variant="sm" className="leading-relaxed text-text-muted/70">{record.summary}</Text>
              <HStack align="center" justify="between" className="rounded-xl bg-surface-muted/35 px-3 py-2">
                <Text variant="xs" className="font-bold text-text-muted/60">{record.owner}</Text>
                <Text variant="xs" className="font-black text-brand-primary">Reviewed</Text>
              </HStack>
            </VStack>
          </article>
        ))}
      </Grid>
    </PatientPageShell>
  );
}

export function PatientNcdCenter() {
  return (
    <PatientPageShell
      title="NCD Care"
      description="Chronic-care prevention, home monitoring, and coach-supported habit programs."
      icon={Heartbeat}
    >
      <Grid cols={{ initial: 1, lg: 3 }} gap={4}>
        {ncdPrograms.map((program) => (
          <article key={program.id} className="rounded-2xl border border-border/60 bg-surface/85 p-5 shadow-sm">
            <VStack gap={5}>
              <HStack align="center" justify="between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary/10 text-brand-primary">
                  <Pulse size={24} weight="duotone" />
                </div>
                <StatusPill value={program.status} />
              </HStack>
              <VStack gap={1.5}>
                <Text variant="sm" className="font-black">{program.name}</Text>
                <Text variant="xs" className="text-text-muted/55">{program.condition}</Text>
              </VStack>
              <TagRow tags={program.focus} />
              <VStack gap={2}>
                <HStack align="center" justify="between">
                  <Text variant="xs" className="font-bold text-text-muted/45">Program progress</Text>
                  <Text variant="xs" className="font-black text-brand-primary">{program.progress}%</Text>
                </HStack>
                <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                  <div className="h-full rounded-full bg-brand-primary" style={{ width: `${program.progress}%` }} />
                </div>
              </VStack>
              <Text variant="xs" className="rounded-xl bg-surface-muted/35 px-3 py-2 font-bold text-text-muted/65">
                Coach: {program.coach}
              </Text>
            </VStack>
          </article>
        ))}
      </Grid>
    </PatientPageShell>
  );
}

export function PatientTribeHub() {
  return (
    <PatientPageShell
      title="Sinachi Tribe"
      description="Moderated wellness circles, education sessions, and patient support groups."
      icon={Users}
    >
      <Grid cols={{ initial: 1, lg: 3 }} gap={4}>
        {tribeGroups.map((group) => (
          <article key={group.id} className="rounded-2xl border border-border/60 bg-surface/85 p-5 shadow-sm transition-all hover:border-brand-accent/35 hover:shadow-premium">
            <VStack gap={5}>
              <HStack align="center" justify="between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-accent/10 text-brand-accent">
                  <Users size={24} weight="duotone" />
                </div>
                <Text variant="xs" className="font-black text-brand-primary">{group.members} members</Text>
              </HStack>
              <VStack gap={1.5}>
                <Text variant="sm" className="font-black">{group.name}</Text>
                <Text variant="xs" className="leading-relaxed text-text-muted/60">{group.topic}</Text>
              </VStack>
              <TagRow tags={group.tags} />
              <VStack gap={1} className="rounded-xl bg-surface-muted/35 px-3 py-3">
                <Text variant="xs" className="font-bold text-text-muted/55">Hosted by {group.host}</Text>
                <Text variant="xs" className="font-black text-foreground">{group.schedule}</Text>
              </VStack>
            </VStack>
          </article>
        ))}
      </Grid>
    </PatientPageShell>
  );
}

function PatientPageShell({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<IconProps>;
  children: React.ReactNode;
}) {
  return (
    <VStack gap={{ initial: 6, lg: 7 }} pb={20}>
      <HStack align="center" gap={4}>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary/10 text-brand-primary">
          <Icon size={28} weight="duotone" />
        </div>
        <VStack gap={1}>
          <Heading size="4" as="h1" className="font-black tracking-tight">{title}</Heading>
          <Text variant="sm" className="max-w-2xl text-text-muted/70">{description}</Text>
        </VStack>
      </HStack>
      {children}
    </VStack>
  );
}

function SearchToolbar({
  query,
  onQueryChange,
  placeholder,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <MagnifyingGlass size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted/35" />
      <input
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-2xl border border-border bg-surface px-11 text-sm font-bold outline-none placeholder:text-text-muted/35 focus:border-brand-primary/60"
      />
    </div>
  );
}

function FilterRail({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={cn(
            'h-10 shrink-0 rounded-xl border px-4 text-xs font-black transition-colors',
            value === option
              ? 'border-brand-primary bg-brand-primary text-white'
              : 'border-border bg-surface text-text-muted/65 hover:border-brand-primary/40 hover:text-brand-primary',
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function InfoPill({ icon: Icon, label }: { icon: React.ComponentType<IconProps>; label: string }) {
  return (
    <HStack align="center" gap={1.5} className="rounded-full bg-surface-muted/45 px-3 py-1.5">
      <Icon size={13} weight="bold" className="text-brand-primary" />
      <Text variant="micro" className="font-bold text-text-muted/60">{label}</Text>
    </HStack>
  );
}

function StatusPill({ value }: { value: string }) {
  const isAction = /action|watch|recommended/i.test(value);
  return (
    <span className={cn(
      'rounded-full px-2.5 py-1 text-[11px] font-black',
      isAction ? 'bg-brand-accent/10 text-brand-accent' : 'bg-brand-primary/10 text-brand-primary',
    )}>
      {value}
    </span>
  );
}

function TagRow({ tags }: { tags: string[] }) {
  return (
    <HStack gap={2} className="flex-wrap">
      {tags.map((tag) => (
        <span key={tag} className="rounded-full bg-surface-muted/60 px-2.5 py-1 text-[11px] font-bold text-text-muted/60">
          {tag}
        </span>
      ))}
    </HStack>
  );
}
