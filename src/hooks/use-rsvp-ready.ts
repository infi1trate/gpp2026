import { useEffect, useState } from "react";
import { getRsvpReadyKeys, getRsvpReadyKeysSync } from "@/lib/rsvpEvents";

/**
 * Returns a Set of normalized city keys that currently have an RSVP-open event.
 * Hydrates from the shared rsvpEvents cache; safe to call from many components —
 * no extra network traffic.
 */
export function useRsvpReady(): Set<string> {
  const [keys, setKeys] = useState<Set<string>>(() => getRsvpReadyKeysSync() ?? new Set());

  useEffect(() => {
    let cancelled = false;
    getRsvpReadyKeys().then((set) => {
      if (!cancelled) setKeys(set);
    });
    return () => { cancelled = true; };
  }, []);

  return keys;
}
