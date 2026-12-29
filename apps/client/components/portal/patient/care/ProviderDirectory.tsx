'use client';

import * as React from 'react';
import { useQueryState } from 'nuqs';
import { ArrowSquareOut, CalendarPlus, SealCheck, Star, VideoCamera } from '@phosphor-icons/react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Grid,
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
import { modalParsers } from '@/components/modals/config';
import { useRouter } from '@/i18n/routing';
import { ActionLink, formatNaira } from '@/components/portal/hospital/OperationsKit';
import { Avatar, EmptyHint, FilterPills, ListGroup, PageHeader, PortalPage, SectionCard } from '@/components/portal/shared/PortalKit';
import { PROVIDER_TYPES, providerDirectory, type Provider, type ProviderType } from '@/lib/mocks/patient-resources';
import { Field, SearchInput, formatCount } from './care-ui';
import { gateway } from '@/lib/gateway/client';

const TYPE_FILTERS = ['All', ...PROVIDER_TYPES] as const;
type TypeFilter = (typeof TYPE_FILTERS)[number];

const SORTS = { nearest: 'Nearest first', rating: 'Highest rated', soonest: 'Soonest available' } as const;
type SortKey = keyof typeof SORTS;

const typeLabel: Record<ProviderType, string> = {
  Doctor: 'Doctor',
  Hospital: 'Hospital',
  Pharmacy: 'Pharmacy',
  'Diagnostic Center': 'Diagnostic centre',
};

const sorters: Record<SortKey, (a: Provider, b: Provider) => number> = {
  nearest: (a, b) => a.distanceKm - b.distanceKm,
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  soonest: (a, b) => a.nextSlotInHours - b.nextSlotInHours,
};

