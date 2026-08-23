import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

const getPublicClient = () => createClient(
  process.env['SUPABASE_URL']!,
  process.env['SUPABASE_PUBLISHABLE_KEY']!,
  {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  },
);

export const formatPrice = (usdAmount: number, rate: number) => {
  const mmkAmount = Math.round(usdAmount * rate);
  const formattedUsd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(usdAmount);
  
  const formattedMmk = new Intl.NumberFormat('en-MM', {
    maximumFractionDigits: 0,
  }).format(mmkAmount);
  
  return `${formattedUsd} · ${formattedMmk} MMK`;
};

export const calculateLineItem = (qty: number, tiers: any[]) => {
  const matchingTier = tiers
    .filter(t => qty >= t.min_qty && (t.max_qty === null || qty <= t.max_qty))
    .sort((a, b) => b.min_qty - a.min_qty)[0];
    
  const unitPrice = matchingTier ? matchingTier.unit_price_usd : tiers[0]?.unit_price_usd || 0;
  return {
    unitPrice,
    totalPrice: unitPrice * qty
  };
};
