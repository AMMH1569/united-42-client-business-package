-- Grant Data API access for receipts and receipt_items
GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipts TO authenticated;
GRANT ALL ON public.receipts TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipt_items TO authenticated;
GRANT ALL ON public.receipt_items TO service_role;

-- Refresh PostgREST schema cache so the new relationships are visible
NOTIFY pgrst, 'reload schema';