import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DESCRIPTORS = [
  "Pizza","Saucy","Crispy","Turbo","Cosmic","Lucky","Phantom","Supreme",
  "Chaotic","Cheesy","Mozzarella","Pepperoni","Dough","Baked","Glitched",
  "Spicy","Mega","Ultra","Blazing","Frozen","Shadow","Neon","Mystic","Ancient",
];
const NOUNS = [
  "Alien","Goblin","Wizard","Pirate","Oracle","Gremlin","Bandit","Beast",
  "Entity","Phantom","Droid","Thief","Runner","Captain","Mutant",
  "Knight","Ninja","Hawk","Yeti","Chef","Signal",
];

function generateName(hash: string, attempt = 0): string {
  const val = parseInt(hash.slice(attempt, attempt + 8), 16) || 0;
  const d = DESCRIPTORS[val % DESCRIPTORS.length];
  const n = NOUNS[Math.floor(val / DESCRIPTORS.length) % NOUNS.length];
  if (attempt > 0) {
    const suffix = (val % 99) + 1;
    return `${d} ${n} ${suffix}`;
  }
  return `${d} ${n}`;
}

async function hashIP(ip: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(ip + "_gpp2026_salt_v1");
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function normalizeIP(raw: string): string {
  return raw.split(",")[0].trim().replace(/^::ffff:/, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const score = Number(body.score);
    const streakType = body.streak_type || null;

    if (!score || score < 1 || score > 100000) {
      return new Response(JSON.stringify({ error: "Invalid score" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ip = normalizeIP(
      req.headers.get("x-forwarded-for") ||
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-real-ip") ||
      "0.0.0.0"
    );
    const ipHash = await hashIP(ip);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Find or create player
    let { data: player } = await supabase
      .from("players")
      .select("*")
      .eq("ip_hash", ipHash)
      .maybeSingle();

    const now = new Date().toISOString();

    if (player) {
      // Update existing player
      const newBest = Math.max(player.best_score, score);
      const newTotal = Number(player.total_score) + score;
      const { data: updated, error } = await supabase
        .from("players")
        .update({
          best_score: newBest,
          total_score: newTotal,
          last_score: score,
          runs_count: player.runs_count + 1,
          last_seen_at: now,
          updated_at: now,
        })
        .eq("id", player.id)
        .select("*")
        .single();
      if (error) throw error;
      player = updated;
    } else {
      // Create new player
      const name = generateName(ipHash);
      const { data: created, error } = await supabase
        .from("players")
        .insert({
          ip_hash: ipHash,
          leaderboard_name: name,
          country_code: "XX",
          best_score: score,
          total_score: score,
          last_score: score,
          runs_count: 1,
          last_seen_at: now,
        })
        .select("*")
        .single();
      if (error) throw error;
      player = created;
    }

    // Log run
    await supabase.from("runs").insert({
      player_id: player!.id,
      score,
      streak_type: streakType,
    });

    // Get player's rank
    const { count: rankCount } = await supabase
      .from("players")
      .select("id", { count: "exact", head: true })
      .gt("best_score", player!.best_score);
    const rank = (rankCount ?? 0) + 1;

    // Top 10 entries
    const { data: topEntries } = await supabase
      .from("leaderboard_view")
      .select("*")
      .order("best_score", { ascending: false })
      .limit(10);

    // Nearby entries if player outside top 10
    let nearby: typeof topEntries = [];
    if (rank > 10) {
      const { data: above } = await supabase
        .from("leaderboard_view")
        .select("*")
        .gt("best_score", player!.best_score)
        .order("best_score", { ascending: true })
        .limit(2);
      const { data: below } = await supabase
        .from("leaderboard_view")
        .select("*")
        .lt("best_score", player!.best_score)
        .order("best_score", { ascending: false })
        .limit(2);
      nearby = [...(above?.reverse() || []), ...(below || [])];
    }

    // Async pruning — fire and forget
    supabase.rpc("prune_leaderboard").then(() => {}).catch(() => {});

    return new Response(JSON.stringify({
      player: {
        id: player!.id,
        leaderboard_name: player!.leaderboard_name,
        country_code: player!.country_code,
        best_score: player!.best_score,
        total_score: player!.total_score,
        runs_count: player!.runs_count,
      },
      rank,
      top: topEntries || [],
      nearby,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
