'use client';

import * as React from 'react';
import { CircleNotch, Package } from '@phosphor-icons/react';
import { Button, Flex, Grid, HStack, Text, VStack, cn } from '@sinachi/ui';
import { ProductArt } from '@/components/portal/patient/market/product-ui';
import { findMarketplaceProducts } from '@/lib/marketplace/data';
import type { AiMarketProduct } from '@/lib/ai/types';
import { routing } from '@/i18n/routing';

type CheckoutCustomer = {
  name?: string;
  email?: string;
  phone_number?: string;
};

/** Hand-rolled to avoid ICU differences between environments. */
function formatPrice(product: AiMarketProduct) {
  const amount = Math.round(product.price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return !product.currency || product.currency === 'NGN' ? `₦${amount}` : `${product.currency} ${amount}`;
}

/** Care Market products suggested by Sinachi AI, with checkout from the chat. */
export function AiProductCards({
  products,
  compact = false,
  align = 'left',
  customer,
}: {
  products?: AiMarketProduct[];
  compact?: boolean;
  align?: 'left' | 'right';
  customer?: CheckoutCustomer;
}) {
  const [loadingId, setLoadingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  if (!products?.length) return null;

  async function checkout(product: AiMarketProduct) {
    setLoadingId(product.id);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch('/api/marketplace/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          locale: getCurrentLocale(),
          items: [{ productId: product.id, quantity: 1 }],
          customer: {
            name: customer?.name,
            email: customer?.email,
            phone_number: customer?.phone_number,
          },
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        checkoutUrl?: string;
        message?: string;
        provider?: string;
      };
      if (!response.ok || !payload.checkoutUrl) {
        throw new Error(payload.message || 'Unable to start checkout');
      }
      if (payload.provider === 'flutterwave-practice') {
        setNotice(`${product.name} checkout is ready in this chat.`);
        return;
      }

      const popup = window.open(payload.checkoutUrl, 'sinachi-care-market-checkout', 'noopener,noreferrer,width=520,height=720');
      if (!popup) {
        window.location.href = payload.checkoutUrl;
        return;
      }
      setNotice('Secure checkout opened in a new window.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout');
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <VStack gap={2} className={cn('w-full', align === 'right' ? 'text-right' : 'text-left')}>
      <Grid cols={compact ? 1 : { initial: 1, sm: 2 }} gap={2}>
        {products.slice(0, compact ? 3 : 4).map((product) => {
          const catalog = findMarketplaceProducts([product.id])[0];
          const busy = loadingId === product.id;
          return (
            <HStack as="article" key={product.id} gap={3} p={3} className="rounded-xl border border-border/80 bg-surface text-left">
              {catalog ? (
                <ProductArt product={catalog} size="sm" />
              ) : (
                <Flex align="center" justify="center" aria-hidden className="size-12 shrink-0 rounded-lg bg-surface-muted/70 text-text-muted">
                  <Package size={22} weight="light" />
                </Flex>
              )}
              <VStack gap={0.5} className="min-w-0 flex-1">
                <Text as="span" variant="sm" className="truncate font-medium leading-5 text-foreground">
                  {catalog?.name ?? product.name}
                </Text>
                <Text as="span" variant="caption" className="truncate font-normal leading-4 text-text-muted">
                  <span className="font-medium tabular-nums text-text-medium">{formatPrice(product)}</span>
                  {' · '}
                  {product.requiresPrescription ? 'Prescription needed' : (catalog?.pack ?? product.seller)}
                </Text>
              </VStack>
              <Button variant="outline" size="sm" onClick={() => checkout(product)} disabled={busy} className="h-8 shrink-0 px-3 text-xs">
                {busy && <CircleNotch size={14} className="animate-spin" aria-hidden />}
                {busy ? 'Opening…' : 'Buy'}
              </Button>
            </HStack>
          );
        })}
      </Grid>
      {notice && (
        <Text variant="caption" role="status" className="text-success">
          {notice}
        </Text>
      )}
      {error && (
        <Text variant="caption" role="alert" className="text-error">
          {error}
        </Text>
      )}
    </VStack>
  );
}

function getCurrentLocale() {
  if (typeof window === 'undefined') return 'en';
  const candidate = window.location.pathname.split('/').filter(Boolean)[0];
  return candidate && (routing.locales as readonly string[]).includes(candidate) ? candidate : 'en';
}
