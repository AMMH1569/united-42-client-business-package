-- Force a metadata/cache bump without changing semantics
COMMENT ON TABLE public.receipts IS 'Standalone and order-derived receipts';
COMMENT ON TABLE public.receipt_items IS 'Line items for receipts';

-- Refresh PostgREST schema cache
NOTIFY pgrst, 'reload schema';