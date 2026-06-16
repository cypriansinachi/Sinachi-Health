'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import {
  CreditCard,
  MagnifyingGlass,
  Minus,
  Pill,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from '@phosphor-icons/react';
import { Heading, Text, VStack, HStack, Grid, Box, cn } from '@sinachi/ui';
import {
  formatNaira,
  marketplaceProducts,
  type MarketCategory,
  type MarketplaceProduct,
} from '@/lib/marketplace/data';

const categories: Array<MarketCategory | 'All'> = [
  'All',
  'Devices',
  'Medicine',
  'Nutrition',
  'Groceries',
  'Recovery',
  'Wellness',
];

type CartState = Record<string, number>;

type CheckoutResponse = {
  checkoutUrl?: string;
  txRef?: string;
  message?: string;
};

export function PatientMarketplace() {
  const params = useParams();
  const localeParam = params.locale;
  const locale = Array.isArray(localeParam) ? localeParam[0] : localeParam || 'en';
  const [query, setQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState<MarketCategory | 'All'>('All');
  const [cart, setCart] = React.useState<CartState>({});
  const [checkoutState, setCheckoutState] = React.useState<'idle' | 'loading' | 'error'>('idle');
  const [checkoutMessage, setCheckoutMessage] = React.useState<string | null>(null);

  const filteredProducts = React.useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return marketplaceProducts.filter((product) => {
      const categoryMatch = activeCategory === 'All' || product.category === activeCategory;
      if (!categoryMatch) return false;
      if (!normalized) return true;
      return [
        product.name,
        product.category,
        product.description,
        product.seller,
        ...product.tags,
        ...product.careGoals,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalized);
    });
  }, [activeCategory, query]);

  const cartItems = React.useMemo(
    () =>
      Object.entries(cart)
        .map(([productId, quantity]) => {
          const product = marketplaceProducts.find((item) => item.id === productId);
          return product ? { product, quantity } : null;
        })
        .filter((item): item is { product: MarketplaceProduct; quantity: number } => Boolean(item)),
    [cart],
  );

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0);

  function updateQuantity(productId: string, delta: number) {
    setCart((current) => {
      const nextQuantity = Math.max((current[productId] ?? 0) + delta, 0);
      const next = { ...current };
      if (nextQuantity === 0) {
        delete next[productId];
      } else {
        next[productId] = nextQuantity;
      }
      return next;
    });
  }

  async function checkout(productIds?: string[]) {
    const items = productIds
      ? productIds.map((productId) => ({ productId, quantity: 1 }))
      : cartItems.map((item) => ({ productId: item.product.id, quantity: item.quantity }));
    if (!items.length) return;

    setCheckoutState('loading');
    setCheckoutMessage(null);
    try {
      const response = await fetch('/api/marketplace/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          locale,
          items,
          customer: {
            name: 'Ashley Curtin',
            email: 'ashley@sinachi.com',
          },
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as CheckoutResponse;
      if (!response.ok || !payload.checkoutUrl) {
        throw new Error(payload.message || 'Unable to start checkout');
      }
      window.open(payload.checkoutUrl, '_blank', 'noopener,noreferrer');
      setCheckoutState('idle');
    } catch (error) {
      setCheckoutState('error');
      setCheckoutMessage(error instanceof Error ? error.message : 'Unable to start checkout');
    }
  }

  return (
    <VStack gap={{ initial: 6, lg: 7 }} pb={20}>
      <HStack
        align={{ initial: 'start', lg: 'center' }}
        justify="between"
        direction={{ initial: 'col', lg: 'row' }}
        gap={4}
      >
        <VStack gap={1.5}>
          <Heading size="4" as="h1" className="font-black tracking-tight">
            Sinachi Care Market
          </Heading>
          <Text variant="sm" className="max-w-2xl text-text-muted/70">
            Devices, pharmacy essentials, nutrition packs, and recovery support curated for the patient portal.
          </Text>
        </VStack>
        <HStack align="center" gap={2} className="rounded-2xl border border-border/60 bg-surface/70 px-3 py-2">
          <ShieldCheck size={18} weight="duotone" className="text-brand-primary" />
          <Text variant="xs" className="font-bold text-text-muted/65">
            Pharmacist review on medicine orders
          </Text>
        </HStack>
      </HStack>

      <Grid cols={{ initial: 1, xl: 12 }} gap={{ initial: 5, xl: 6 }}>
        <VStack className="xl:col-span-9" gap={5}>
          <Box className="rounded-2xl border border-border/60 bg-surface/80 p-4">
            <HStack
              align={{ initial: 'stretch', md: 'center' }}
              direction={{ initial: 'col', md: 'row' }}
              gap={3}
            >
              <div className="relative min-w-0 flex-1">
                <MagnifyingGlass
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted/35"
                />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search devices, medicine, fruit boxes, recovery kits..."
                  className="h-12 w-full rounded-xl border border-border bg-surface px-11 text-sm font-bold outline-none transition-colors placeholder:text-text-muted/35 focus:border-brand-primary/60"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      'h-11 shrink-0 rounded-xl border px-4 text-xs font-black transition-colors',
                      activeCategory === category
                        ? 'border-brand-primary bg-brand-primary text-white shadow-glow-primary'
                        : 'border-border bg-surface text-text-muted/65 hover:border-brand-primary/40 hover:text-brand-primary',
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </HStack>
          </Box>

          <Grid cols={{ initial: 1, md: 2, xl: 3 }} gap={{ initial: 4, lg: 5 }}>
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                quantity={cart[product.id] ?? 0}
                onAdd={() => updateQuantity(product.id, 1)}
                onRemove={() => updateQuantity(product.id, -1)}
                onCheckout={() => checkout([product.id])}
              />
            ))}
          </Grid>
        </VStack>

        <Box className="xl:col-span-3">
          <VStack gap={4} className="sticky top-5 rounded-2xl border border-border/60 bg-surface/85 p-5 shadow-sm">
            <HStack align="center" justify="between">
              <HStack align="center" gap={2.5}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
                  <ShoppingCart size={20} weight="duotone" />
                </div>
                <VStack gap={0}>
                  <Text variant="sm" className="font-black">Care cart</Text>
                  <Text variant="xs" className="text-text-muted/55">{cartCount} item{cartCount === 1 ? '' : 's'}</Text>
                </VStack>
              </HStack>
              <Text variant="sm" className="font-black text-brand-primary">{formatNaira(cartTotal)}</Text>
            </HStack>

            <VStack gap={3}>
              {cartItems.length ? (
                cartItems.map(({ product, quantity }) => (
                  <HStack key={product.id} align="center" justify="between" gap={3}>
                    <VStack gap={0.5} className="min-w-0">
                      <Text variant="xs" className="truncate font-black">{product.name}</Text>
                      <Text variant="micro" className="text-text-muted/50">
                        {quantity} x {formatNaira(product.price)}
                      </Text>
                    </VStack>
                    <Text variant="xs" className="font-black text-foreground">
                      {formatNaira(product.price * quantity)}
                    </Text>
                  </HStack>
                ))
              ) : (
                <Text variant="xs" className="rounded-xl border border-dashed border-border/70 px-3 py-5 text-center text-text-muted/50">
                  Add health essentials to begin checkout.
                </Text>
              )}
            </VStack>

            {checkoutMessage && (
              <Text variant="xs" className={checkoutState === 'error' ? 'text-error' : 'text-text-muted/60'}>
                {checkoutMessage}
              </Text>
            )}

            <button
              type="button"
              disabled={!cartItems.length || checkoutState === 'loading'}
              onClick={() => checkout()}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-black text-white shadow-glow-primary transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CreditCard size={18} weight="bold" />
              {checkoutState === 'loading' ? 'Starting checkout...' : 'Pay with Flutterwave'}
            </button>

            <HStack align="start" gap={2.5} className="rounded-xl bg-surface-muted/35 p-3">
              <Truck size={17} weight="duotone" className="mt-0.5 shrink-0 text-brand-accent" />
              <Text variant="xs" className="leading-relaxed text-text-muted/65">
                Delivery and pharmacist review are confirmed before dispatch for medicine orders.
              </Text>
            </HStack>
          </VStack>
        </Box>
      </Grid>
    </VStack>
  );
}

