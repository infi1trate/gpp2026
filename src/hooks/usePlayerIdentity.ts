import { useState, useEffect, useCallback } from "react";
import { identifyPlayer, clearPlayerCache, type PlayerIdentity } from "@/lib/playerIdentity";

export function usePlayerIdentity() {
  const [player, setPlayer] = useState<PlayerIdentity | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const identify = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const result = await identifyPlayer();
      setPlayer(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to identify player");
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const refresh = useCallback(() => {
    clearPlayerCache();
    setPlayer(null);
    identify();
  }, [identify]);

  return { player, loading, error, identify, refresh };
}
