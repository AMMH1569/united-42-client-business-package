import { PriceTier } from "../data/products";

export const EXCHANGE_RATE = 4100; // 1 USD = 4100 MMK

export const formatUSD = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatMMK = (amountUSD: number) => {
  const mmk = amountUSD * EXCHANGE_RATE;
  return `≈ ${new Intl.NumberFormat('en-MM', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(mmk)} MMK`;
};

export const resolveTier = (tiers: PriceTier[], quantity: number): PriceTier => {
  const tier = tiers.find(t => 
    quantity >= t.minQuantity && (t.maxQuantity === null || quantity <= t.maxQuantity)
  );
  const result = tier || tiers[0];
  if (!result) throw new Error("No price tiers provided");
  return result;
};

export const startingPrice = (tiers: PriceTier[]) => tiers[0]?.unitPrice || 0;

export const bestPrice = (tiers: PriceTier[]) => {
  if (tiers.length === 0) return 0;
  const firstTier = tiers[0];
  if (!firstTier) return 0;
  return tiers.reduce((min, tier) => Math.min(min, tier.unitPrice), firstTier.unitPrice);
};

export const savingsPercent = (from: number, to: number) => {
  if (from === 0) return 0;
  return Math.round(((from - to) / from) * 100);
};

export const wholesaleThreshold = (tiers: PriceTier[]) => {
  const wholesaleTier = tiers.find(t => t.pricingType === 'wholesale');
  return wholesaleTier ? wholesaleTier.minQuantity : 24;
};
