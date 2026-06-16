'use client';

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { CheckCircle, Receipt, ShoppingBagOpen } from '@phosphor-icons/react';
import { Heading, Text, VStack, HStack, Box } from '@sinachi/ui';

export default function MarketplaceCheckoutPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const localeParam = params.locale;
  const locale = Array.isArray(localeParam) ? localeParam[0] : localeParam || 'en';
  const txRef = searchParams.get('tx_ref') || 'SINACHI-CHECKOUT';
  const status = searchParams.get('status');
  const isSuccessful = !status || status === 'successful' || status === 'completed';

  return (
    <VStack gap={6} pb={20} className="max-w-3xl">
      <Box className="rounded-2xl border border-border/60 bg-surface/85 p-6">
        <VStack gap={5}>
          <HStack align="center" gap={4}>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary/10 text-brand-primary">
              {isSuccessful ? <CheckCircle size={30} weight="duotone" /> : <ShoppingBagOpen size={30} weight="duotone" />}
            </div>
            <VStack gap={1}>
              <Heading size="4" as="h1" className="font-black tracking-tight">
                {isSuccessful ? 'Checkout started' : 'Checkout update'}
              </Heading>
              <Text variant="sm" className="text-text-muted/70">
                Flutterwave reference {txRef}
              </Text>
            </VStack>
          </HStack>

          <HStack align="start" gap={3} className="rounded-xl bg-surface-muted/35 p-4">
            <Receipt size={18} weight="duotone" className="mt-0.5 shrink-0 text-brand-accent" />
            <Text variant="sm" className="leading-relaxed text-text-muted/70">
              Medicine items remain pending until a pharmacist reviews the order. Delivery updates appear in the Care Market order timeline.
            </Text>
          </HStack>

          <Link
            href={`/${locale}/portal/patient/marketplace`}
            className="inline-flex h-11 w-fit items-center justify-center rounded-xl bg-brand-primary px-4 text-sm font-black text-white shadow-glow-primary"
          >
            Back to Care Market
          </Link>
        </VStack>
      </Box>
    </VStack>
  );
}
