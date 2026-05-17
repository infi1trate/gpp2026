// Analytics — PostHog wrapper.
// Centralizes init + a small set of named events: page_open, section_impression,
// button_click, sponsor_click. All calls are no-ops until initAnalytics() runs,
// and silently swallow errors so analytics never breaks the UI.

import posthog from "posthog-js";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const POSTHOG_KEY = "phc_kNr6eGVaZKkFYu79xTN45BgDG9fxrnp6fbqyzhNfpVdw";
const POSTHOG_HOST = "https://us.i.posthog.com";

let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  try {
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      person_profiles: "identified_only",
      capture_pageview: false, // we capture manually via RouteTracker
      capture_pageleave: true,
      autocapture: false,
    });
    initialized = true;
  } catch {
    /* noop */
  }
}

type Props = Record<string, unknown>;

export function track(event: string, props?: Props) {
  if (!initialized) return;
  try {
    posthog.capture(event, props);
  } catch {
    /* noop */
  }
}

export const trackPageOpen = (path: string, props?: Props) =>
  track("page_open", { path, ...props });

export const trackButtonClick = (name: string, props?: Props) =>
  track("button_click", { name, ...props });

export const trackSponsorClick = (sponsor: string, props?: Props) =>
  track("sponsor_click", { sponsor, ...props });

export const trackImpression = (name: string, props?: Props) =>
  track("section_impression", { name, ...props });

// ── Gameplay events ──
export const trackParachuteTap = (props: Props) => track("parachute_tap", props);
export const trackBusTap = (props: Props) => track("bus_tap", props);

export type BonusType = "pizza_blast" | "sky_drop" | "stack_party";

export const trackBonusStart = (
  bonus_type: BonusType,
  props?: Props,
) => track("bonus_start", { bonus_type, ...props });

export const trackBonusEnd = (
  bonus_type: BonusType,
  props: Props,
) => track("bonus_end", { bonus_type, ...props });

export const trackFinaleWarmup = (tier: 1 | 2 | 3, props?: Props) =>
  track("finale_warmup", { tier, ...props });
export const trackFinaleUnlocked = (props?: Props) => track("finale_unlocked", props);
export const trackFinaleVideoStarted = (props?: Props) => track("finale_video_started", props);
export const trackFinaleVideoFinished = (props?: Props) => track("finale_video_finished", props);

/** Mount once at the router root — fires page_open on every route change. */
export function RouteTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageOpen(location.pathname + location.search, {
      referrer: document.referrer || undefined,
    });
  }, [location.pathname, location.search]);
  return null;
}

/** Hook: fire a single section_impression when the element first enters view. */
export function useImpression<T extends HTMLElement = HTMLElement>(
  name: string,
  props?: Props,
) {
  const ref = useRef<T | null>(null);
  const fired = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || fired.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !fired.current) {
            fired.current = true;
            trackImpression(name, props);
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);
  return ref;
}
