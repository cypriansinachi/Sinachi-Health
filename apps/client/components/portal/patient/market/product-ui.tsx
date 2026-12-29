'use client';

import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import {
  Bandaids,
  Drop,
  Eyedropper,
  FirstAidKit,
  Grains,
  Heartbeat,
  Minus,
  Moon,
  OrangeSlice,
  Pill,
  Plus,
  Pulse,
  ShieldCheck,
  Thermometer,
} from '@phosphor-icons/react';
import { Flex, HStack, Text, cn } from '@sinachi/ui';
import type { MarketplaceProduct, ProductIcon } from '@/lib/marketplace/data';

const productIcons: Record<ProductIcon, PhosphorIcon> = {
  'bp-monitor': Heartbeat,
  glucose: Drop,
  thermometer: Thermometer,
  'pulse-oximeter': Pulse,
  tablets: Pill,
  capsules: Pill,
  drops: Eyedropper,
  hydration: Drop,
  fruit: OrangeSlice,
  grains: Grains,
  support: Bandaids,
  'first-aid': FirstAidKit,
  sleep: Moon,
};

/** Consistent, always-available product art: a quiet 16:10 tile with the product's icon. */
export function ProductArt({
  product,
  size = 'md',
  className,
}: {
  product: MarketplaceProduct;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const Icon = productIcons[product.icon];
  return (
    <Flex
      align="center"
      justify="center"
      aria-hidden
      className={cn(
        'bg-surface-muted/70 text-text-muted',
        size === 'md' ? 'aspect-video w-full' : 'size-12 shrink-0 rounded-lg',
        className,
      )}
    >
      <Icon size={size === 'md' ? 44 : 22} weight="light" />
    </Flex>
  );
}

export function PharmacistNote({ className }: { className?: string }) {
  return (
    <HStack as="span" gap={1} className={cn('text-text-muted', className)}>
      <ShieldCheck size={12} aria-hidden />
      <Text as="span" variant="caption" className="text-text-muted">
        Pharmacist review
      </Text>
    </HStack>
  );
}

export function maxQuantity(product: MarketplaceProduct) {
  // The checkout API caps each line at 10 units.
  return Math.min(product.stock, 10);
}

export function QuantityStepper({
  product,
  quantity,
  onChange,
  size = 'md',
}: {
  product: MarketplaceProduct;
  quantity: number;
  onChange: (quantity: number) => void;
  size?: 'sm' | 'md';
}) {
  const max = maxQuantity(product);
  // Outer height matches the neighbouring button: h-9 (sm) or h-10 (md).
  const btn =
    'aspect-square h-full rounded-md text-text-medium transition-colors hover:bg-surface-muted disabled:pointer-events-none disabled:opacity-40';
  return (
    <HStack
      gap={0.5}
      p={0.5}
      justify="between"
      className={cn('rounded-lg border border-border bg-surface', size === 'md' ? 'h-10' : 'h-9')}
      role="group"
      aria-label={`Quantity of ${product.name}`}
    >
      <Flex asChild align="center" justify="center" className={btn}>
        <button type="button" onClick={() => onChange(quantity - 1)} aria-label={quantity === 1 ? `Remove ${product.name}` : 'Decrease quantity'}>
          <Minus size={14} aria-hidden />
        </button>
      </Flex>
      <Text as="span" variant="sm" className="w-7 text-center font-medium tabular-nums text-foreground" aria-live="polite">
        {quantity}
      </Text>
      <Flex asChild align="center" justify="center" className={btn}>
        <button type="button" onClick={() => onChange(quantity + 1)} disabled={quantity >= max} aria-label="Increase quantity">
          <Plus size={14} aria-hidden />
        </button>
      </Flex>
    </HStack>
  );
}
