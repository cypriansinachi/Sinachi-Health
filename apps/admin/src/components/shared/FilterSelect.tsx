import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, cn } from '@sinachi/ui';
import { menuContentClass, selectItemClass, selectTriggerClass } from '../../lib/styles';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface FilterSelectProps<T extends string> {
  id?: string;
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/** Compact select used in toolbars and settings forms. */
export function FilterSelect<T extends string>({ id, label, value, options, onChange, className }: FilterSelectProps<T>) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as T)}>
      <SelectTrigger id={id} aria-label={label} className={cn(selectTriggerClass, 'w-full md:w-40', className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className={menuContentClass}>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className={selectItemClass}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
