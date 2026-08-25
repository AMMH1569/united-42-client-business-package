-- 1. AI conversations/messages: remove the guessable session_id bypass.
DROP POLICY IF EXISTS "Users can manage their own conversations" ON public.ai_conversations;
DROP POLICY IF EXISTS "Users can manage their own messages" ON public.ai_messages;

CREATE POLICY "Users can manage their own conversations"
  ON public.ai_conversations FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage their own messages"
  ON public.ai_messages FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.ai_conversations c
    WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.ai_conversations c
    WHERE c.id = ai_messages.conversation_id AND c.user_id = auth.uid()
  ));

REVOKE SELECT, INSERT, UPDATE ON public.ai_conversations FROM anon;
REVOKE SELECT, INSERT ON public.ai_messages FROM anon;

-- 2. Payment proofs storage: verify order ownership, not just folder path.
DROP POLICY IF EXISTS "Admins can see all payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Owners and admins read payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own payment proofs" ON storage.objects;

CREATE POLICY "Owners and admins read payment proofs"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (
      public.has_role(auth.uid(), 'admin')
      OR (
        (storage.foldername(name))[1] = (auth.uid())::text
        AND EXISTS (
          SELECT 1
          FROM public.payment_proofs pp
          JOIN public.payments p ON p.id = pp.payment_id
          JOIN public.orders o ON o.id = p.order_id
          WHERE pp.image_url = storage.objects.name
            AND o.user_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Users can upload own payment proofs"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );

-- 3. Privileged SECURITY DEFINER routine must not be callable by clients.
REVOKE ALL ON FUNCTION public.process_order_inventory(uuid, uuid) FROM anon, authenticated, PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_order_inventory(uuid, uuid) TO service_role;