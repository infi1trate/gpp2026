import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const DESCRIPTORS = [
  "Cheesy", "Saucy", "Crispy", "Spicy", "Extra",
  "Turbo", "Mega", "Ultra", "Supreme",
  "Sneaky", "Chaotic", "Lucky", "Greedy",
  "Cosmic", "Phantom", "Mystic", "Ancient",
  "Based", "Cursed", "Glitched", "Blazing",
  "Frozen", "Golden", "Shadow", "Rogue",
];

const NOUNS = [
  "Slice", "Crust", "Dough", "Oven", "Cheese", "Pepperoni",
  "Wizard", "Goblin", "Pirate", "Oracle", "Beast",
  "Alien", "Droid", "Signal", "Entity",
  "Bandit", "Thief", "Gremlin", "Knight", "Nomad",
];

function generateLeaderboardName(): string {
  const d = DESCRIPTORS[Math.floor(Math.random() * DESCRIPTORS.length)];
  const n = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${d} ${n}`;
}

async function hashIP(ip: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(ip + "_gpp2026_salt");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function normalizeIP(ip: string): string {
  return ip.trim().replace(/^::ffff:/, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Get IP from headers (Supabase edge functions expose this)
    const forwarded = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const rawIp = forwarded?.split(",")[0] || realIp || "unknown";
    const ip = normalizeIP(rawIp);
    const ipHash = await hashIP(ip);

    // Parse optional country_code from body
    let countryCode = "XX";
    try {
      const body = await req.json();
      if (body?.country_code && typeof body.country_code === "string" && body.country_code.length === 2) {
        countryCode = body.country_code.toUpperCase();
      }
    } catch {
      // No body or invalid JSON — that's fine
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Look up existing player by ip_hash
    const { data: existing, error: lookupError } = await supabase
      .from("players")
      .select("id, leaderboard_name, country_code, best_score, total_score, last_score, runs_count")
      .eq("ip_hash", ipHash)
      .maybeSingle();

    if (lookupError) {
      throw new Error(`Lookup failed: ${lookupError.message}`);
    }

    if (existing) {
      // Update last_seen and country_code if provided
      await supabase
        .from("players")
        .update({ last_seen_at: new Date().toISOString(), country_code: countryCode !== "XX" ? countryCode : existing.country_code })
        .eq("id", existing.id);

      return new Response(
        JSON.stringify({
          player_id: existing.id,
          leaderboard_name: existing.leaderboard_name,
          country_code: existing.country_code,
          best_score: existing.best_score,
          total_score: existing.total_score,
          last_score: existing.last_score,
          runs_count: existing.runs_count,
          is_new: false,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // New player
    const leaderboardName = generateLeaderboardName();
    const { data: newPlayer, error: insertError } = await supabase
      .from("players")
      .insert({
        ip_hash: ipHash,
        ip_address: ip, // stored server-side only, never returned
        leaderboard_name: leaderboardName,
        country_code: countryCode,
      })
      .select("id, leaderboard_name, country_code, best_score, total_score, last_score, runs_count")
      .single();

    if (insertError) {
      throw new Error(`Insert failed: ${insertError.message}`);
    }

    return new Response(
      JSON.stringify({
        player_id: newPlayer.id,
        leaderboard_name: newPlayer.leaderboard_name,
        country_code: newPlayer.country_code,
        best_score: newPlayer.best_score,
        total_score: newPlayer.total_score,
        last_score: newPlayer.last_score,
        runs_count: newPlayer.runs_count,
        is_new: true,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
