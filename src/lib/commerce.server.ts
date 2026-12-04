import { supabase } from "@/integrations/supabase/client";
import { cache } from "react";
import { finalMmkToUsd, hasRetailPrice, resolveMmk } from "./pricing";

export type PurchaseMode = "retail" | "wholesale";

export interface PricingResult {
  productId: string;
  name: string;
  sku: string | null;
  brandName: string | null;
  mode: PurchaseMode;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  currency: string;
  inStock: boolean;
  inventoryCount: number | null;
  minWholesaleQty: number | null;
  /** Current MMK unit price for formula-priced products (null otherwise). */
  finalPriceMmk: number | null;
}

/**
 * Centralized pricing and stock validation service
 */
export async function calculateAndValidateItem(
  productId: string,
  mode: PurchaseMode,
  quantity: number,
  rate?: number,
): Promise<PricingResult> {
  // 1. Retrieve current database product info
  const { data: product, error } = await supabase
    .from("products")
    .select("*, brand:brands(name)")
    .eq("id", productId)
    .single();

  if (error || !product) {
    throw new Error("Product not found or inaccessible");
  }

  if (
    !hasRetailPrice({
      finalPriceMmk: product.final_price_mmk,
      retailPriceUsd: product.retail_price_usd,
      basePriceUsd: product.base_price_usd,
      productCost: product.bottle_price_sgd,
    })
  ) {
    throw new Error("Price on request. Please contact the store on Viber before ordering.");
  }

  // 2. Validate stock
  const inventoryCount = product.stock_quantity ?? 0;
  const isAvailable = inventoryCount >= quantity;

  if (!isAvailable) {
    const unitLabel = inventoryCount === 1 ? "unit" : "units";
    const verb = inventoryCount === 1 ? "is" : "are";
    throw new Error(
      `Only ${inventoryCount} ${unitLabel} of ${product.name} ${verb} currently available in stock.`,
    );
  }

  // 3. Validate purchasing mode and quantity thresholds
  const minWholesaleQty = product.min_wholesale_qty ?? 24; // Default if not set

  if (mode === "wholesale" && quantity < minWholesaleQty) {
    throw new Error(`Wholesale requires a minimum of ${minWholesaleQty} units.`);
  }

  // 4. Calculate price based on mode
  // Never trust client prices, always use DB prices
  const storedUnitPrice =
    mode === "wholesale"
      ? product.wholesale_price_usd && product.wholesale_price_usd > 0
        ? product.wholesale_price_usd
        : product.base_price_usd
      : product.retail_price_usd && product.retail_price_usd > 0
        ? product.retail_price_usd
        : product.base_price_usd;
  const currentRate = rate ?? (await getCurrentExchangeRate());
  const finalPriceMmk =
    mode === "retail"
      ? resolveMmk(
          product.final_price_mmk,
          storedUnitPrice,
          currentRate,
          1,
          product.bottle_price_sgd,
        )
      : null;
  const unitPrice =
    finalPriceMmk === null ? storedUnitPrice : finalMmkToUsd(finalPriceMmk, currentRate);

  return {
    productId: product.id,
    name: product.name,
    sku: product.sku,
    brandName: product.brand?.name ?? null,
    mode,
    quantity,
    unitPrice,
    subtotal: unitPrice * quantity,
    currency: "USD",
    inStock: isAvailable,
    inventoryCount,
    minWholesaleQty,
    // Keep internal USD totals consistent with the MMK price; wholesale stays live-rate converted.
    finalPriceMmk,
  };
}

/**
 * Get the latest exchange rate set by an admin.
 */
export const getCurrentExchangeRate = cache(
  async function getCurrentExchangeRate(): Promise<number> {
    const { data, error } = await supabase
      .from("exchange_rates")
      .select("rate")
      .eq("from_currency", "USD")
      .eq("to_currency", "MMK")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(`Exchange rate fetch failed: ${error.message}`);
    if (!data || !Number.isFinite(data.rate) || data.rate <= 0) {
      throw new Error("No valid USD-to-MMK exchange rate is configured.");
    }

    return data.rate;
  },
);

/**
 * Format price in MMK with proper separators
 */
export function formatMMK(amount: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(amount)) + " MMK";
}

/**
 * Convert USD to MMK based on a provided rate
 */
export function convertUsdToMmk(usdAmount: number, rate: number): number {
  return usdAmount * rate;
}
