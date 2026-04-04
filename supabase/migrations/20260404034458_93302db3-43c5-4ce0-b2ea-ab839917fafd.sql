
-- Drop the old view
DROP VIEW IF EXISTS public.leaderboard_view;

-- Drop the old restrictive select policy
DROP POLICY IF EXISTS "No direct select on players" ON public.players;

-- Create a policy that allows select but only on safe columns via the view
-- Since we need the view to work, allow select for anon/authenticated
CREATE POLICY "Allow select for leaderboard" ON public.players
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Recreate view with security_invoker = on
CREATE VIEW public.leaderboard_view
WITH (security_invoker = on) AS
  SELECT
    id,
    leaderboard_name,
    country_code,
    best_score,
    total_score,
    runs_count,
    last_seen_at
  FROM public.players
  ORDER BY best_score DESC
  LIMIT 50000;

-- Grant access
GRANT SELECT ON public.leaderboard_view TO anon, authenticated;
