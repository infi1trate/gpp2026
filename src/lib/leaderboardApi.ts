import { supabase } from "@/integrations/supabase/client";

export interface PlayerIdentity {
  id: string;
  leaderboard_name: string;
  country_code: string;
  best_score: number;
  total_score: number;
  runs_count: number;
  is_new: boolean;
}

export interface LeaderboardEntry {
  id: string;
  leaderboard_name: string;
  country_code: string | null;
  best_score: number;
  total_score: number;
  runs_count: number;
  last_seen_at: string;
}

export interface ScoreSubmissionResult {
  player: Omit<PlayerIdentity, "is_new">;
  rank: number;
  top: LeaderboardEntry[];
  nearby: LeaderboardEntry[];
}

const IDENTITY_CACHE_KEY = "gpp_player_identity";
const CACHE_TTL = 30 * 60 * 1000; // 30 min

export async function identifyPlayer(): Promise<PlayerIdentity> {
  // Check cache
  try {
    const cached = JSON.parse(localStorage.getItem(IDENTITY_CACHE_KEY) || "");
    if (cached && Date.now() - cached._ts < CACHE_TTL) {
      const { _ts, ...identity } = cached;
      return identity as PlayerIdentity;
    }
  } catch {}

  const { data, error } = await supabase.functions.invoke("identify-player");
  if (error) throw error;

  // Cache
  try {
    localStorage.setItem(IDENTITY_CACHE_KEY, JSON.stringify({ ...data, _ts: Date.now() }));
  } catch {}

  return data as PlayerIdentity;
}

export async function submitScore(score: number, streakType?: string): Promise<ScoreSubmissionResult> {
  const { data, error } = await supabase.functions.invoke("submit-score", {
    body: { score, streak_type: streakType },
  });
  if (error) throw error;

  // Update cached identity
  try {
    const cached = JSON.parse(localStorage.getItem(IDENTITY_CACHE_KEY) || "{}");
    if (cached.id) {
      localStorage.setItem(IDENTITY_CACHE_KEY, JSON.stringify({
        ...cached,
        ...data.player,
        _ts: Date.now(),
      }));
    }
  } catch {}

  return data as ScoreSubmissionResult;
}
