ALTER TABLE public.products ADD COLUMN IF NOT EXISTS final_price_mmk numeric;

COMMENT ON COLUMN public.products.final_price_mmk IS 'Snapshot of the fixed selling price in MMK derived from bottle_price_sgd: (bottle_price_sgd * 3500) + 120000. When set, this is the displayed/charged MMK price and does not move with the USD-MMK exchange rate.';