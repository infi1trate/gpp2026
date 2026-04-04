
-- Create a function to prune players outside the top 50,000 by best_score
CREATE OR REPLACE FUNCTION public.prune_leaderboard()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.players
  WHERE id NOT IN (
    SELECT id FROM public.players
    ORDER BY best_score DESC, last_seen_at DESC
    LIMIT 50000
  );
END;
$$;
