
-- Drop the permissive "allow all" SELECT policy on players
DROP POLICY IF EXISTS "Allow select for leaderboard" ON public.players;

-- Replace with a restrictive policy that denies direct SELECT access
CREATE POLICY "No direct select on players"
  ON public.players FOR SELECT
  TO anon, authenticated
  USING (false);
