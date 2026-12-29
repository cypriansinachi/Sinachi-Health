import type { ReactNode } from 'react';
import { Box, Grid, HStack, Text, VStack, cn } from '@sinachi/ui';
import { EmptyState } from './Page';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right';
  /** Hide the header text visually (kept for screen readers). */
  srOnlyHeader?: boolean;
  className?: string;
  /**
   * Role in the stacked phone layout. Defaults: the first column is the title, `status` sits
   * beside it, actions (`actions` or a hidden-header column) go top right, everything else becomes a label/value pair.
   */
  mobile?: 'title' | 'badge' | 'actions' | 'detail' | 'hidden';
}

function mobileRole<T>(column: Column<T>, index: number): NonNullable<Column<T>['mobile']> {
  if (column.mobile) return column.mobile;
  if (index === 0) return 'title';
  if (column.key === 'status') return 'badge';
  if (column.key === 'actions' || column.srOnlyHeader) return 'actions';
  return 'detail';
}

interface DataTableProps<T> {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyHint?: string;
  minWidth?: string;
}

const alignClass = { left: 'text-left', right: 'text-right' } as const;

/** Semantic table from md up; a stacked card list on phones. Place inside a flush SectionCard. */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  onRowClick,
  emptyTitle = 'No results',
  emptyHint = 'Try a different search or filter.',
  minWidth = 'min-w-[760px]',
}: DataTableProps<T>) {
  if (rows.length === 0) return <EmptyState title={emptyTitle} hint={emptyHint} />;

  const roles = columns.map((column, index) => ({ column, role: mobileRole(column, index) }));
  const titleCol = roles.find((r) => r.role === 'title')?.column;
  const badgeCol = roles.find((r) => r.role === 'badge')?.column;
  const actionsCol = roles.find((r) => r.role === 'actions')?.column;
  const details = roles.filter((r) => r.role === 'detail').map((r) => r.column);

  return (
    <>
    <VStack as="ul" gap={0} aria-label={caption} className="divide-y divide-border/60 md:hidden">
      {rows.map((row) => (
        <Box
          as="li"
          key={getRowKey(row)}
          px={4}
          py={4}
          onClick={onRowClick ? () => onRowClick(row) : undefined}
          className={cn(onRowClick && 'cursor-pointer active:bg-surface-muted/60')}
        >
          <VStack gap={3}>
            <HStack align="start" justify="between" gap={3}>
              <Box className="min-w-0 flex-1">{titleCol?.render(row)}</Box>
              {badgeCol && <Box className="shrink-0 pt-0.5">{badgeCol.render(row)}</Box>}
              {actionsCol && (
                <Box className="-mr-2 -mt-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {actionsCol.render(row)}
                </Box>
              )}
            </HStack>
            {details.length > 0 && (
              <Grid as="dl" cols={2} gap={3} className="gap-x-4">
                {details.map((column) => (
                  <VStack key={column.key} gap={0.5} className="min-w-0">
                    <dt className="text-xs text-text-muted">{column.header}</dt>
                    <dd className={cn('min-w-0 truncate text-sm text-text-medium', column.className)}>{column.render(row)}</dd>
                  </VStack>
                ))}
              </Grid>
            )}
          </VStack>
        </Box>
      ))}
    </VStack>

    <Box className="relative hidden w-full overflow-x-auto md:block">
      <table className={cn('w-full border-collapse text-sm', minWidth)}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border/60">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'h-10 whitespace-nowrap px-3 text-xs font-medium text-text-muted first:pl-4 last:pr-4 lg:first:pl-5 lg:last:pr-5',
                  alignClass[column.align ?? 'left'],
                )}
              >
                {column.srOnlyHeader ? <span className="sr-only">{column.header}</span> : column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn('transition-colors', onRowClick && 'cursor-pointer hover:bg-surface-muted/50')}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    'h-11 whitespace-nowrap px-3 text-text-medium first:pl-4 last:pr-4 lg:first:pl-5 lg:last:pr-5',
                    alignClass[column.align ?? 'left'],
                    column.className,
                  )}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
    </>
  );
}

/** Primary text with an optional muted second line. */
export function Cell({ primary, secondary }: { primary: ReactNode; secondary?: ReactNode }) {
  return (
    <VStack gap={0} className="min-w-0 py-1.5">
      <Text as="span" variant="sm" className="truncate font-medium text-foreground">
        {primary}
      </Text>
      {secondary && (
        <Text as="span" variant="xs" className="truncate text-text-muted">
          {secondary}
        </Text>
      )}
    </VStack>
  );
}
