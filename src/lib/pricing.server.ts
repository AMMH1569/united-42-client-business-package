import { calculateFinalPriceMmk, finalMmkToUsd } from "./pricing";

async function getUsdMmkRate(supabase: any): Promise<number> {
  const { data } = await supabase
    .from("exchange_rates")
    .select("rate")
    .eq("from_currency", "USD")
    .eq("to_currency", "MMK")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const rate = Number(data?.rate);
  return Number.isFinite(rate) && rate > 0 ? rate : 3500;
}

/**
 * When a bottle price (SGD) is supplied by the admin, derive the final selling
 * price from it: (bottle x 3500) + 120000 MMK, stored as its USD equivalent so
 * the existing catalog display (USD -> MMK at the live rate) shows that amount.
 */
export async function applyBottlePricePricing(
  supabase: any,
  payload: Record<string, any>
): Promise<Record<string, any>> {
  const bottle = Number(payload['bottle_price_sgd']);
  if (!Number.isFinite(bottle) || bottle <= 0) {
    // Bottle price explicitly cleared -> drop the MMK snapshot so the product
    // falls back to the standard USD -> live-rate display.
    if ('bottle_price_sgd' in payload) payload['final_price_mmk'] = null;
    return payload;
  }

  const rate = await getUsdMmkRate(supabase);
  const usd = finalMmkToUsd(calculateFinalPriceMmk(bottle), rate);
  if (usd <= 0) return payload;

  payload['bottle_price_sgd'] = bottle;
  // Snapshot the formula's MMK result: this is the source of truth for display
  // and stays fixed regardless of later exchange-rate changes.
  payload['final_price_mmk'] = calculateFinalPriceMmk(bottle);
  payload['base_price_usd'] = usd;
  payload['retail_price_usd'] = usd;
  return payload;
}
