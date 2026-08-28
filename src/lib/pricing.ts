/**
 * Automatic product pricing formula (admin product create/edit only).
 *
 * Final Selling Price (MMK) = (Bottle Price SGD x 3,500) + 120,000
 *
 * Delivery fees are charged separately and are NOT part of this formula.
 */
export const BOTTLE_PRICE_MULTIPLIER = 3500;
export const BOTTLE_PRICE_FIXED_FEE = 120000;

/** Final selling price in MMK derived from the SGD bottle price. */
export function calculateFinalPriceMmk(bottlePriceSgd: number): number {
  if (!Number.isFinite(bottlePriceSgd) || bottlePriceSgd <= 0) return 0;
  return bottlePriceSgd * BOTTLE_PRICE_MULTIPLIER + BOTTLE_PRICE_FIXED_FEE;
}

/**
 * The catalog stores prices in USD and converts to MMK at display time using
 * the live USD -> MMK rate, so we store the USD equivalent of the final MMK price.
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
 * Products priced with the bottle-price formula carry a snapshot MMK price
 * (`final_price_mmk`) that must NOT move with the USD -> MMK exchange rate.
 * Everything else keeps the legacy live-rate conversion.
 */
export function resolveMmk(
  finalPriceMmk: number | null | undefined,
  usdAmount: number,
  rate: number,
  quantity = 1,
): number {
  const snapshot = Number(finalPriceMmk);
  if (Number.isFinite(snapshot) && snapshot > 0) return snapshot * quantity;
  return usdAmount * rate;
}
