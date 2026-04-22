CREATE TABLE public.notify_signups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  city_slug TEXT NOT NULL,
  city_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_notify_signups_city_slug ON public.notify_signups(city_slug);
CREATE INDEX idx_notify_signups_email ON public.notify_signups(email);

ALTER TABLE public.notify_signups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "No direct select on notify_signups" ON public.notify_signups FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "No direct insert on notify_signups" ON public.notify_signups FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "No direct update on notify_signups" ON public.notify_signups FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY "No direct delete on notify_signups" ON public.notify_signups FOR DELETE TO anon, authenticated USING (false);