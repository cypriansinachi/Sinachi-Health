'use client';

import * as React from 'react';
import { CalendarX, ListChecks, Package, ShoppingCart, Warning } from '@phosphor-icons/react';
import { Button, HStack, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, VStack, cn } from '@sinachi/ui';
import {
  FilterPills,
  PageHeader,
  PortalPage,
  ProgressBar,
  SectionCard,
  StatGrid,
  type StatItem,
} from '@/components/portal/shared/PortalKit';
import {
  ActionLink,
  ButtonLabel,
  CellStack,
  DataTable,
  DoneMark,
  FlagText,
  SearchField,
  Toolbar,
  formatDate,
  groupThousands,
  rowActionClass,
  type Column,
} from '@/components/portal/hospital/OperationsKit';
import { PHARMACY_FACILITY, inventory, inventoryCategories, type InventoryItem } from '@/lib/mocks/pharmacy';
import { isLowStock, stockPercent, stockTone } from './pharmacy-utils';

// Start of today in UTC, so the server and the browser agree on expiry dates regardless of time zone.
const NOW = new Date();
const TODAY_UTC = Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth(), NOW.getUTCDate());
const DAY_MS = 86_400_000;
const EXPIRY_WINDOW_DAYS = 60;

const viewFilters = ['All stock', 'Low stock', 'Expiring soon'] as const;
type ViewFilter = (typeof viewFilters)[number];

const ALL_CATEGORIES = 'all';

/** ISO date (yyyy-mm-dd) the batch expires on. */
function expiryDate(item: InventoryItem) {
  return new Date(TODAY_UTC + item.expiresInDays * DAY_MS).toISOString().slice(0, 10);
}

const isExpiringSoon = (item: InventoryItem) => item.expiresInDays <= EXPIRY_WINDOW_DAYS;

export function PharmacyInventory() {
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<string>(ALL_CATEGORIES);
  const [view, setView] = React.useState<ViewFilter>('All stock');
  const [requested, setRequested] = React.useState<Set<string>>(() => new Set());

  const requestReorder = (id: string) =>
    setRequested((current) => {
      const next = new Set(current);
      next.add(id);
      return next;
    });

  const viewCounts: Record<ViewFilter, number> = {
    'All stock': inventory.length,
    'Low stock': inventory.filter(isLowStock).length,
    'Expiring soon': inventory.filter(isExpiringSoon).length,
  };

  const q = query.trim().toLowerCase();
  const rows = inventory
    .filter((item) => {
      if (category !== ALL_CATEGORIES && item.category !== category) return false;
      if (view === 'Low stock' && !isLowStock(item)) return false;
      if (view === 'Expiring soon' && !isExpiringSoon(item)) return false;
      const text = `${item.drug} ${item.form} ${item.supplier} ${item.batch}`.toLowerCase();
      return !q || text.includes(q);
    })
    .sort((a, b) => (view === 'Expiring soon' ? a.expiresInDays - b.expiresInDays : 0));

  const stats: StatItem[] = [
    { icon: Package, label: 'Active SKUs', value: `${inventory.length}`, hint: `${inventoryCategories.length} categories` },
    { icon: Warning, label: 'Low stock', value: `${viewCounts['Low stock']}`, hint: 'Needs replenishment', delta: '+3', upIsGood: false },
    { icon: CalendarX, label: 'Expiring soon', value: `${viewCounts['Expiring soon']}`, hint: 'Within 60 days' },
    { icon: ShoppingCart, label: 'Reorders', value: `${requested.size}`, hint: 'Requested this session' },
  ];

  const columns: Column<InventoryItem>[] = [
    { key: 'drug', header: 'Drug', render: (item) => <CellStack primary={item.drug} secondary={`${item.form} · Batch ${item.batch}`} /> },
    { key: 'category', header: 'Category', render: (item) => item.category },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      className: 'min-w-32',
      render: (item) => (
        <VStack gap={1.5} align="end" className="w-full">
          <Text as="span" variant="sm" className={cn('whitespace-nowrap tabular-nums', isLowStock(item) ? 'font-medium text-error' : 'text-foreground')}>
            {groupThousands(item.stock)}{' '}
            <Text as="span" variant="xs" className="text-text-muted">
              {item.unit}
            </Text>
          </Text>
          <ProgressBar value={stockPercent(item)} tone={stockTone(item)} className="hidden h-1.5 md:block" />
        </VStack>
      ),
    },
    { key: 'reorder', header: 'Reorder at', align: 'right', render: (item) => groupThousands(item.reorderLevel) },
    {
      key: 'expiry',
      header: 'Expiry',
      render: (item) => (
        <VStack gap={0.5} align={{ initial: 'end', md: 'start' }} className="whitespace-nowrap">
          <Text as="span" variant="sm" className="tabular-nums text-text-medium">
            {formatDate(expiryDate(item))}
          </Text>
          {isExpiringSoon(item) && (
            <FlagText size="xs" tone={item.expiresInDays <= 30 ? 'error' : 'warning'}>
              In {item.expiresInDays} days
            </FlagText>
          )}
        </VStack>
      ),
    },
    { key: 'supplier', header: 'Supplier', className: 'min-w-36', render: (item) => item.supplier },
    {
      key: 'action',
      header: 'Actions',
      srOnlyHeader: true,
      align: 'right',
      render: (item) =>
        requested.has(item.id) ? (
          <DoneMark tone="info">Reorder requested</DoneMark>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => requestReorder(item.id)}
            aria-label={`Request reorder of ${item.drug} from ${item.supplier}`}
            className={rowActionClass}
          >
            <ButtonLabel icon={ShoppingCart}>Reorder</ButtonLabel>
          </Button>
        ),
    },
  ];

  return (
    <PortalPage>
      <PageHeader
        eyebrow={PHARMACY_FACILITY}
        title="Inventory"
        description="Stock on hand against reorder levels, batch expiry and supplier. Reorder in one tap."
        actions={
          <ActionLink href="/portal/pharmacy/queue" icon={ListChecks}>
            Rx queue
          </ActionLink>
        }
      />

      <StatGrid items={stats} />

      <SectionCard flush title="Stock on hand" description="Bar shows stock relative to three times the reorder level">
        <Toolbar>
          <FilterPills label="Inventory view" options={viewFilters} value={view} onChange={setView} counts={viewCounts} />
          <HStack direction={{ initial: 'col', sm: 'row' }} align={{ initial: 'stretch', sm: 'center' }} gap={3} className="w-full lg:w-auto lg:shrink-0">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Filter by category" className="w-full sm:w-44 sm:shrink-0">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
                {inventoryCategories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <SearchField id="inventory-search" label="Search inventory" value={query} onChange={setQuery} placeholder="Search inventory" />
          </HStack>
        </Toolbar>
        <DataTable
          caption="Pharmacy inventory"
          columns={columns}
          rows={rows}
          getRowKey={(item) => item.id}
          minWidth="min-w-[960px]"
          emptyMessage="No items match these filters."
        />
      </SectionCard>
    </PortalPage>
  );
}
