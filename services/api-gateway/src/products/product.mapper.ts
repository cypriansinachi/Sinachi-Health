import { parseJson } from '../common/json';
import type { Product } from '../generated/prisma/client';

/** apps/client/lib/marketplace/data.ts `MarketplaceProduct` */
export interface MarketplaceProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  currency: 'NGN';
  icon: string;
  pack: string;
  description: string;
  howToUse: string;
  seller: string;
  rating: number;
  reviews: number;
  stock: number;
  tags: string[];
  careGoals: string[];
  pharmacistReview: boolean;
  requiresPrescription: boolean;
  delivery: string;
}

export function toMarketplaceProduct(p: Product): MarketplaceProduct {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    currency: 'NGN',
    icon: p.icon,
    pack: p.pack,
    description: p.description,
    howToUse: p.howToUse,
    seller: p.seller,
    rating: p.rating,
    reviews: p.reviews,
    stock: p.stock,
    tags: parseJson<string[]>(p.tags, []),
    careGoals: parseJson<string[]>(p.careGoals, []),
    pharmacistReview: p.pharmacistReview,
    requiresPrescription: p.requiresPrescription,
    delivery: p.delivery,
  };
}