export function ProviderDirectory() {
  const [query, setQuery] = React.useState('');
  const [sort, setSort] = React.useState<SortKey>('nearest');
  const [videoOnly, setVideoOnly] = React.useState(false);
  const [profileId, setProfileId] = React.useState<string | null>(null);
  // Starts from the bundled list (matches the server render), then shows the live
  // directory, which includes providers an admin has just approved.
  const [providers, setProviders] = React.useState<Provider[]>(providerDirectory);
  React.useEffect(() => {
    let cancelled = false;
    gateway<Provider[]>('/providers')
      .then((rows) => {
        if (!cancelled && rows.length) setProviders(rows);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  const router = useRouter();
  const [, setAppointment] = useQueryState('appointment', modalParsers.appointment);
  // Synced to `?type=` so sidebar shortcuts (Doctors, Hospitals, …) deep-link into a filter.
  const [typeParam, setTypeParam] = useQueryState('type');
  const type: TypeFilter = TYPE_FILTERS.includes(typeParam as TypeFilter) ? (typeParam as TypeFilter) : 'All';
  const setType = (value: TypeFilter) => setTypeParam(value === 'All' ? null : value);

  const needle = query.trim().toLowerCase();
  const matchesText = (p: Provider) =>
    !needle ||
    [p.name, p.type, p.specialty, p.facility ?? '', p.area, ...p.services, ...p.hmos, ...p.languages]
      .join(' ')
      .toLowerCase()
      .includes(needle);
  const base = providers.filter((p) => matchesText(p) && (!videoOnly || p.telehealth));
  const results = base.filter((p) => type === 'All' || p.type === type).sort(sorters[sort]);
  const counts = TYPE_FILTERS.reduce(
    (acc, t) => ({ ...acc, [t]: t === 'All' ? base.length : base.filter((p) => p.type === t).length }),
    {} as Record<TypeFilter, number>,
  );
  const profile = providers.find((p) => p.id === profileId) ?? null;

  const book = () => {
    setProfileId(null);
    void setAppointment('new');
  };
  const clearFilters = () => {
    setQuery('');
    setVideoOnly(false);
    void setTypeParam(null);
  };

  return (
    <PortalPage>
      <PageHeader
        title="Find a provider"
        description="Doctors, hospitals, pharmacies and diagnostic centres in Lagos that can see your Sinachi record."
        actions={
          <Button size="sm" onClick={book}>
            <CalendarPlus size={16} /> Book a visit
          </Button>
        }
      />

      <VStack gap={4}>
        <HStack direction={{ initial: 'col', md: 'row' }} align={{ initial: 'stretch', md: 'center' }} gap={3}>
          <SearchInput
            id="provider-search"
            label="Search providers"
            value={query}
            onChange={setQuery}
            placeholder="Search by name, specialty, area or HMO"
            className="md:flex-1"
          />
          <HStack gap={2}>
            <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
              <SelectTrigger aria-label="Sort providers" className="text-left h-9 min-w-0 flex-1 rounded-lg text-sm md:w-44 md:flex-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SORTS) as SortKey[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {SORTS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <HStack
              asChild
              gap={1.5}
              px={3}
              className={cn(
                'h-9 shrink-0 rounded-lg border text-sm font-medium transition-colors',
                videoOnly
                  ? 'border-brand-primary bg-brand-primary/5 text-brand-primary'
                  : 'border-border bg-surface text-text-medium hover:bg-surface-muted hover:text-foreground',
              )}
            >
              <button type="button" aria-pressed={videoOnly} onClick={() => setVideoOnly((v) => !v)}>
                <VideoCamera size={16} weight={videoOnly ? 'fill' : 'regular'} aria-hidden />
                Video visits
              </button>
            </HStack>
          </HStack>
        </HStack>
        <FilterPills label="Filter by provider type" options={TYPE_FILTERS} value={type} onChange={setType} counts={counts} />
      </VStack>

      <SectionCard
        title={`${results.length} ${results.length === 1 ? 'provider' : 'providers'}`}
        description={SORTS[sort]}
        flush
      >
        {results.length === 0 ? (
          <VStack gap={3} pb={8} className="items-center">
            <EmptyHint>No providers match these filters. Try another area, specialty or type.</EmptyHint>
            <Button size="sm" variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          </VStack>
        ) : (
          <ListGroup>
            {results.map((provider) => (
              <ProviderRow
                key={provider.id}
                provider={provider}
                onView={() => setProfileId(provider.id)}
                onBook={book}
                onShop={() => router.push('/portal/patient/marketplace')}
              />
            ))}
          </ListGroup>
        )}
      </SectionCard>

      <Dialog open={Boolean(profile)} onOpenChange={(open) => !open && setProfileId(null)}>
        {profile && <ProviderProfile provider={profile} onBook={book} />}
      </Dialog>
    </PortalPage>
  );
}

function feeLabel(provider: Provider) {
  if (!provider.fee) return 'No booking fee';
  return `${provider.type === 'Diagnostic Center' ? 'From ' : ''}${formatNaira(provider.fee)}`;
}

function ProviderRow({
  provider,
  onView,
  onBook,
  onShop,
}: {
  provider: Provider;
  onView: () => void;
  onBook: () => void;
  onShop: () => void;
}) {
  return (
    <HStack
      direction={{ initial: 'col', md: 'row' }}
      align={{ initial: 'stretch', md: 'center' }}
      gap={{ initial: 3, md: 6 }}
      px={{ initial: 5, lg: 6 }}
      py={4}
    >
      <HStack gap={3} className="min-w-0 flex-1">
        <Avatar name={provider.name} />
        <VStack gap={0.5} className="min-w-0">
          <HStack gap={1.5} className="min-w-0">
            <Text as="span" variant="sm" className="truncate font-medium text-foreground">
              {provider.name}
            </Text>
            {provider.verified && (
              <SealCheck size={14} className="shrink-0 text-text-muted" aria-label="Verified provider" />
            )}
          </HStack>
          <Text as="span" variant="caption" className="truncate text-text-muted">
            {provider.type === 'Doctor' ? provider.specialty : typeLabel[provider.type]} · {provider.area} · {provider.distanceKm} km
          </Text>
        </VStack>
      </HStack>

      {/* Phones: the slot column starts on the avatar's left edge and gives way to the buttons. */}
      <HStack justify="between" gap={4} className="min-w-0 md:shrink-0">
        <VStack gap={0.5} className="min-w-0 md:w-44 md:text-right">
          <Text as="span" variant="sm" className="truncate text-foreground">
            {provider.nextSlot}
          </Text>
          <HStack as="span" gap={1} className="text-text-muted md:justify-end">
            <Star size={12} aria-hidden />
            <Text as="span" variant="caption" className="truncate tabular-nums text-text-muted">
              {provider.rating.toFixed(1)} · {feeLabel(provider)}
            </Text>
          </HStack>
        </VStack>
        <HStack gap={1} className="shrink-0">
          <Button
            size="sm"
            variant="ghost"
            onClick={onView}
            aria-label={`View profile of ${provider.name}`}
            className="font-medium text-text-medium hover:bg-surface-muted hover:text-foreground"
          >
            Profile
          </Button>
          {provider.type === 'Pharmacy' ? (
            <Button size="sm" variant="outline" onClick={onShop} aria-label={`Shop at ${provider.name}`} className="font-medium">
              Shop
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={onBook} aria-label={`Book with ${provider.name}`} className="font-medium">
              Book
            </Button>
          )}
        </HStack>
      </HStack>
    </HStack>
  );
}

function ProviderProfile({ provider, onBook }: { provider: Provider; onBook: () => void }) {
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${provider.address}, Lagos`)}`;
  return (
    <DialogContent className="max-h-[90vh] max-w-xl gap-0 overflow-y-auto p-0">
      <VStack gap={6} p={{ initial: 5, md: 6 }}>
        <HStack gap={3} pr={8}>
          <Avatar name={provider.name} className="size-10" />
          <VStack gap={1} className="min-w-0">
            <DialogTitle className="text-lg font-semibold leading-tight">{provider.name}</DialogTitle>
            <DialogDescription>
              {typeLabel[provider.type]} · {provider.specialty}
            </DialogDescription>
          </VStack>
        </HStack>

        <VStack gap={2}>
          <HStack gap={1.5} className="text-text-muted">
            <Star size={14} aria-hidden />
            <Text as="span" variant="sm" className="text-text-medium">
              {provider.rating.toFixed(1)} from {formatCount(provider.reviews)} reviews
              {provider.yearsExperience ? ` · ${provider.yearsExperience} years’ experience` : ''}
              {provider.telehealth ? ' · Video visits' : ''}
            </Text>
          </HStack>
          <Text variant="sm" className="leading-relaxed text-text-medium">
            {provider.about}
          </Text>
        </VStack>

        <Grid cols={{ initial: 1, sm: 2 }} gapX={6} gapY={4} pt={5} className="border-t border-border/70">
          <Field label="Address">{provider.address}</Field>
          <Field label="Opening hours">{provider.hours}</Field>
          <Field label="Next available">{provider.nextSlot}</Field>
          <Field label="Fee">{provider.fee ? `${feeLabel(provider)}${provider.type === 'Diagnostic Center' ? '' : ' per visit'}` : 'No booking fee'}</Field>
          <Field label="Languages">{provider.languages.join(', ')}</Field>
          <Field label="HMOs accepted">{provider.hmos.join(', ')}</Field>
        </Grid>

        <Field label="Services">{provider.services.join(' · ')}</Field>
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
        <HStack
          asChild
          gap={1.5}
          justify="center"
          px={3}
          className="h-9 rounded-lg border border-border bg-surface text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
        >
          <a href={mapsHref} target="_blank" rel="noopener noreferrer">
            <ArrowSquareOut size={16} aria-hidden /> Directions
          </a>
        </HStack>
        {provider.type === 'Pharmacy' ? (
          <ActionLink href="/portal/patient/marketplace" variant="primary">
            Shop this pharmacy
          </ActionLink>
        ) : (
          <Button size="sm" onClick={onBook}>
            <CalendarPlus size={16} /> Book appointment
          </Button>
        )}
      </HStack>
    </DialogContent>
  );
}
