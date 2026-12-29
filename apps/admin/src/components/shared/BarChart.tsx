import { Box, Flex, HStack, Text, VStack, cn } from '@sinachi/ui';
import { compactNumber, groupThousands } from '../../lib/format';

export interface BarDatum {
  key: string;
  label: string;
  /** Long label for tooltips and the screen-reader table. */
  fullLabel: string;
  value: number;
  /** Render as an in-progress (lighter) bar. */
  partial?: boolean;
}

interface BarChartProps {
  data: BarDatum[];
  max: number;
  ticks: number[];
  caption: string;
  unit: string;
}

/**
 * Single-series bar chart in plain CSS. Bars are focusable and show a tooltip
 * on hover or focus; a visually hidden table carries the same numbers.
 */
export function BarChart({ data, max, ticks, caption, unit }: BarChartProps) {
  return (
    <VStack gap={2} className="flex-1">
      <Box className="relative min-h-52 flex-1">
        {ticks.map((tick) => (
          <Box
            key={tick}
            aria-hidden
            className="pointer-events-none absolute left-10 right-0 border-t border-border/50"
            style={{ bottom: `${(tick / max) * 100}%` }}
          >
            <Text
              as="span"
              variant="xs"
              className="absolute -left-10 -top-2 w-8 text-right text-[11px] leading-4 tabular-nums text-text-muted"
            >
              {compactNumber(tick)}
            </Text>
          </Box>
        ))}

        <HStack align="end" gap={{ initial: 1, sm: 2 }} pl={10} className="absolute inset-0">
          {data.map((d) => {
            const pct = Math.max((d.value / max) * 100, 0.5);
            return (
              <Flex
                key={d.key}
                align="end"
                tabIndex={0}
                aria-label={`${d.fullLabel}: ${groupThousands(d.value)} ${unit}`}
                className="group relative h-full flex-1 outline-none"
              >
                <Box
                  className={cn(
                    'w-full rounded-t-[4px] transition-colors',
                    d.partial
                      ? 'bg-brand-primary/30 group-hover:bg-brand-primary/45 group-focus-visible:bg-brand-primary/45'
                      : 'bg-brand-primary/80 group-hover:bg-brand-primary group-focus-visible:bg-brand-primary',
                  )}
                  style={{ height: `${pct}%` }}
                />
                <VStack
                  gap={0}
                  px={2}
                  py={1}
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-border/80 bg-surface opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  style={{ bottom: `calc(${pct}% + 6px)` }}
                >
                  <Text as="span" variant="xs" className="font-medium tabular-nums text-foreground">
                    {groupThousands(d.value)} {unit}
                  </Text>
                  <Text as="span" variant="xs" className="text-text-muted">
                    {d.fullLabel}
                  </Text>
                </VStack>
              </Flex>
            );
          })}
        </HStack>
      </Box>

      <HStack gap={{ initial: 1, sm: 2 }} pl={10} aria-hidden>
        {data.map((d, index) => (
          <Text
            key={d.key}
            as="span"
            variant="xs"
            className="flex-1 whitespace-nowrap text-center text-[11px] tabular-nums text-text-muted"
          >
            {index % 2 === (data.length - 1) % 2 ? d.label : ''}
          </Text>
        ))}
      </HStack>

      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">{unit}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <td>{d.fullLabel}</td>
              <td>{groupThousands(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </VStack>
  );
}
