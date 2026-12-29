import { MagnifyingGlass } from '@phosphor-icons/react';
import { Box, Input, cn } from '@sinachi/ui';
import { controlInputClass } from '../../lib/styles';

interface SearchFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchField({ id, label, value, onChange, placeholder, className }: SearchFieldProps) {
  return (
    <Box className={cn('relative w-full md:max-w-xs', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <MagnifyingGlass
        size={16}
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-muted"
      />
      <Input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={controlInputClass('pl-9')}
      />
    </Box>
  );
}
