import { HStack, Text, cn } from '@sinachi/ui';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <HStack
      role="radiogroup"
      aria-label={label}
      gap={0.5}
      p={0.5}
      className="w-fit max-w-full overflow-x-auto rounded-lg border border-border/80 bg-surface-muted/60 no-scrollbar"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <HStack
            asChild
            key={option.value}
            gap={1.5}
            px={3}
            className={cn(
              'h-7 shrink-0 whitespace-nowrap rounded-md text-sm transition-colors',
              active
                ? 'bg-surface font-medium text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                : 'text-text-muted hover:text-foreground',
            )}
          >
            <button type="button" role="radio" aria-checked={active} onClick={() => onChange(option.value)}>
              {option.label}
              {option.count !== undefined && (
                <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                  {option.count}
                </Text>
              )}
            </button>
          </HStack>
        );
      })}
    </HStack>
  );
}
