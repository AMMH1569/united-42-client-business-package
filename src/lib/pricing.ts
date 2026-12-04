/**
 * Automatic product selling price in MMK.
 *
 * Final Selling Price (MMK) = (Product Cost x current exchange rate) + 100,000
 *
 * Delivery fees are charged separately and are NOT part of this formula.
 */
export const PRODUCT_PRICE_FIXED_FEE_MMK = 100000;

export interface RetailPriceSource {
  finalPriceMmk?: number | null;
  retailPriceUsd?: number | null;
  basePriceUsd?: number | null;
  productCost?: number | null;
}

export function hasRetailPrice(source: RetailPriceSource): boolean {
  return [
    source.finalPriceMmk,
    source.retailPriceUsd,
    source.basePriceUsd,
    source.productCost,
  ].some((value) => typeof value === "number" && Number.isFinite(value) && value > 0);
}

/** Final selling price in MMK derived from product cost and the current admin rate. */
export function calculateFinalPriceMmk(productCost: number, exchangeRate: number): number {
  if (
    !Number.isFinite(productCost) ||
    productCost <= 0 ||
    !Number.isFinite(exchangeRate) ||
    exchangeRate <= 0
  )
    return 0;
  return productCost * exchangeRate + PRODUCT_PRICE_FIXED_FEE_MMK;
}

/**
 * The legacy USD price columns are kept in sync for existing integrations.
 */
export function finalMmkToUsd(finalMmk: number, usdMmkRate: number): number {
  if (!Number.isFinite(usdMmkRate) || usdMmkRate <= 0) return 0;
  return Math.round((finalMmk / usdMmkRate) * 100) / 100;
}

export function formatMmkPreview(amount: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(amount)) + " MMK";
}

/**
 * Display/charge price in MMK for a product line.
 *
 * Cost-based products always use the current admin rate, so a rate change
 * immediately updates their MMK selling price. Legacy products retain their
 * stored MMK price or are converted from their legacy USD price.
 */
export function resolveMmk(
  finalPriceMmk: number | null | undefined,
  usdAmount: number,
  rate: number,
  quantity = 1,
  productCost?: number | null,
): number {
  const cost = Number(productCost);
  if (Number.isFinite(cost) && cost > 0) {
    return calculateFinalPriceMmk(cost, rate) * quantity;
  }

  const snapshot = Number(finalPriceMmk);
  if (Number.isFinite(snapshot) && snapshot > 0) return snapshot * quantity;
  return usdAmount * rate;
}
