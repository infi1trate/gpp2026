import { supabase } from "@/integrations/supabase/client";

export interface PlayerIdentity {
  player_id: string;
  leaderboard_name: string;
  country_code: string;
  best_score: number;
  total_score: number;
  last_score: number;
  runs_count: number;
  is_new: boolean;
}

const CACHE_KEY = "gpp_player_identity";
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes

interface CachedIdentity {
  data: PlayerIdentity;
  timestamp: number;
}

function getCached(): PlayerIdentity | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached: CachedIdentity = JSON.parse(raw);
    if (Date.now() - cached.timestamp > CACHE_TTL) return null;
    return cached.data;
  } catch {
    return null;
  }
}

function setCache(data: PlayerIdentity) {
  try {
    const cached: CachedIdentity = { data, timestamp: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch {}
}

export function clearPlayerCache() {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {}
}

let inflightPromise: Promise<PlayerIdentity> | null = null;

export async function identifyPlayer(countryCode?: string): Promise<PlayerIdentity> {
  // Return cache if fresh
  const cached = getCached();
  if (cached) return cached;

  // Deduplicate concurrent calls
  if (inflightPromise) return inflightPromise;

  inflightPromise = (async () => {
    try {
      const { data, error } = await supabase.functions.invoke("identify-player", {
        body: countryCode ? { country_code: countryCode } : {},
      });

      if (error) throw error;

      const identity = data as PlayerIdentity;
      setCache(identity);
      return identity;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}
