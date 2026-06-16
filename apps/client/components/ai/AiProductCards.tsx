'use client';

import * as React from 'react';
import Image from 'next/image';
import { CreditCard, Pill, ShoppingBagOpen } from '@phosphor-icons/react';
import { Text, cn } from '@sinachi/ui';
import type { AiMarketProduct } from '@/lib/ai/types';

type CheckoutCustomer = {
  name?: string;
  email?: string;
  phone_number?: string;
};

function formatPrice(product: AiMarketProduct) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: product.currency || 'NGN',
    maximumFractionDigits: 0,
  }).format(product.price);
}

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

      const popup = window.open(
        payload.checkoutUrl,
        'sinachi-care-market-checkout',
        'noopener,noreferrer,width=520,height=720',
      );
      if (!popup) {
        window.location.href = payload.checkoutUrl;
        return;
      }
      setNotice('Secure Flutterwave checkout opened from this chat.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout');
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className={cn('mt-3 w-full', align === 'right' ? 'text-right' : 'text-left')}>
      <div className={cn('grid gap-2', compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')}>
        {products.map((product) => (
          <article
            key={product.id}
            className="overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-sm"
          >
            <div className={cn('flex', compact ? 'gap-3 p-3' : 'flex-col')}>
              <div className={cn('relative shrink-0 overflow-hidden bg-surface-muted', compact ? 'h-20 w-20 rounded-xl' : 'aspect-[4/3] w-full')}>
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes={compact ? '80px' : '(min-width: 640px) 240px, 82vw'}
                  className="object-cover"
                />
                {product.requiresPrescription && (
                  <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-error/90 px-2 py-0.5 text-[10px] font-black text-white">
                    <Pill size={10} weight="bold" />
                    Rx
                  </div>
                )}
              </div>
              <div className={cn('min-w-0 flex-1', compact ? '' : 'p-3')}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Text variant="xs" className="truncate font-black text-foreground">{product.name}</Text>
                    <Text variant="micro" className="mt-0.5 font-bold text-text-muted/45">{product.category} · {product.seller}</Text>
                  </div>
                  <Text variant="xs" className="shrink-0 font-black text-brand-primary">{formatPrice(product)}</Text>
                </div>
                {!compact && (
                  <Text variant="micro" className="mt-2 line-clamp-2 leading-relaxed text-text-muted/60">
                    {product.description}
                  </Text>
                )}
                <button
                  type="button"
                  onClick={() => checkout(product)}
                  disabled={loadingId === product.id}
                  className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-3 text-[11px] font-black text-white shadow-glow-primary disabled:opacity-60"
                >
                  {loadingId === product.id ? (
                    <ShoppingBagOpen size={14} weight="bold" />
                  ) : (
                    <CreditCard size={14} weight="bold" />
                  )}
                  {loadingId === product.id ? 'Starting...' : 'Pay from chat'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {notice && <Text variant="micro" className="mt-2 text-success">{notice}</Text>}
      {error && <Text variant="micro" className="mt-2 text-error">{error}</Text>}
    </div>
  );
}

function getCurrentLocale() {
  if (typeof window === 'undefined') return 'en';
  const candidate = window.location.pathname.split('/').filter(Boolean)[0];
  return candidate && ['en', 'de', 'fr'].includes(candidate) ? candidate : 'en';
}
