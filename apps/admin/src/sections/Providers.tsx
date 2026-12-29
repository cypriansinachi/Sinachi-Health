import { useState } from 'react';
import { DotsThree } from '@phosphor-icons/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Box,
  Grid,
  cn,
} from '@sinachi/ui';
import { Page, PageHeader, SectionCard, Toolbar } from '../components/shared/Page';
import { SearchField } from '../components/shared/SearchField';
import { FilterSelect, type SelectOption } from '../components/shared/FilterSelect';
import { SegmentedControl } from '../components/shared/SegmentedControl';
import { Cell, DataTable, type Column } from '../components/shared/DataTable';
import { StatusBadge } from '../components/shared/StatusBadge';
import { IconButton } from '../components/shared/IconButton';
import { useAdminStore } from '../store/adminStore';
import { useProviderActions } from '../hooks/useProviderActions';
import { Rating } from '../components/shared/Rating';
import { CITIES, PROVIDER_TYPE_LABEL, type City, type Provider, type ProviderStatus, type ProviderType } from '../data/types';
import { PROVIDER_STATUS } from '../lib/status';
import { formatDate, groupThousands } from '../lib/format';
import { useOpenDetail, useSectionQuery } from '../lib/params';
import { menuContentClass, menuItemClass } from '../lib/styles';

type TypeFilter = ProviderType | 'all';
type CityFilter = City | 'all';
type StatusFilter = ProviderStatus | 'all';

const TYPE_OPTIONS: SelectOption<TypeFilter>[] = [
  { value: 'all', label: 'All types' },
  ...(Object.keys(PROVIDER_TYPE_LABEL) as ProviderType[]).map((t) => ({ value: t, label: PROVIDER_TYPE_LABEL[t] })),
];

const CITY_OPTIONS: SelectOption<CityFilter>[] = [
  { value: 'all', label: 'All cities' },
  ...CITIES.map((c) => ({ value: c, label: c })),
];

function RowActions({ provider }: { provider: Provider }) {
  const openDetail = useOpenDetail();
  const { suspend, reactivate } = useProviderActions();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton aria-label={`Actions for ${provider.name}`} onClick={(event) => event.stopPropagation()} className="-my-1 ml-auto size-8">
          <DotsThree size={18} weight="bold" />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn(menuContentClass, 'w-44')} onClick={(event) => event.stopPropagation()}>
        <DropdownMenuItem className={menuItemClass} onSelect={() => openDetail('providers', provider.id)}>
          View details
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {provider.status === 'active' ? (
          <DropdownMenuItem className={cn(menuItemClass, 'text-error focus:text-error')} onSelect={() => suspend(provider)}>
            Suspend
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem className={menuItemClass} onSelect={() => reactivate(provider)}>
            Reactivate
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const columns: Column<Provider>[] = [
  { key: 'name', header: 'Name', render: (p) => <Cell primary={p.name} secondary={p.detail} /> },
  { key: 'type', header: 'Type', render: (p) => PROVIDER_TYPE_LABEL[p.type] },
  { key: 'city', header: 'City', render: (p) => p.city },
  { key: 'rating', header: 'Rating', render: (p) => <Rating provider={p} /> },
  { key: 'volume', header: 'Last 30 days', align: 'right', className: 'tabular-nums', render: (p) => groupThousands(p.volume30d) },
  { key: 'joined', header: 'Joined', className: 'tabular-nums', render: (p) => formatDate(p.joinedAt) },
  { key: 'status', header: 'Status', render: (p) => <StatusBadge {...PROVIDER_STATUS[p.status]} /> },
  { key: 'actions', header: 'Actions', srOnlyHeader: true, align: 'right', render: (p) => <RowActions provider={p} /> },
];

export function ProvidersSection() {
  const providers = useAdminStore((s) => s.providers);
  const openDetail = useOpenDetail();
  const [query, setQuery] = useSectionQuery();
  const [type, setType] = useState<TypeFilter>('all');
  const [city, setCity] = useState<CityFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');

  const q = query.trim().toLowerCase();
  const rows = providers.filter(
    (p) =>
      (type === 'all' || p.type === type) &&
      (city === 'all' || p.city === city) &&
      (status === 'all' || p.status === status) &&
      (!q || p.name.toLowerCase().includes(q) || p.detail.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)),
  );
  const suspended = providers.filter((p) => p.status === 'suspended').length;

  return (
    <Page>
      <PageHeader
        title="Providers"
        description={`${groupThousands(providers.length)} facilities and doctors on the platform, ${suspended} suspended.`}
      />
      <SectionCard flush>
        <Toolbar>
          <SearchField
            id="provider-search"
            label="Search providers"
            value={query}
            onChange={(value) => setQuery(value || null)}
            placeholder="Search by name, specialty or ID"
          />
          <Grid cols={2} gap={2} className="md:flex md:flex-nowrap md:items-center">
            <Box className="col-span-2 md:col-span-1">
            <SegmentedControl
              label="Filter by status"
              value={status}
              onChange={setStatus}
              options={[
                { value: 'all', label: 'All' },
                { value: 'active', label: 'Active' },
                { value: 'suspended', label: 'Suspended' },
              ]}
            />
            </Box>
            <FilterSelect label="Filter by type" value={type} options={TYPE_OPTIONS} onChange={setType} className="md:w-40" />
            <FilterSelect label="Filter by city" value={city} options={CITY_OPTIONS} onChange={setCity} className="md:w-36" />
          </Grid>
        </Toolbar>
        <DataTable
          caption="Provider directory"
          columns={columns}
          rows={rows}
          getRowKey={(p) => p.id}
          onRowClick={(p) => openDetail('providers', p.id)}
          minWidth="min-w-[980px]"
        />
      </SectionCard>
    </Page>
  );
}
