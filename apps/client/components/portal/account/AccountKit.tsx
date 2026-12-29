'use client';

/**
 * Small building blocks shared by the account pages (settings, profile, help).
 * Built on the `@sinachi/ui` layout primitives — spacing via props only.
 */

import * as React from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { CheckCircle, Plus, X } from '@phosphor-icons/react';
import { Box, Button, Flex, HStack, Input, Text, VStack, cn } from '@sinachi/ui';

// ─── Hooks ───────────────────────────────────────────────────────────────────

const noopSubscribe = () => () => {};

/** `true` only after hydration — use to guard values that differ on the server (theme, storage). */
export function useIsClient() {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Returns `[visible, flash]` — call `flash()` from an event handler to show a transient "Saved" pill. */
export function useSavedFlash(duration = 1800) {
  const [visible, setVisible] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const flash = React.useCallback(() => {
    setVisible(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), duration);
  }, [duration]);

  return [visible, flash] as const;
}

// ─── Feedback ────────────────────────────────────────────────────────────────

/**
 * Transient "Saved" confirmation. Rendered as a floating toast so it never takes
 * layout space in the page header while hidden.
 */
export function SavedIndicator({ visible, label = 'Saved' }: { visible: boolean; label?: string }) {
  return (
    <HStack
      gap={2}
      px={3}
      role="status"
      aria-live="polite"
      className={cn(
        'fixed bottom-6 left-1/2 z-[230] h-9 -translate-x-1/2 rounded-lg border border-border/80 bg-surface shadow-premium transition-all duration-200',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
      )}
    >
      <CheckCircle size={16} weight="fill" className="shrink-0 text-success" aria-hidden />
      <Text as="span" variant="sm" className="whitespace-nowrap font-medium text-foreground">
        {visible ? label : ''}
      </Text>
    </HStack>
  );
}

// ─── Controls ────────────────────────────────────────────────────────────────

interface SwitchProps {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Accessible name when no `<label htmlFor>` points at the switch. */
  label?: string;
  disabled?: boolean;
}

export function Switch({ id, checked, onCheckedChange, label, disabled }: SwitchProps) {
  return (
    <Flex
      asChild
      inline
      align="center"
      px={0.5}
      className={cn(
        'h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200',
        'outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'border-brand-primary bg-brand-primary' : 'border-border bg-surface-muted',
      )}
    >
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
      >
        <Box
          as="span"
          aria-hidden
          className={cn(
            'size-[18px] rounded-full bg-surface shadow-sm ring-1 ring-border transition-transform duration-200',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
    </Flex>
  );
}

interface ToggleRowProps {
  id: string;
  title: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  icon?: PhosphorIcon;
  badge?: React.ReactNode;
  disabled?: boolean;
}

/** A labelled switch row for use inside a `ListGroup`. The whole label area toggles the switch. */
export function ToggleRow({ id, title, description, checked, onCheckedChange, icon: Icon, badge, disabled }: ToggleRowProps) {
  return (
    <HStack gap={4} justify="between" align="start" px={{ initial: 5, lg: 6 }} py={4}>
      <HStack gap={3} align="start" className="min-w-0">
        {Icon && <Icon size={18} className="mt-px shrink-0 text-text-muted" aria-hidden />}
        <VStack gap={0.5} className="min-w-0">
          <HStack gap={2} wrap="wrap">
            <label htmlFor={id} className="cursor-pointer text-sm font-medium text-foreground">
              {title}
            </label>
            {badge}
          </HStack>
          {description && (
            <Text variant="xs" className="text-text-muted">
              {description}
            </Text>
          )}
        </VStack>
      </HStack>
      <Box className="shrink-0">
        <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
      </Box>
    </HStack>
  );
}

// ─── Forms ───────────────────────────────────────────────────────────────────

export const textareaClass =
  'min-h-32 w-full resize-y rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted hover:border-text-muted/40 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15';

/** Form selects match the h-10 form inputs they sit beside. */
export const selectTriggerClass = 'h-10';

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

/** Label + control + hint/error. Pass `error` only for controls that don't render their own. */
export function Field({ id, label, hint, error, required, children, className }: FieldProps) {
  return (
    <VStack gap={1.5} className={className}>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {required && (
          <Text as="span" variant="sm" className="text-error" aria-hidden>
            {' '}
            *
          </Text>
        )}
      </label>
      {children}
      {error ? (
        <Text as="small" variant="xs" id={`${id}-error`} className="text-error">
          {error}
        </Text>
      ) : hint ? (
        <Text as="small" variant="xs" id={`${id}-hint`} className="text-text-muted">
          {hint}
        </Text>
      ) : null}
    </VStack>
  );
}

/** Read-only label/value pair for "view" mode of a form. */
export function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <VStack gap={1} className="min-w-0">
      <Text variant="xs" className="text-text-muted">
        {label}
      </Text>
      <Text variant="sm" className="break-words font-medium text-foreground">
        {value || '—'}
      </Text>
    </VStack>
  );
}

