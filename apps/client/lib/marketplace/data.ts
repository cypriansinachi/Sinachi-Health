export type MarketCategory =
  | 'Devices'
  | 'Medicine'
  | 'Nutrition'
  | 'Groceries'
  | 'Recovery'
  | 'Wellness';

export interface MarketplaceProduct {
  id: string;
  name: string;
  category: MarketCategory;
  price: number;
  currency: 'NGN';
  image: string;
  description: string;
  seller: string;
  rating: number;
  stock: number;
  tags: string[];
  careGoals: string[];
  requiresPrescription: boolean;
  delivery: string;
}

export const marketplaceProducts: MarketplaceProduct[] = [
  {
    id: 'prod-bp-monitor-omron-lite',
    name: 'Omron Lite Blood Pressure Monitor',
    category: 'Devices',
    price: 68500,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1583912267550-1f5f0f4747f9?auto=format&fit=crop&w=900&q=80',
    description: 'Upper-arm digital monitor with memory, large display, and travel pouch.',
    seller: 'Sinachi Pharmacy',
    rating: 4.8,
    stock: 18,
    tags: ['blood pressure', 'home vitals', 'hypertension'],
    careGoals: ['hypertension tracking', 'home monitoring'],
    requiresPrescription: false,
    delivery: 'Same-day Lagos delivery',
  },
  {
    id: 'prod-glucose-kit-accucheck',
    name: 'AccuCheck Glucose Starter Kit',
    category: 'Devices',
    price: 42200,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80',
    description: 'Meter, strips, lancets, and logbook for guided glucose checks.',
    seller: 'MedSupply Direct',
    rating: 4.7,
    stock: 24,
    tags: ['glucose', 'diabetes', 'monitoring'],
    careGoals: ['metabolic balance', 'diabetes prevention'],
    requiresPrescription: false,
    delivery: 'Ships in 24 hours',
  },
  {
    id: 'prod-digital-thermometer',
    name: 'FastRead Digital Thermometer',
    category: 'Devices',
    price: 9500,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80',
    description: 'Water-resistant thermometer for fever checks and family care kits.',
    seller: 'Sinachi Pharmacy',
    rating: 4.6,
    stock: 45,
    tags: ['fever', 'temperature', 'home care'],
    careGoals: ['symptom tracking'],
    requiresPrescription: false,
    delivery: 'Pickup or courier',
  },
  {
    id: 'prod-vitamin-d3',
    name: 'Vitamin D3 1000 IU Softgels',
    category: 'Wellness',
    price: 12800,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=900&q=80',
    description: 'Thirty-day supplement pack for clinician-approved maintenance routines.',
    seller: 'Sinachi Pharmacy',
    rating: 4.5,
    stock: 36,
    tags: ['vitamin', 'supplement', 'bone health'],
    careGoals: ['maintenance supplement', 'wellness'],
    requiresPrescription: false,
    delivery: 'Ships in 24 hours',
  },
  {
    id: 'prod-electrolyte-sachets',
    name: 'HydraBalance Electrolyte Sachets',
    category: 'Recovery',
    price: 7600,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=900&q=80',
    description: 'Low-sugar oral hydration sachets for heat, exercise, and recovery days.',
    seller: 'Wellness Depot',
    rating: 4.4,
    stock: 58,
    tags: ['hydration', 'electrolyte', 'recovery'],
    careGoals: ['hydration', 'steady energy'],
    requiresPrescription: false,
    delivery: 'Same-day Lagos delivery',
  },
  {
    id: 'prod-knee-compression-sleeve',
    name: 'FlexCare Knee Compression Sleeve',
    category: 'Recovery',
    price: 18400,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
    description: 'Breathable support sleeve for light physiotherapy and daily knee stability.',
    seller: 'PhysioPro Nigeria',
    rating: 4.6,
    stock: 21,
    tags: ['knee', 'physiotherapy', 'mobility'],
    careGoals: ['knee mobility', 'light recovery'],
    requiresPrescription: false,
    delivery: 'Ships in 48 hours',
  },
  {
    id: 'prod-paracetamol-500',
    name: 'Paracetamol 500mg Tablets',
    category: 'Medicine',
    price: 1800,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=900&q=80',
    description: 'Pain and fever relief pack. Use only as directed by a clinician or pharmacist.',
    seller: 'Sinachi Pharmacy',
    rating: 4.3,
    stock: 112,
    tags: ['medicine', 'pain', 'fever'],
    careGoals: ['symptom support'],
    requiresPrescription: false,
    delivery: 'Pharmacist review at checkout',
  },
  {
    id: 'prod-heart-smart-fruit-box',
    name: 'Heart Smart Fruit Box',
    category: 'Groceries',
    price: 16500,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=80',
    description: 'Curated apples, citrus, berries, and avocado for fiber-rich snacks.',
    seller: 'Farmacy Fresh',
    rating: 4.9,
    stock: 30,
    tags: ['fruit', 'fiber', 'heart'],
    careGoals: ['steady energy', 'metabolic balance'],
    requiresPrescription: false,
    delivery: 'Fresh delivery tomorrow',
  },
  {
    id: 'prod-high-fiber-breakfast-pack',
    name: 'High-Fiber Breakfast Pack',
    category: 'Nutrition',
    price: 21400,
    currency: 'NGN',
    image: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=900&q=80',
    description: 'Oats, chia, nuts, and unsweetened yoghurt vouchers for breakfast routines.',
    seller: 'Farmacy Fresh',
    rating: 4.8,
    stock: 16,
    tags: ['breakfast', 'fiber', 'low sugar'],
    careGoals: ['high-fiber breakfasts', 'low added sugar'],
    requiresPrescription: false,
    delivery: 'Cold-chain delivery',
  },
];

export function formatNaira(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function findMarketplaceProducts(ids: string[]) {
  const lookup = new Set(ids);
  return marketplaceProducts.filter((product) => lookup.has(product.id));
}
