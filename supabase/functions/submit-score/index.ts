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
    // Parse body
    let score = 0;
    let streakType: string | null = null;
    let countryCode = "XX";

    try {
      const body = await req.json();
      score = typeof body.score === "number" ? Math.max(0, Math.round(body.score)) : 0;
      streakType = typeof body.streak_type === "string" ? body.streak_type.slice(0, 50) : null;
      if (body.country_code && typeof body.country_code === "string" && body.country_code.length === 2) {
        countryCode = body.country_code.toUpperCase();
      }
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid request body" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    if (score <= 0) {
      return new Response(
        JSON.stringify({ error: "Score must be positive" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Get IP
    const forwarded = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const rawIp = forwarded?.split(",")[0] || realIp || "unknown";
    const ip = normalizeIP(rawIp);
    const ipHash = await hashIP(ip);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Find or create player
    const { data: existing } = await supabase
      .from("players")
      .select("id, leaderboard_name, country_code, best_score, total_score, last_score, runs_count")
      .eq("ip_hash", ipHash)
      .maybeSingle();

    let playerId: string;
    let playerName: string;
    let playerCountry: string;
    let newBest: number;
    let newTotal: number;
    let newRunsCount: number;

    if (existing) {
      playerId = existing.id;
      playerName = existing.leaderboard_name;
      playerCountry = countryCode !== "XX" ? countryCode : existing.country_code;
      newBest = Math.max(existing.best_score, score);
      newTotal = (existing.total_score || 0) + score;
      newRunsCount = (existing.runs_count || 0) + 1;

      await supabase
        .from("players")
        .update({
          best_score: newBest,
          total_score: newTotal,
          last_score: score,
          runs_count: newRunsCount,
          country_code: playerCountry,
          last_seen_at: new Date().toISOString(),
        })
        .eq("id", playerId);
    } else {
      playerName = generateLeaderboardName();
      playerCountry = countryCode;
      newBest = score;
      newTotal = score;
      newRunsCount = 1;

      const { data: newPlayer, error: insertError } = await supabase
        .from("players")
        .insert({
          ip_hash: ipHash,
          ip_address: ip,
          leaderboard_name: playerName,
          country_code: playerCountry,
          best_score: score,
          total_score: score,
          last_score: score,
          runs_count: 1,
        })
        .select("id")
        .single();

      if (insertError) throw new Error(`Player insert failed: ${insertError.message}`);
      playerId = newPlayer.id;
    }

    // Log run
    await supabase.from("runs").insert({
      player_id: playerId,
      score,
      streak_type: streakType,
    });

    // Compute rank (count players with higher best_score + 1)
    const { count: aboveCount } = await supabase
      .from("players")
      .select("id", { count: "exact", head: true })
      .gt("best_score", newBest);

    const rank = (aboveCount ?? 0) + 1;

    // Fetch top 10 for leaderboard display
    const { data: topPlayers } = await supabase
      .from("players")
      .select("id, leaderboard_name, country_code, best_score, total_score, runs_count")
      .order("best_score", { ascending: false })
      .limit(10);

    // Fetch nearby players (2 above and 2 below the player's rank)
    let nearbyPlayers: typeof topPlayers = [];
    if (rank > 10) {
      // Get players just above
      const { data: above } = await supabase
        .from("players")
        .select("id, leaderboard_name, country_code, best_score, total_score, runs_count")
        .gt("best_score", newBest)
        .order("best_score", { ascending: true })
        .limit(2);

      // Get players just below
      const { data: below } = await supabase
        .from("players")
        .select("id, leaderboard_name, country_code, best_score, total_score, runs_count")
        .lt("best_score", newBest)
        .order("best_score", { ascending: false })
        .limit(2);

      nearbyPlayers = [
        ...(above?.reverse() || []),
        ...(below || []),
      ];
    }

    const playerRow = {
      id: playerId,
      leaderboard_name: playerName,
      country_code: playerCountry,
      best_score: newBest,
      total_score: newTotal,
      runs_count: newRunsCount,
      last_score: score,
    };

    return new Response(
      JSON.stringify({
        player: playerRow,
        rank,
        leaderboard: topPlayers || [],
        nearby: nearbyPlayers || [],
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