// ─── Chips ───────────────────────────────────────────────────────────────────

interface ChipListEditorProps {
  id: string;
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  /** `error` for clinically significant lists (allergies); everything else stays neutral. */
  tone?: 'error' | 'neutral';
  emptyLabel?: string;
}

const chipTone = {
  error: 'border-error/25 bg-error/5 text-error',
  neutral: 'border-border/80 bg-surface-muted/60 text-text-medium',
} as const;

/** Editable chip list: type + Enter (or "Add") to append, × to remove. */
export function ChipListEditor({ id, label, items, onChange, placeholder, tone = 'neutral', emptyLabel }: ChipListEditorProps) {
  const [draft, setDraft] = React.useState('');
  const [error, setError] = React.useState<string | undefined>();

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (value.length > 40) {
      setError('Keep it under 40 characters.');
      return;
    }
    if (items.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setError(`"${value}" is already on the list.`);
      return;
    }
    onChange([...items, value]);
    setDraft('');
    setError(undefined);
  };

  return (
    <VStack gap={3}>
      <HStack gap={2} wrap="wrap" aria-label={label} role="list">
        {items.length === 0 && (
          <Text variant="xs" className="text-text-muted">
            {emptyLabel ?? 'None recorded'}
          </Text>
        )}
        {items.map((item) => (
          <HStack
            key={item}
            role="listitem"
            gap={1}
            pl={2.5}
            pr={1}
            className={cn('h-7 rounded-lg border text-xs font-medium', chipTone[tone])}
          >
            {item}
            <Flex
              asChild
              align="center"
              justify="center"
              className="size-5 rounded-md transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30"
            >
              <button type="button" aria-label={`Remove ${item}`} onClick={() => onChange(items.filter((i) => i !== item))}>
                <X size={12} />
              </button>
            </Flex>
          </HStack>
        ))}
      </HStack>
      <Field id={id} label={`Add ${label.toLowerCase()}`} error={error}>
        <HStack gap={2} align="start">
          <Input
            id={id}
            value={draft}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            onChange={(event) => {
              setDraft(event.target.value);
              if (error) setError(undefined);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                add();
              }
            }}
          />
          <Button type="button" variant="outline" size="md" onClick={add} className="shrink-0 gap-1.5" disabled={!draft.trim()}>
            <Plus size={16} />
            Add
          </Button>
        </HStack>
      </Field>
    </VStack>
  );
}

// ─── In-page navigation ──────────────────────────────────────────────────────

export interface AnchorNavItem {
  id: string;
  label: string;
  icon: PhosphorIcon;
}

/** Sticky "on this page" navigation for long settings-style pages, with scroll-spy. */
export function AnchorNav({ items, label }: { items: AnchorNavItem[]; label: string }) {
  const [active, setActive] = React.useState(items[0]?.id);

  React.useEffect(() => {
    const targets = items.map((item) => document.getElementById(item.id)).filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '0px 0px -60% 0px', threshold: 0 },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [items]);

  return (
    <Flex
      as="nav"
      aria-label={label}
      direction={{ initial: 'row', lg: 'col' }}
      gap={0.5}
      className="-mx-1 overflow-x-auto px-1 [scrollbar-width:none] lg:sticky lg:top-6 lg:mx-0 lg:overflow-visible lg:px-0"
    >
      {items.map(({ id, label: itemLabel, icon: Icon }) => {
        const current = active === id;
        return (
          <HStack
            asChild
            key={id}
            gap={2.5}
            px={3}
            className={cn(
              'h-9 shrink-0 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30',
              current ? 'bg-surface-muted text-foreground' : 'text-text-muted hover:bg-surface-muted/60 hover:text-foreground',
            )}
          >
            <a href={`#${id}`} aria-current={current ? 'location' : undefined} onClick={() => setActive(id)}>
              <Icon size={16} weight={current ? 'fill' : 'regular'} className="shrink-0" />
              {itemLabel}
            </a>
          </HStack>
        );
      })}
    </Flex>
  );
}
