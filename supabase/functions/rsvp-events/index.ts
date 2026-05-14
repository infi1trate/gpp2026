// Proxies the PizzaDAO RSVP events API. The upstream only allow-lists production
// origins, so calling it directly from preview/dev domains fails CORS. This
// proxy adds a permissive CORS header and forwards the JSON unchanged.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const UPSTREAM = "https://backend-pizza-dao.vercel.app/api/gpp/events";
// Mirror upstream's ~5 min cache.
const CACHE_TTL_MS = 5 * 60 * 1000;

// Tiny in-memory cache keyed by query string. Edge function instances are
// short-lived but this still cuts repeat fetches within a warm instance.
const cache = new Map<string, { at: number; body: string; status: number }>();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const qs = url.search || "?limit=200&offset=0";
  const cacheKey = qs;

  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return new Response(hit.body, {
      status: hit.status,
      headers: { ...corsHeaders, "Content-Type": "application/json", "X-Cache": "HIT" },
    });
  }

  try {
    const upstream = await fetch(`${UPSTREAM}${qs}`, {
      headers: {
        Accept: "application/json",
        // Send a real-ish origin so upstream CORS middleware doesn't 500.
        Origin: "https://globalpizza.party",
      },
    });
    const body = await upstream.text();
    if (upstream.ok) cache.set(cacheKey, { at: Date.now(), body, status: upstream.status });
    return new Response(body, {
      status: upstream.status,
      headers: {
        ...corsHeaders,
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
        "X-Cache": "MISS",
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "upstream_fetch_failed", message: String(err) }),
      { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
