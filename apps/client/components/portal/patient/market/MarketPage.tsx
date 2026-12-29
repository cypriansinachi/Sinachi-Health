'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { CaretUp, Plus, ShoppingCart, Star } from '@phosphor-icons/react';
import { Box, Button, Dialog, DialogContent, DialogTitle, Grid, Heading, HStack, Text, VStack, cn } from '@sinachi/ui';
import { formatNaira } from '@/components/portal/hospital/OperationsKit';
import { EmptyHint, FilterPills, PageHeader, PortalPage, surfaceClass } from '@/components/portal/shared/PortalKit';
import { MARKET_CATEGORIES, marketplaceProducts, type MarketplaceProduct } from '@/lib/marketplace/data';
import { FlashNotice, SearchInput, useFlash } from '../care/care-ui';
import { CartSummary, cartTotals, type CartLine } from './CartSummary';
import { ProductDialog } from './ProductDialog';
import { saveOrder, useCart } from './cart-store';
import { PharmacistNote, ProductArt, QuantityStepper, maxQuantity } from './product-ui';
import { useDisplayName, usePortalSession } from '@/lib/allowed-personas';

const FILTERS = ['All', ...MARKET_CATEGORIES] as const;
type Filter = (typeof FILTERS)[number];

type CheckoutResponse = { checkoutUrl?: string; txRef?: string; message?: string };

export function PatientMarketplace() {
  const params = useParams();
  const localeParam = params.locale;
  const locale = Array.isArray(localeParam) ? localeParam[0] : localeParam || 'en';

  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<Filter>('All');
  const [detailId, setDetailId] = React.useState<string | null>(null);
  const [cartOpen, setCartOpen] = React.useState(false);
  const [status, setStatus] = React.useState<'idle' | 'loading' | 'error'>('idle');
  const [error, setError] = React.useState<string | null>(null);
  const { cart, setQuantity } = useCart();
  const { flash, notify } = useFlash();

  const needle = query.trim().toLowerCase();
  const searched = marketplaceProducts.filter(
    (p) =>
      !needle ||
      [p.name, p.category, p.description, p.seller, p.pack, ...p.tags, ...p.careGoals].join(' ').toLowerCase().includes(needle),
  );
  const visible = searched.filter((p) => category === 'All' || p.category === category);
  const counts = FILTERS.reduce(
    (acc, f) => ({ ...acc, [f]: f === 'All' ? searched.length : searched.filter((p) => p.category === f).length }),
    {} as Record<Filter, number>,
  );

  const lines: CartLine[] = Object.entries(cart).flatMap(([id, quantity]) => {
    const product = marketplaceProducts.find((p) => p.id === id);
    return product && quantity > 0 ? [{ product, quantity }] : [];
  });
  const totals = cartTotals(lines);
  const detail = marketplaceProducts.find((p) => p.id === detailId) ?? null;

  const changeQuantity = (product: MarketplaceProduct, quantity: number) => {
    const next = Math.max(0, Math.min(quantity, maxQuantity(product)));
    const previous = cart[product.id] ?? 0;
    setQuantity(product.id, next);
    if (status === 'error') setStatus('idle');
    if (previous === 0 && next > 0) notify(`${product.name} added to your cart`);
    if (previous > 0 && next === 0) notify(`${product.name} removed`, 'info');
  };

  const session = usePortalSession();
  const customerName = useDisplayName('patient');
  async function checkout() {
    if (!lines.length) return;
    setStatus('loading');
    setError(null);
    try {
      const response = await fetch('/api/marketplace/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          locale,
          items: lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
          customer: { name: customerName, email: session?.email ?? 'ashley@sinachi.com' },
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as CheckoutResponse;
      if (!response.ok || !payload.checkoutUrl) throw new Error(payload.message || 'We couldn’t start checkout. Please try again.');
      saveOrder({
        txRef: payload.txRef ?? '',
        items: lines.map((l) => ({ id: l.product.id, name: l.product.name, quantity: l.quantity, price: l.product.price })),
        total: totals.total,
        pharmacistReview: lines.some((l) => l.product.pharmacistReview),
      });
      // Flutterwave's hosted page redirects back to /marketplace/checkout when done.
      window.location.assign(payload.checkoutUrl);
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'We couldn’t start checkout. Please try again.');
    }
  }

  const cartProps = {
    lines,
    onQuantity: (id: string, q: number) => {
      const product = marketplaceProducts.find((p) => p.id === id);
      if (product) changeQuantity(product, q);
    },
    onCheckout: checkout,
    status,
    error,
  };

  return (
    <PortalPage className="pb-32 lg:pb-20">
      <PageHeader
        title="Care Market"
        description="Devices, medicines and food packs chosen by Sinachi clinicians. Free delivery in Lagos."
      />

      <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 6, lg: 6, xl: 8 }} className="items-start">
        <VStack gap={6} className="min-w-0 lg:col-span-8">
          <VStack gap={4}>
            <SearchInput
              id="market-search"
              label="Search the Care Market"
              value={query}
              onChange={setQuery}
              placeholder="Search devices, medicines, food packs"
            />
            <FilterPills label="Filter by category" options={FILTERS} value={category} onChange={setCategory} counts={counts} />
          </VStack>

          {visible.length === 0 ? (
            <VStack gap={3} pb={8} className={cn(surfaceClass, 'items-center')}>
              <EmptyHint>Nothing in the Care Market matches {needle ? `“${query}”` : 'this category'} yet.</EmptyHint>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
              >
                Show all products
              </Button>
            </VStack>
          ) : (
            <Grid cols={{ initial: 2, md: 3, lg: 2, xl: 3 }} gap={{ initial: 3, sm: 4, lg: 5 }}>
              {visible.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  quantity={cart[product.id] ?? 0}
                  onOpen={() => setDetailId(product.id)}
                  onQuantity={(q) => changeQuantity(product, q)}
                />
              ))}
            </Grid>
          )}
        </VStack>

        <Box className="hidden lg:sticky lg:top-6 lg:col-span-4 lg:block">
          <CartSummary {...cartProps} className={surfaceClass} />
        </Box>
      </Grid>

      {/* Mobile / tablet cart bar */}
      <HStack
        justify="between"
        gap={3}
        pl={5}
        pr={20}
        py={3}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface lg:hidden"
      >
        <VStack gap={0}>
          <Text as="span" variant="caption" className="text-text-muted">
            {totals.count} {totals.count === 1 ? 'item' : 'items'} · free delivery
          </Text>
          <Text as="span" variant="md" className="font-semibold tabular-nums text-foreground">
            {formatNaira(totals.total)}
          </Text>
        </VStack>
        <Button onClick={() => setCartOpen(true)}>
          <ShoppingCart size={16} /> View cart <CaretUp size={12} />
        </Button>
      </HStack>

      <Dialog open={cartOpen} onOpenChange={setCartOpen}>
        <DialogContent className="max-h-[90vh] max-w-md gap-0 overflow-y-auto p-0">
          <DialogTitle className="sr-only">Your cart</DialogTitle>
          <CartSummary {...cartProps} />
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetailId(null)}>
        {detail && (
          <ProductDialog product={detail} quantity={cart[detail.id] ?? 0} onQuantity={(q) => changeQuantity(detail, q)} />
        )}
      </Dialog>

      <FlashNotice flash={flash} className="bottom-24 lg:bottom-6" />
    </PortalPage>
  );
}

