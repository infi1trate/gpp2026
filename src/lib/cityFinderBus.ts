// Tiny pub/sub bridge so the hero search and the lower "Find Your Party"
// section share one discovery flow. Hero dispatches a search query; the
// CityFinder section listens, applies the query, and the caller scrolls.

const EVENT = "cityfinder:apply-search";

export interface CityFinderSearchPayload {
  query: string;
  // Optional region filter; "All" is the default.
  region?: string;
}

export function applySearchToCityFinder(payload: CityFinderSearchPayload) {
  // Scroll first so the section is visible by the time the dropdown re-opens.
  const target = document.getElementById("cities");
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  // Defer event dispatch slightly so the section is mounted/in-view.
  window.setTimeout(() => {
    window.dispatchEvent(new CustomEvent<CityFinderSearchPayload>(EVENT, { detail: payload }));
  }, 250);
}

export function subscribeCityFinderSearch(
  handler: (payload: CityFinderSearchPayload) => void,
): () => void {
  const listener = (e: Event) => {
    const detail = (e as CustomEvent<CityFinderSearchPayload>).detail;
    if (detail) handler(detail);
  };
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
