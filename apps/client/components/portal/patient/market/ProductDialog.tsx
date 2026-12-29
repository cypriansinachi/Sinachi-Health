'use client';

import { Check, ShoppingCartSimple, Star } from '@phosphor-icons/react';
import { Box, Button, DialogContent, DialogDescription, DialogTitle, Grid, HStack, Text, VStack } from '@sinachi/ui';
import { formatNaira } from '@/components/portal/hospital/OperationsKit';
import type { MarketplaceProduct } from '@/lib/marketplace/data';
import { Chip, Eyebrow, Field, formatCount } from '../care/care-ui';
import { PharmacistNote, ProductArt, QuantityStepper, maxQuantity } from './product-ui';

interface ProductDialogProps {
  product: MarketplaceProduct;
  quantity: number;
  onQuantity: (quantity: number) => void;
}

export function ProductDialog({ product, quantity, onQuantity }: ProductDialogProps) {
  const lowStock = product.stock <= 15;
  return (
    <DialogContent className="max-h-[92vh] max-w-3xl gap-0 overflow-y-auto p-0">
      <Grid cols={{ initial: 1, md: 2 }}>
        <ProductArt product={product} className="md:aspect-auto md:h-full md:min-h-80" />

        <VStack gap={5} p={{ initial: 5, md: 6 }}>
          <VStack gap={2} pr={6}>
            <Text as="span" variant="caption" className="text-text-muted">
              {product.category}
            </Text>
            <DialogTitle className="text-lg font-semibold leading-snug">{product.name}</DialogTitle>
            <DialogDescription>{product.pack}</DialogDescription>
            <HStack gap={1.5} className="text-text-muted">
              <Star size={14} aria-hidden />
              <Text as="span" variant="caption" className="text-text-muted">
                {product.rating.toFixed(1)} · {formatCount(product.reviews)} reviews
              </Text>
              {product.pharmacistReview && <PharmacistNote className="ml-1.5" />}
            </HStack>
          </VStack>

          <Text variant="sm" className="leading-relaxed text-text-medium">
            {product.description}
          </Text>

          <VStack gap={1}>
            <Eyebrow>How to use</Eyebrow>
            <Text variant="sm" className="leading-relaxed text-foreground">
              {product.howToUse}
            </Text>
          </VStack>

          <Grid cols={2} gap={4}>
            <Field label="Sold by">{product.seller}</Field>
            <Field label="Delivery">{product.delivery}</Field>
          </Grid>

          <HStack gap={1.5} wrap="wrap">
            {product.careGoals.slice(0, 2).map((goal) => (
              <Chip key={goal}>{goal}</Chip>
            ))}
          </HStack>

          {product.pharmacistReview && (
            <Text variant="caption" className="leading-relaxed text-text-muted">
              Medicines are dispensed only after a Sinachi pharmacist reviews your order against your allergies and current prescriptions.
            </Text>
          )}

          <VStack gap={3} pt={4} className="border-t border-border/70">
            <HStack justify="between" gap={3}>
              <VStack gap={0}>
                <Text as="span" className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                  {formatNaira(product.price)}
                </Text>
                <Text as="span" variant="micro" className={lowStock ? 'text-warning' : 'text-text-muted'}>
                  {lowStock ? `Only ${product.stock} left` : 'In stock'} · max {maxQuantity(product)} per order
                </Text>
              </VStack>
              {quantity > 0 && <QuantityStepper product={product} quantity={quantity} onChange={onQuantity} />}
            </HStack>
            {quantity > 0 ? (
              <Box p={3} className="rounded-lg bg-surface-muted/60 text-center">
                <HStack as="span" gap={1.5} justify="center" className="text-text-medium">
                  <Check size={16} aria-hidden />
                  <Text as="span" variant="sm" className="text-text-medium">
                    In your cart · {formatNaira(product.price * quantity)}
                  </Text>
                </HStack>
              </Box>
            ) : (
              <Button onClick={() => onQuantity(1)} className="w-full">
                <ShoppingCartSimple size={16} /> Add to cart
              </Button>
            )}
          </VStack>
        </VStack>
      </Grid>
    </DialogContent>
  );
}
