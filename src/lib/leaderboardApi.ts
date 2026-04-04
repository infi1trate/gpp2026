import { supabase } from "@/integrations/supabase/client";

export interface LeaderboardPlayer {
  id: string;
  leaderboard_name: string;
  country_code: string;
  best_score: number;
  total_score: number;
  runs_count: number;
  last_score?: number;
}

export interface SubmitScoreResult {
  player: LeaderboardPlayer;
  rank: number;
  leaderboard: LeaderboardPlayer[];
  nearby: LeaderboardPlayer[];
}

export async function submitScore(
  score: number,
  streakType?: string,
  countryCode?: string
): Promise<SubmitScoreResult> {
  const { data, error } = await supabase.functions.invoke("submit-score", {
    body: {
      score,
      streak_type: streakType ?? null,
      country_code: countryCode ?? undefined,
    },
  });

  if (error) throw error;
  return data as SubmitScoreResult;
}
