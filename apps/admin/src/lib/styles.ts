import { cn } from '@sinachi/ui';

/** Quiet input styling shared by admin form controls (overrides the shared Input defaults). */
export function controlInputClass(extra?: string) {
  return cn(
    'h-9 rounded-lg border-border/80 px-3 text-sm transition-colors duration-150 hover:border-border focus:border-brand-primary/60 focus:ring-2 focus:ring-brand-primary/15',
    extra,
  );
}

/** Select trigger matching the input controls. */
export const selectTriggerClass =
  'h-9 rounded-lg border-border/80 bg-surface px-3 text-sm font-medium tracking-normal text-foreground hover:bg-surface-muted/60';

export const selectItemClass =
  'rounded-md text-sm font-medium tracking-normal focus:bg-surface-muted focus:text-foreground data-[selected]:bg-surface-muted data-[selected]:text-foreground';

/** Dropdown menu overrides: calmer type and neutral focus state. */
export const menuContentClass = 'rounded-xl border-border/80 p-1';
export const menuItemClass =
  'rounded-md px-2.5 py-1.5 text-sm font-medium tracking-normal text-text-medium focus:bg-surface-muted focus:text-foreground';

/** Calm dialog surface (overrides the shared DialogContent defaults). */
export const dialogContentClass =
  'w-[calc(100vw-2rem)] max-w-lg gap-0 overflow-hidden rounded-xl outline-none border-border/80 bg-surface p-0 shadow-xl backdrop-blur-none sm:rounded-xl';

export const textareaClass =
  'min-h-20 w-full resize-y rounded-lg border border-border/80 bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted focus:border-brand-primary/60 focus:ring-2 focus:ring-brand-primary/15';

export const dangerButtonClass = 'bg-error text-white hover:bg-error/90';
export const dangerOutlineClass = 'text-error hover:bg-error/5 hover:text-error';
