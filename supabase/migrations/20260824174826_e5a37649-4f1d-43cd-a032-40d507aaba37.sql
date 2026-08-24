GRANT SELECT, INSERT, UPDATE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
GRANT SELECT, INSERT ON public.payment_proofs TO authenticated;
GRANT ALL ON public.payment_proofs TO service_role;

DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can manage own payment proofs" ON public.payment_proofs;

CREATE POLICY "View own or admin payments" ON public.payments FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = payments.order_id AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

CREATE POLICY "Insert own payments" ON public.payments FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = payments.order_id AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

CREATE POLICY "Admins update payments" ON public.payments FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users update own unconfirmed payments" ON public.payments FOR UPDATE TO authenticated
USING (status IS DISTINCT FROM 'confirmed' AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = payments.order_id AND o.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = payments.order_id AND o.user_id = auth.uid()));

CREATE POLICY "View own or admin payment proofs" ON public.payment_proofs FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.payments p JOIN public.orders o ON o.id = p.order_id WHERE p.id = payment_proofs.payment_id AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

CREATE POLICY "Insert own payment proofs" ON public.payment_proofs FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.payments p JOIN public.orders o ON o.id = p.order_id WHERE p.id = payment_proofs.payment_id AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

DROP POLICY IF EXISTS "Users can see their own payment proofs" ON storage.objects;
CREATE POLICY "Owners and admins read payment proofs" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'payment-proofs');