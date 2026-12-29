'use client';

/**
 * ModalShell — the one dialog layout every modal in the portal uses:
 *   header (icon, title, description, optional step indicator)
 *   scrollable body
 *   sticky footer with secondary + primary actions.
 *
 * On phones (< sm) it becomes a full-height sheet (or a bottom sheet for short
 * confirmations). Colours come from theme tokens only, so it works in dark mode.
 */

import * as React from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import {
  Box,
  Button,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Flex,
  Grid,
  HStack,
  Text,
  VStack,
  cn,
  type ButtonProps,
} from '@sinachi/ui';
import type { Tone } from '@/components/portal/shared/PortalKit';

const sizeClass = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
} as const;

const iconToneClass: Partial<Record<Tone, string>> = {
  brand: 'bg-brand-primary/10 text-brand-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  error: 'bg-error/10 text-error',
  info: 'bg-info/10 text-info',
  neutral: 'bg-surface-muted text-text-muted',
};

export interface ModalStep {
  label: string;
}

interface ModalShellProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: PhosphorIcon;
  iconTone?: Tone;
  size?: keyof typeof sizeClass;
  /** `full` = full-height sheet on phones, `auto` = bottom sheet sized to content. */
  sheet?: 'full' | 'auto';
  steps?: ModalStep[];
  currentStep?: number;
  /** Extra content under the title (badges, meta). */
  headerExtra?: React.ReactNode;
  /** Actions on the right of the footer (secondary first, primary last). */
  footer?: React.ReactNode;
  /** Optional content on the left of the footer (e.g. Back, destructive link). */
  footerStart?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function ModalShell({
  title,
  description,
  icon: Icon,
  iconTone = 'brand',
  size = 'md',
  sheet = 'full',
  steps,
  currentStep = 0,
  headerExtra,
  footer,
  footerStart,
  children,
  className,
}: ModalShellProps) {
  return (
    <DialogContent
      {...(description ? {} : { 'aria-describedby': undefined })}
      // Focus the dialog itself on open so the first control does not show a focus ring.
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        (event.currentTarget as HTMLElement | null)?.focus();
      }}
      className={cn(
        // Desktop: centred dialog.
        // The dialog itself takes focus on open; it must not draw a focus ring.
        'flex max-h-[min(calc(100dvh-8rem),46rem)] flex-col gap-0 overflow-hidden border-border/70 bg-surface p-0 outline-none focus:outline-none focus-visible:outline-none sm:rounded-xl',
        sizeClass[size],
        // Phones: sheet anchored to the bottom edge.
        'max-sm:inset-x-0 max-sm:bottom-0 max-sm:left-0 max-sm:top-auto max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:border-x-0 max-sm:border-b-0',
        sheet === 'full' ? 'max-sm:h-dvh max-sm:max-h-dvh max-sm:rounded-none max-sm:border-t-0' : 'max-sm:max-h-[92dvh] max-sm:rounded-t-xl',
        className,
      )}
    >
      <VStack gap={4} px={{ initial: 5, sm: 6 }} pt={{ initial: 5, sm: 6 }} pb={5} className={cn('shrink-0', children ? 'border-b border-border/70' : undefined)}>
        {/* Right padding keeps the title clear of the close button; the step bar spans the full width. */}
        <HStack gap={3} align="start" pr={8}>
          {Icon && (iconTone === 'error' || iconTone === 'warning') && (
            <Flex align="center" justify="center" className={cn('size-10 shrink-0 rounded-lg', iconToneClass[iconTone])}>
              <Icon size={20} aria-hidden />
            </Flex>
          )}
          <VStack gap={1} className="min-w-0">
            <DialogTitle className="text-lg font-semibold leading-snug">{title}</DialogTitle>
            {description && <DialogDescription className="text-sm leading-relaxed">{description}</DialogDescription>}
            {headerExtra && <Box pt={1.5}>{headerExtra}</Box>}
          </VStack>
        </HStack>
        {steps && steps.length > 1 && <StepIndicator steps={steps} current={currentStep} />}
      </VStack>

      {children && (
        <Box px={{ initial: 5, sm: 6 }} py={5} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {children}
        </Box>
      )}

      {(footer || footerStart) && (
        <HStack
          direction={{ initial: 'col-reverse', sm: 'row' }}
          align={{ initial: 'stretch', sm: 'center' }}
          justify="between"
          gap={3}
          px={{ initial: 5, sm: 6 }}
          py={4}
          className="shrink-0 border-t border-border/70 bg-surface"
        >
          {footerStart ? (
            <HStack direction={{ initial: 'col', sm: 'row' }} align={{ initial: 'stretch', sm: 'center' }} gap={2}>
              {footerStart}
            </HStack>
          ) : (
            <Box className="max-sm:hidden" />
          )}
          <HStack direction={{ initial: 'col-reverse', sm: 'row' }} align={{ initial: 'stretch', sm: 'center' }} gap={2}>
            {footer}
          </HStack>
        </HStack>
      )}
    </DialogContent>
  );
}

