'use client';

import * as React from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { ArrowClockwise, CheckCircle, HourglassMedium, Receipt, XCircle } from '@phosphor-icons/react';
import { Box, Button, Flex, HStack, Heading, Text, VStack, cn } from '@sinachi/ui';
import { ActionLink, formatNaira } from '@/components/portal/hospital/OperationsKit';
import { PortalPage, surfaceClass, type Tone } from '@/components/portal/shared/PortalKit';
import { clearCart, useStoredOrder } from './cart-store';

export type CheckoutOutcome = 'success' | 'failed' | 'cancelled' | 'pending';

const copy: Record<CheckoutOutcome, { icon: PhosphorIcon; tone: Tone; title: string; body: string }> = {
  success: {
    icon: CheckCircle,
    tone: 'success',
    title: 'Payment received — thank you!',
    body: 'Your Care Market order is confirmed. We’ll text you when it’s on the way.',
  },
  pending: {
    icon: HourglassMedium,
    tone: 'warning',
    title: 'Confirming your payment',
    body: 'Bank transfers and USSD payments can take a few minutes to confirm. You won’t be charged twice.',
  },
  failed: {
    icon: XCircle,
    tone: 'error',
    title: 'Payment didn’t go through',
    body: 'Your card or bank declined the payment and nothing was charged. Your cart is saved, so you can try again.',
  },
  cancelled: {
    icon: XCircle,
    tone: 'neutral',
    title: 'Checkout cancelled',
    body: 'You left the payment page before paying. Your cart is saved whenever you’re ready.',
  },
};

const iconWrap: Record<Tone, string> = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  error: 'bg-error/10 text-error',
  neutral: 'bg-surface-muted text-text-muted',
  brand: 'bg-brand-primary/10 text-brand-primary',
  secondary: 'bg-brand-secondary/15 text-brand-primary',
  accent: 'bg-brand-accent/10 text-brand-accent',
  info: 'bg-info/10 text-info',
};

interface CheckoutReturnProps {
  outcome: CheckoutOutcome;
  txRef?: string;
  practice: boolean;
}

export function CheckoutReturn({ outcome, txRef, practice }: CheckoutReturnProps) {
  const order = useStoredOrder();
  const matchingOrder = order && (!txRef || order.txRef === txRef) ? order : null;
  const { icon: Icon, tone, title, body } = copy[outcome];

  // A completed payment empties the cart; failures keep it so the patient can retry.
  React.useEffect(() => {
    if (outcome === 'success') clearCart();
  }, [outcome]);

  const steps = [
    { label: 'Payment', done: outcome === 'success' },
    ...(matchingOrder?.pharmacistReview ? [{ label: 'Pharmacist review', done: false }] : []),
    { label: 'Packed', done: false },
    { label: 'Out for delivery', done: false },
  ];

  return (
    <PortalPage className="mx-auto w-full max-w-2xl">
      <VStack gap={0} className={surfaceClass}>
        <VStack gap={5} p={{ initial: 5, md: 6 }} className="items-center text-center">
          <Flex align="center" justify="center" className={cn('size-12 rounded-full', iconWrap[tone])}>
            <Icon size={24} aria-hidden />
          </Flex>
          <VStack gap={2} className="items-center">
            <Heading as="h1" size="4" className="font-semibold">
              {title}
            </Heading>
            <Text variant="sm" className="max-w-md text-text-muted">
              {body}
            </Text>
          </VStack>
          {(txRef || practice) && (
            <HStack gap={2} wrap="wrap" justify="center" className="text-text-muted">
              <Receipt size={14} aria-hidden />
              <Text as="span" variant="caption" className="text-text-muted">
                {txRef && (
                  <>
                    Reference <span className="font-mono text-text-medium">{txRef}</span>
                  </>
                )}
                {txRef && practice ? ' · ' : ''}
                {practice ? 'Practice mode, no money moved' : ''}
              </Text>
            </HStack>
          )}
        </VStack>

        {outcome === 'success' && (
          <Box px={{ initial: 5, md: 6 }} pb={6}>
            <HStack as="ol" gap={2} aria-label="Order progress" className="w-full">
              {steps.map((step, index) => (
                <VStack as="li" key={step.label} gap={1.5} className="min-w-0 flex-1">
                  <Box className={cn('h-1 rounded-full', step.done ? 'bg-brand-primary' : index === 1 ? 'bg-brand-primary/30' : 'bg-surface-muted')} />
                  <Text as="span" variant="caption" className={cn('truncate', step.done ? 'text-foreground' : 'text-text-muted')}>
                    {step.label}
                  </Text>
                </VStack>
              ))}
            </HStack>
          </Box>
        )}

        {matchingOrder && matchingOrder.items.length > 0 && (
          <VStack gap={0} className="border-t border-border/70">
            <Box px={{ initial: 5, md: 6 }} pt={5}>
              <Text as="span" variant="sm" className="font-medium text-foreground">
                Order summary
              </Text>
            </Box>
            <VStack gap={0} className="divide-y divide-border/70" px={{ initial: 5, md: 6 }} py={2}>
              {matchingOrder.items.map((item) => (
                <HStack key={item.id} justify="between" gap={3} py={2.5}>
                  <Text as="span" variant="sm" className="min-w-0 truncate text-text-medium">
                    {item.quantity} × {item.name}
                  </Text>
                  <Text as="span" variant="sm" className="shrink-0 tabular-nums text-foreground">
                    {formatNaira(item.price * item.quantity)}
                  </Text>
                </HStack>
              ))}
              <HStack justify="between" gap={3} py={3}>
                <Text as="span" variant="sm" className="font-medium text-foreground">
                  Total {outcome === 'success' ? 'paid' : 'due'}
                </Text>
                <Text as="span" variant="sm" className="font-semibold tabular-nums text-foreground">
                  {formatNaira(matchingOrder.total)}
                </Text>
              </HStack>
            </VStack>
            {matchingOrder.pharmacistReview && outcome === 'success' && (
              <Box px={{ initial: 5, md: 6 }} pb={5}>
                <Text variant="caption" className="text-text-muted">
                  Your medicines are with a Sinachi pharmacist for review. Most orders are cleared within an hour.
                </Text>
              </Box>
            )}
          </VStack>
        )}

        <HStack
          direction={{ initial: 'col', sm: 'row' }}
          align={{ initial: 'stretch', sm: 'center' }}
          justify="center"
          gap={2}
          px={{ initial: 5, md: 6 }}
          py={5}
          className="border-t border-border/70"
        >
          {outcome === 'pending' && (
            <Button size="sm" variant="outline" onClick={() => window.location.reload()}>
              <ArrowClockwise size={16} /> Check again
            </Button>
          )}
          {outcome === 'success' && (
            <ActionLink href="/portal/patient" variant="outline">
              Go to dashboard
            </ActionLink>
          )}
          <ActionLink href="/portal/patient/marketplace" variant="primary">
            {outcome === 'success' ? 'Continue shopping' : outcome === 'pending' ? 'Back to Care Market' : 'Return to cart'}
          </ActionLink>
        </HStack>
      </VStack>
    </PortalPage>
  );
}
