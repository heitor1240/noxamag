DROP POLICY IF EXISTS "Admins can view company products" ON public.company_products;
CREATE POLICY "Admins can view company products"
ON public.company_products
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can insert company products" ON public.company_products;
CREATE POLICY "Admins can insert company products"
ON public.company_products
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can update company products" ON public.company_products;
CREATE POLICY "Admins can update company products"
ON public.company_products
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can delete company products" ON public.company_products;
CREATE POLICY "Admins can delete company products"
ON public.company_products
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));
