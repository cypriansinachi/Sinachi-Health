/**
 * Sinachi Care Market catalogue. Shared by the patient marketplace UI and the
 * `/api/marketplace/checkout` route (which prices orders from this list).
 *
 * Product art is an icon key rather than a stock photo: it is always available,
 * matches the product exactly, and renders consistently in light and dark mode.
 */

export const MARKET_CATEGORIES = ['Devices', 'Medicine', 'Nutrition', 'Groceries', 'Recovery', 'Wellness'] as const;
export type MarketCategory = (typeof MARKET_CATEGORIES)[number];

export type ProductIcon =
  | 'bp-monitor'
  | 'glucose'
  | 'thermometer'
  | 'pulse-oximeter'
  | 'tablets'
  | 'capsules'
  | 'drops'
  | 'fruit'
  | 'grains'
  | 'hydration'
  | 'support'
  | 'first-aid'
  | 'sleep';

export interface MarketplaceProduct {
  id: string;
  name: string;
  category: MarketCategory;
  /** Price in naira. */
  price: number;
  currency: 'NGN';
  icon: ProductIcon;
  /** Pack size / variant, e.g. "30 softgels". */
  pack: string;
  description: string;
  howToUse: string;
  seller: string;
  rating: number;
  reviews: number;
  stock: number;
  tags: string[];
  careGoals: string[];
  /** Medicines are checked by a pharmacist before dispatch. */
  pharmacistReview: boolean;
  requiresPrescription: boolean;
  delivery: string;
}

