
CREATE TABLE public.partner_inquiries (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  company text,
  email text NOT NULL,
  type text,
  message text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.partner_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "No direct select on partner_inquiries" ON public.partner_inquiries FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "No direct insert on partner_inquiries" ON public.partner_inquiries FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "No direct update on partner_inquiries" ON public.partner_inquiries FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY "No direct delete on partner_inquiries" ON public.partner_inquiries FOR DELETE TO anon, authenticated USING (false);
