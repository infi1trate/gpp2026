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

    // Look up existing player
    const { data: existing } = await supabase
      .from("players")
      .select("id, leaderboard_name, country_code, best_score, total_score, runs_count")
      .eq("ip_hash", ipHash)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({
        id: existing.id,
        leaderboard_name: existing.leaderboard_name,
        country_code: existing.country_code,
        best_score: existing.best_score,
        total_score: existing.total_score,
        runs_count: existing.runs_count,
        is_new: false,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create new player with collision-safe name
    let name = "";
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = generateName(ipHash, attempt);
      const { count } = await supabase
        .from("players")
        .select("id", { count: "exact", head: true })
        .eq("leaderboard_name", candidate);
      if (!count) {
        name = candidate;
        break;
      }
    }
    if (!name) name = generateName(ipHash) + " " + ipHash.slice(-3).toUpperCase();

    const { data: newPlayer, error } = await supabase
      .from("players")
      .insert({ ip_hash: ipHash, leaderboard_name: name, country_code: "XX" })
      .select("id, leaderboard_name, country_code, best_score, total_score, runs_count")
      .single();

    if (error) throw error;

    return new Response(JSON.stringify({
      id: newPlayer.id,
      leaderboard_name: newPlayer.leaderboard_name,
      country_code: newPlayer.country_code,
      best_score: newPlayer.best_score,
      total_score: newPlayer.total_score,
      runs_count: newPlayer.runs_count,
      is_new: true,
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