export const marketplaceProducts: MarketplaceProduct[] = [
  {
    id: 'prod-bp-monitor-omron-lite',
    name: 'Upper-arm blood pressure monitor',
    category: 'Devices',
    price: 68500,
    currency: 'NGN',
    icon: 'bp-monitor',
    pack: '1 monitor · M–L cuff',
    description: 'Clinically validated digital monitor with 60-reading memory, irregular heartbeat alert and travel pouch.',
    howToUse: 'Sit for 5 minutes, arm at heart level. Take two readings a minute apart each morning and log them in NCD care.',
    seller: 'Sinachi Pharmacy',
    rating: 4.8,
    reviews: 312,
    stock: 18,
    tags: ['blood pressure', 'home vitals'],
    careGoals: ['hypertension tracking', 'home monitoring'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Same-day Lagos delivery',
  },
  {
    id: 'prod-glucose-kit-accucheck',
    name: 'Glucose meter starter kit',
    category: 'Devices',
    price: 42200,
    currency: 'NGN',
    icon: 'glucose',
    pack: 'Meter, 50 strips, 50 lancets',
    description: 'Everything you need for guided finger-prick checks, with a logbook that syncs to your metabolic programme.',
    howToUse: 'Test fasting on waking and two hours after your largest meal, three days a week, or as your doctor advises.',
    seller: 'MedSupply Direct',
    rating: 4.7,
    reviews: 204,
    stock: 24,
    tags: ['glucose', 'diabetes'],
    careGoals: ['metabolic balance', 'diabetes monitoring'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Ships in 24 hours',
  },
  {
    id: 'prod-pulse-oximeter',
    name: 'Fingertip pulse oximeter',
    category: 'Devices',
    price: 14900,
    currency: 'NGN',
    icon: 'pulse-oximeter',
    pack: '1 device · 2 AAA batteries',
    description: 'Reads oxygen saturation and pulse in seconds. Bright OLED display with low-battery indicator.',
    howToUse: 'Rest your hand, remove nail polish and keep still for 10 seconds. Seek care if SpO₂ stays below 94%.',
    seller: 'MedSupply Direct',
    rating: 4.6,
    reviews: 141,
    stock: 32,
    tags: ['oxygen', 'home vitals'],
    careGoals: ['respiratory monitoring'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Ships in 24 hours',
  },
  {
    id: 'prod-digital-thermometer',
    name: 'Digital thermometer',
    category: 'Devices',
    price: 9500,
    currency: 'NGN',
    icon: 'thermometer',
    pack: '1 thermometer · flexible tip',
    description: 'Water-resistant, 10-second reading with fever alert. A family medicine-cabinet essential.',
    howToUse: 'Place under the tongue or armpit until it beeps. Clean the tip with alcohol between uses.',
    seller: 'Sinachi Pharmacy',
    rating: 4.6,
    reviews: 389,
    stock: 45,
    tags: ['fever', 'home care'],
    careGoals: ['symptom tracking'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Pickup or courier',
  },
  {
    id: 'prod-paracetamol-500',
    name: 'Paracetamol 500 mg tablets',
    category: 'Medicine',
    price: 1800,
    currency: 'NGN',
    icon: 'tablets',
    pack: '2 × 12 tablets',
    description: 'Relief for pain and fever. Gentle on the stomach when taken as directed.',
    howToUse: 'Adults: 1–2 tablets every 4–6 hours. No more than 8 tablets in 24 hours.',
    seller: 'Sinachi Pharmacy',
    rating: 4.4,
    reviews: 522,
    stock: 112,
    tags: ['pain', 'fever'],
    careGoals: ['symptom support'],
    pharmacistReview: true,
    requiresPrescription: false,
    delivery: 'Pharmacist review, then same-day delivery',
  },
  {
    id: 'prod-ors-sachets',
    name: 'Oral rehydration salts',
    category: 'Medicine',
    price: 2400,
    currency: 'NGN',
    icon: 'hydration',
    pack: '10 sachets · orange',
    description: 'WHO low-osmolarity formula for diarrhoea, vomiting and heat exhaustion.',
    howToUse: 'Dissolve one sachet in 1 litre of clean water. Sip frequently; discard after 24 hours.',
    seller: 'Sinachi Pharmacy',
    rating: 4.5,
    reviews: 176,
    stock: 80,
    tags: ['hydration', 'diarrhoea'],
    careGoals: ['hydration', 'recovery'],
    pharmacistReview: true,
    requiresPrescription: false,
    delivery: 'Pharmacist review, then same-day delivery',
  },
  {
    id: 'prod-vitamin-d3',
    name: 'Vitamin D3 1000 IU',
    category: 'Wellness',
    price: 12800,
    currency: 'NGN',
    icon: 'capsules',
    pack: '30 softgels',
    description: 'One-a-day maintenance supplement for bone and immune health. Clinician-approved dose.',
    howToUse: 'Take one softgel daily with food. Check with your doctor if you take other supplements.',
    seller: 'Sinachi Pharmacy',
    rating: 4.5,
    reviews: 233,
    stock: 36,
    tags: ['vitamin', 'bone health'],
    careGoals: ['maintenance supplement'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Ships in 24 hours',
  },
  {
    id: 'prod-sleep-kit',
    name: 'Sleep reset kit',
    category: 'Wellness',
    price: 15600,
    currency: 'NGN',
    icon: 'sleep',
    pack: 'Eye mask, ear plugs, chamomile tea',
    description: 'A wind-down bundle recommended for migraine and shift-work sleep routines.',
    howToUse: 'Start your wind-down 30 minutes before bed: screens off, tea, mask and plugs.',
    seller: 'Wellness Depot',
    rating: 4.3,
    reviews: 64,
    stock: 20,
    tags: ['sleep', 'migraine'],
    careGoals: ['sleep consistency'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Ships in 48 hours',
  },
  {
    id: 'prod-electrolyte-sachets',
    name: 'Low-sugar electrolyte sachets',
    category: 'Recovery',
    price: 7600,
    currency: 'NGN',
    icon: 'drops',
    pack: '14 sachets · lemon',
    description: 'Electrolytes for hot days, exercise and recovery, with 80% less sugar than sports drinks.',
    howToUse: 'Mix one sachet in 500 ml of water during or after activity.',
    seller: 'Wellness Depot',
    rating: 4.4,
    reviews: 118,
    stock: 58,
    tags: ['hydration', 'exercise'],
    careGoals: ['hydration', 'steady energy'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Same-day Lagos delivery',
  },
  {
    id: 'prod-knee-compression-sleeve',
    name: 'Knee compression sleeve',
    category: 'Recovery',
    price: 18400,
    currency: 'NGN',
    icon: 'support',
    pack: '1 sleeve · sizes S–XL',
    description: 'Breathable knitted support for light physiotherapy, long walks and daily knee stability.',
    howToUse: 'Measure around mid-knee to choose your size. Wear during activity, not overnight.',
    seller: 'PhysioPro Nigeria',
    rating: 4.6,
    reviews: 97,
    stock: 21,
    tags: ['knee', 'physiotherapy'],
    careGoals: ['knee mobility'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Ships in 48 hours',
  },
  {
    id: 'prod-first-aid-kit',
    name: 'Home first-aid kit',
    category: 'Recovery',
    price: 23500,
    currency: 'NGN',
    icon: 'first-aid',
    pack: '86 pieces · wall-mountable',
    description: 'Plasters, gauze, crepe bandages, antiseptic wipes, gloves and a first-aid guide.',
    howToUse: 'Keep in the kitchen or car. Restock items after use; check expiry dates every six months.',
    seller: 'Sinachi Pharmacy',
    rating: 4.7,
    reviews: 158,
    stock: 14,
    tags: ['first aid', 'family'],
    careGoals: ['home safety'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Same-day Lagos delivery',
  },
  {
    id: 'prod-heart-smart-fruit-box',
    name: 'Heart-smart fruit box',
    category: 'Groceries',
    price: 16500,
    currency: 'NGN',
    icon: 'fruit',
    pack: 'About 4 kg · weekly',
    description: 'Seasonal oranges, pawpaw, garden eggs, avocado and watermelon for fibre-rich snacks.',
    howToUse: 'Refrigerate avocado once ripe. Aim for two portions of fruit a day.',
    seller: 'Farmacy Fresh',
    rating: 4.9,
    reviews: 86,
    stock: 30,
    tags: ['fruit', 'fibre'],
    careGoals: ['heart health', 'metabolic balance'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Fresh delivery tomorrow',
  },
  {
    id: 'prod-high-fiber-breakfast-pack',
    name: 'High-fibre breakfast pack',
    category: 'Nutrition',
    price: 21400,
    currency: 'NGN',
    icon: 'grains',
    pack: 'Oats, chia, tiger nuts, unsweetened yoghurt',
    description: 'Two weeks of low added-sugar breakfasts designed with the Metabolic Kitchen dietitians.',
    howToUse: 'Follow the recipe card inside — each serving is under 30 g of carbohydrate.',
    seller: 'Farmacy Fresh',
    rating: 4.8,
    reviews: 73,
    stock: 16,
    tags: ['breakfast', 'low sugar'],
    careGoals: ['high-fibre breakfasts', 'low added sugar'],
    pharmacistReview: false,
    requiresPrescription: false,
    delivery: 'Cold-chain delivery',
  },
];

export function findMarketplaceProducts(ids: string[]) {
  const lookup = new Set(ids);
  return marketplaceProducts.filter((product) => lookup.has(product.id));
}
