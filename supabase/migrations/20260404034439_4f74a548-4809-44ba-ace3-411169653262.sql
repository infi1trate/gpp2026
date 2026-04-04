
-- Create players table
CREATE TABLE public.players (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address TEXT,
  ip_hash TEXT UNIQUE NOT NULL,
  leaderboard_name TEXT NOT NULL,
  country_code TEXT DEFAULT 'XX',
  best_score INTEGER NOT NULL DEFAULT 0,
  total_score BIGINT NOT NULL DEFAULT 0,
  last_score INTEGER NOT NULL DEFAULT 0,
  runs_count INTEGER NOT NULL DEFAULT 0,
  last_seen_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create runs table
CREATE TABLE public.runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  streak_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_players_best_score ON public.players (best_score DESC);
CREATE INDEX idx_players_total_score ON public.players (total_score DESC);
CREATE INDEX idx_players_ip_hash ON public.players (ip_hash);
CREATE INDEX idx_runs_player_id ON public.runs (player_id);

-- Enable RLS
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.runs ENABLE ROW LEVEL SECURITY;

-- Players: anyone can read leaderboard data (but ip_address is hidden via view)
-- No direct client access to players table — all writes go through edge function
CREATE POLICY "No direct select on players" ON public.players FOR SELECT USING (false);
CREATE POLICY "No direct insert on players" ON public.players FOR INSERT WITH CHECK (false);
CREATE POLICY "No direct update on players" ON public.players FOR UPDATE USING (false);
CREATE POLICY "No direct delete on players" ON public.players FOR DELETE USING (false);

-- Runs: no direct client access
CREATE POLICY "No direct select on runs" ON public.runs FOR SELECT USING (false);
CREATE POLICY "No direct insert on runs" ON public.runs FOR INSERT WITH CHECK (false);

-- Create a public view that hides sensitive fields
CREATE VIEW public.leaderboard_view
WITH (security_invoker = false) AS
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

-- Grant access to the view for anon/authenticated
GRANT SELECT ON public.leaderboard_view TO anon, authenticated;

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_players_updated_at
  BEFORE UPDATE ON public.players
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
