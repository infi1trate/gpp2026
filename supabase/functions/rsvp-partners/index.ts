// Proxies the PizzaDAO partners endpoint (sponsor -> events mapping).
// The upstream rejects cross-origin requests, so we add permissive CORS.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const UPSTREAM = "https://api.rsv.pizza/api/gpp/partners";
const CACHE_TTL_MS = 5 * 60 * 1000;

let cache: { at: number; body: string; status: number } | null = null;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (cache && Date.now() - cache.at < CACHE_TTL_MS) {
    return new Response(cache.body, {
      status: cache.status,
      headers: { ...corsHeaders, "Content-Type": "application/json", "X-Cache": "HIT" },
    });
  }

  try {
    const upstream = await fetch(UPSTREAM, {
      headers: { Accept: "application/json", Origin: "https://globalpizza.party" },
    });
    const body = await upstream.text();
    if (upstream.ok) cache = { at: Date.now(), body, status: upstream.status };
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
