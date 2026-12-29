import { Box, cn } from '@sinachi/ui';

interface SwitchProps {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}

/** Accessible on/off switch built on a native button. */
export function Switch({ id, checked, onCheckedChange, label }: SwitchProps) {
  return (
    <Box asChild className={cn('relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors', checked ? 'bg-brand-primary' : 'bg-border')}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onCheckedChange(!checked)}
      >
        <Box
          as="span"
          className={cn(
            'absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0',
          )}
        />
      </button>
    </Box>
  );
}