const stepCols = { 2: 2, 3: 3, 4: 4, 5: 5 } as const;

function StepIndicator({ steps, current }: { steps: ModalStep[]; current: number }) {
  const cols = stepCols[Math.min(5, Math.max(2, steps.length)) as keyof typeof stepCols];
  return (
    <VStack gap={2}>
      <Text as="span" variant="caption" className="text-text-muted sm:hidden">
        Step {current + 1} of {steps.length} · <span className="font-medium text-foreground">{steps[current]?.label}</span>
      </Text>
      <Grid as="ol" cols={cols} gap={2} aria-label={`Step ${current + 1} of ${steps.length}`}>
        {steps.map((step, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'todo';
          return (
            <VStack as="li" key={step.label} gap={2} aria-current={state === 'current' ? 'step' : undefined}>
              <Box
                className={cn(
                  'h-1 rounded-full transition-colors',
                  state === 'todo' ? 'bg-surface-muted' : 'bg-brand-primary',
                  state === 'current' && 'bg-brand-primary',
                )}
              />
              <Text
                as="span"
                variant="caption"
                className={cn(
                  'hidden truncate sm:block',
                  state === 'current' ? 'font-medium text-foreground' : state === 'done' ? 'text-brand-primary' : 'text-text-muted',
                )}
              >
                {step.label}
              </Text>
            </VStack>
          );
        })}
      </Grid>
    </VStack>
  );
}

type ActionTone = 'primary' | 'secondary' | 'danger' | 'ghost' | 'ghost-danger';

/** Footer button with consistent sizing across all modals. */
export function ModalAction({ tone = 'primary', className, ...props }: Omit<ButtonProps, 'variant' | 'size'> & { tone?: ActionTone }) {
  const variant = tone === 'secondary' ? 'outline' : tone === 'ghost' || tone === 'ghost-danger' ? 'ghost' : 'primary';
  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      className={cn(
        'h-10 rounded-lg px-4 font-medium active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
        tone === 'secondary' && 'bg-surface text-foreground hover:border-brand-primary/40 hover:bg-surface-muted',
        tone === 'danger' && 'bg-error text-text-light hover:bg-error/90',
        tone === 'ghost' && 'text-text-medium hover:bg-surface-muted hover:text-foreground',
        tone === 'ghost-danger' && 'text-error hover:bg-error/10',
        className,
      )}
      {...props}
    />
  );
}

/** Centered success / result state for the body of a modal. */
export function ModalResult({
  icon: Icon,
  tone = 'success',
  title,
  children,
}: {
  icon: PhosphorIcon;
  tone?: Tone;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <VStack gap={4} align="center" py={6} className="text-center">
      <Flex align="center" justify="center" className={cn('size-12 rounded-full', iconToneClass[tone])}>
        <Icon size={24} aria-hidden />
      </Flex>
      <VStack gap={1.5} align="center">
        <Text as="span" className="text-lg font-semibold text-foreground">
          {title}
        </Text>
        {children && (
          <Text variant="sm" className="max-w-sm text-pretty text-text-muted">
            {children}
          </Text>
        )}
      </VStack>
    </VStack>
  );
}
