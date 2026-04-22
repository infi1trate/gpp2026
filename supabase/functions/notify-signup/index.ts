import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return json({ error: "Invalid body" }, 400);
    }

    const email = String(body.email ?? "").trim().toLowerCase();
    const city_slug = String(body.city_slug ?? "").trim();
    const city_name =
      typeof body.city_name === "string" ? body.city_name.trim().slice(0, 200) : null;

    if (!email || email.length > 255 || !EMAIL_RE.test(email)) {
      return json({ error: "Invalid email" }, 400);
    }
    if (!city_slug || city_slug.length > 200) {
      return json({ error: "Invalid city" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error } = await supabase.from("notify_signups").insert({
      email,
      city_slug,
      city_name,
    });

    if (error) {
      console.error("notify-signup insert error", error);
      return json({ error: "Failed to save" }, 500);
    }

    return json({ ok: true }, 200);
  } catch (e) {
    console.error("notify-signup error", e);
    return json({ error: "Server error" }, 500);
  }
});

function json(data: unknown, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
