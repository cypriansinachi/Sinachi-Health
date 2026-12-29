'use client';

import { CreditCard, LockSimple, ShieldCheck, ShoppingCart, Truck, WarningCircle } from '@phosphor-icons/react';
import { Box, Button, Heading, HStack, Spinner, Text, VStack, cn } from '@sinachi/ui';
import { formatNaira } from '@/components/portal/hospital/OperationsKit';
import type { MarketplaceProduct } from '@/lib/marketplace/data';
import { ProductArt, QuantityStepper } from './product-ui';

export interface CartLine {
  product: MarketplaceProduct;
  quantity: number;
}

export function cartTotals(lines: CartLine[]) {
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  // Standard Lagos delivery is included in the Care Market price; the checkout
  // API charges exactly the subtotal, so the total shown here matches the charge.
  const delivery = 0;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

interface CartSummaryProps {
  lines: CartLine[];
  onQuantity: (productId: string, quantity: number) => void;
  onCheckout: () => void;
  status: 'idle' | 'loading' | 'error';
  error: string | null;
  className?: string;
}

export function CartSummary({ lines, onQuantity, onCheckout, status, error, className }: CartSummaryProps) {
  const { count, subtotal, total } = cartTotals(lines);
  const needsReview = lines.some((line) => line.product.pharmacistReview);

  return (
    <VStack gap={0} className={className}>
      <HStack justify="between" gap={3} px={{ initial: 5, lg: 6 }} pt={{ initial: 5, lg: 6 }} pb={4}>
        <Heading as="h2" size="6" className="text-[15px] font-semibold">
          Your cart
        </Heading>
        <Text as="span" variant="caption" className="text-text-muted">
          {count} {count === 1 ? 'item' : 'items'}
        </Text>
      </HStack>

      {lines.length === 0 ? (
        <VStack gap={1} mx={{ initial: 5, lg: 6 }} mb={2} px={4} py={8} className="items-center rounded-lg border border-dashed border-border text-center">
          <ShoppingCart size={24} className="text-text-muted" aria-hidden />
          <Text variant="sm" className="font-medium text-foreground">
            Your cart is empty
          </Text>
          <Text variant="caption" className="text-text-muted">Add devices, medicines or food packs to get started.</Text>
        </VStack>
      ) : (
        <VStack gap={0} className="divide-y divide-border/70 border-y border-border/70">
          {lines.map(({ product, quantity }) => (
            <HStack key={product.id} align="start" gap={3} px={{ initial: 5, lg: 6 }} py={4}>
              <ProductArt product={product} size="sm" className="size-10" />
              <VStack gap={2} className="min-w-0 flex-1">
                <VStack gap={0.5}>
                  <Text as="span" variant="sm" className="line-clamp-2 font-medium leading-snug text-foreground">
                    {product.name}
                  </Text>
                  <Text as="span" variant="caption" className="text-text-muted">
                    {formatNaira(product.price)} each
                  </Text>
                </VStack>
                <HStack justify="between" gap={2}>
                  <QuantityStepper product={product} quantity={quantity} onChange={(q) => onQuantity(product.id, q)} size="sm" />
                  <Text as="span" variant="sm" className="font-medium tabular-nums text-foreground">
                    {formatNaira(product.price * quantity)}
                  </Text>
                </HStack>
              </VStack>
            </HStack>
          ))}
        </VStack>
      )}

      <VStack gap={4} p={{ initial: 5, lg: 6 }}>
        <VStack gap={2}>
          <SummaryRow label="Subtotal" value={formatNaira(subtotal)} />
          <SummaryRow label="Delivery" value={lines.length ? 'Free' : '—'} hint="Lagos, same day where available" />
          <Box className="border-t border-border/70" mt={1} pt={3}>
            <SummaryRow label="Total" value={formatNaira(total)} strong />
          </Box>
        </VStack>

        {needsReview && (
          <HStack align="start" gap={2.5} p={3} className="rounded-lg bg-surface-muted/60">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
            <Text variant="caption" className="leading-relaxed text-text-medium">
              Your order includes medicines. A Sinachi pharmacist will check them against your records before dispatch — we’ll call if anything needs changing.
            </Text>
          </HStack>
        )}

        {status === 'error' && error && (
          <HStack align="start" gap={2} p={3} role="alert" className="rounded-lg bg-error/10">
            <WarningCircle size={16} weight="fill" className="mt-0.5 shrink-0 text-error" aria-hidden />
            <Text variant="caption" className="text-error">
              {error}
            </Text>
          </HStack>
        )}

        <Button onClick={onCheckout} disabled={!lines.length || status === 'loading'} className="w-full">
          {status === 'loading' ? (
            <>
              <Spinner className="opacity-80" /> Opening secure checkout…
            </>
          ) : (
            <>
              <CreditCard size={16} /> Pay {lines.length ? formatNaira(total) : ''} with Flutterwave
            </>
          )}
        </Button>

        <HStack gap={4} justify="center" wrap="wrap">
          <HStack as="span" gap={1.5} className="text-text-muted">
            <LockSimple size={14} aria-hidden />
            <Text as="span" variant="caption" className="text-text-muted">
              Card, transfer or USSD
            </Text>
          </HStack>
          <HStack as="span" gap={1.5} className="text-text-muted">
            <Truck size={14} aria-hidden />
            <Text as="span" variant="caption" className="text-text-muted">
              Tracked delivery
            </Text>
          </HStack>
        </HStack>
      </VStack>
    </VStack>
  );
}

function SummaryRow({
  label,
  value,
  hint,
  strong,
  valueClass,
}: {
  label: string;
  value: string;
  hint?: string;
  strong?: boolean;
  valueClass?: string;
}) {
  return (
    <HStack justify="between" align="start" gap={3}>
      <VStack gap={0}>
        <Text as="span" variant={strong ? 'md' : 'sm'} className={cn(strong ? 'font-medium text-foreground' : 'text-text-medium')}>
          {label}
        </Text>
        {hint && (
          <Text as="span" variant="micro" className="text-text-muted">
            {hint}
          </Text>
        )}
      </VStack>
      <Text
        as="span"
        variant={strong ? 'md' : 'sm'}
        className={cn('tabular-nums', strong ? 'font-semibold text-foreground' : 'text-foreground', valueClass)}
      >
        {value}
      </Text>
    </HStack>
  );
}