function ProductCard({
  product,
  quantity,
  onOpen,
  onQuantity,
}: {
  product: MarketplaceProduct;
  quantity: number;
  onOpen: () => void;
  onQuantity: (quantity: number) => void;
}) {
  return (
    <VStack as="article" gap={0} className={cn(surfaceClass, 'overflow-hidden transition-colors hover:border-text-muted/40')}>
      <Box asChild className="block w-full">
        <button type="button" onClick={onOpen} aria-label={`View details for ${product.name}`} tabIndex={-1}>
          <ProductArt product={product} />
        </button>
      </Box>

      <VStack gap={3} p={{ initial: 3, sm: 4 }} className="flex-1">
        <VStack gap={0.5}>
          <Heading as="h3" size="6" className="line-clamp-2 text-sm font-medium leading-snug">
            <button type="button" onClick={onOpen} className="text-left hover:underline focus-visible:underline">
              {product.name}
            </button>
          </Heading>
          {product.pharmacistReview ? (
            <PharmacistNote />
          ) : (
            <HStack as="span" gap={1} className="text-text-muted">
              <Star size={12} aria-hidden />
              <Text as="span" variant="caption" className="truncate text-text-muted">
                {product.rating.toFixed(1)} · {product.seller}
              </Text>
            </HStack>
          )}
        </VStack>
        {/* Phones stack price over a full-width control so every card in a row ends on the same line. */}
        <HStack
          direction={{ initial: 'col', sm: 'row' }}
          align={{ initial: 'stretch', sm: 'center' }}
          justify="between"
          gap={2}
          className="mt-auto"
        >
          <Text as="span" variant="md" className="font-semibold tabular-nums text-foreground">
            {formatNaira(product.price)}
          </Text>
          {quantity > 0 ? (
            <QuantityStepper product={product} quantity={quantity} onChange={onQuantity} size="sm" />
          ) : (
            <Button size="sm" variant="outline" onClick={() => onQuantity(1)} aria-label={`Add ${product.name} to cart`}>
              <Plus size={14} /> Add
            </Button>
          )}
        </HStack>
      </VStack>
    </VStack>
  );
}