function ProductCard({
  product,
  quantity,
  onAdd,
  onRemove,
  onCheckout,
}: {
  product: MarketplaceProduct;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
  onCheckout: () => void;
}) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border/60 bg-surface/85 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-primary/30 hover:shadow-premium">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
        <img src={product.image} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-black text-foreground shadow-sm">
          {product.category}
        </div>
        {product.requiresPrescription && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-error/90 px-3 py-1 text-[11px] font-black text-white">
            <Pill size={12} weight="bold" />
            Rx review
          </div>
        )}
      </div>
      <VStack gap={4} p={4}>
        <VStack gap={2}>
          <HStack align="start" justify="between" gap={3}>
            <Text variant="sm" className="font-black leading-tight text-foreground">{product.name}</Text>
            <HStack align="center" gap={1} className="shrink-0 text-brand-accent">
              <Star size={13} weight="fill" />
              <Text variant="micro" className="font-black text-foreground">{product.rating}</Text>
            </HStack>
          </HStack>
          <Text variant="xs" className="line-clamp-2 leading-relaxed text-text-muted/65">{product.description}</Text>
        </VStack>

        <HStack gap={2} className="flex-wrap">
          {product.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full bg-surface-muted/60 px-2.5 py-1 text-[11px] font-bold text-text-muted/60">
              {tag}
            </span>
          ))}
        </HStack>

        <HStack align="center" justify="between" gap={3}>
          <VStack gap={0}>
            <Text variant="micro" className="uppercase tracking-widest text-text-muted/45">{product.seller}</Text>
            <Text variant="sm" className="font-black text-brand-primary">{formatNaira(product.price)}</Text>
          </VStack>
          <HStack align="center" gap={1.5}>
            <button
              type="button"
              onClick={onRemove}
              disabled={!quantity}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-text-muted/55 transition-colors hover:border-error/40 hover:text-error disabled:opacity-30"
              title="Remove"
            >
              <Minus size={13} weight="bold" />
            </button>
            <span className="w-5 text-center text-xs font-black">{quantity}</span>
            <button
              type="button"
              onClick={onAdd}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-text-muted/55 transition-colors hover:border-brand-primary/40 hover:text-brand-primary"
              title="Add"
            >
              <Plus size={13} weight="bold" />
            </button>
          </HStack>
        </HStack>

        <button
          type="button"
          onClick={onCheckout}
          className="flex h-10 items-center justify-center gap-2 rounded-xl border border-brand-primary/25 bg-brand-primary/5 text-xs font-black text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
        >
          <CreditCard size={15} weight="bold" />
          Buy now
        </button>
      </VStack>
    </article>
  );
}
