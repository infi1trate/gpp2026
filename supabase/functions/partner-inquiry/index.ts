import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "Invalid body" }, 400);

    const name = String(body.name ?? "").trim().slice(0, 100);
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 255);
    const company = body.company ? String(body.company).trim().slice(0, 100) : null;
    const type = body.type ? String(body.type).trim().slice(0, 50) : null;
    const message = body.message ? String(body.message).trim().slice(0, 1000) : null;

    if (!name) return json({ error: "Name required" }, 400);
    if (!email || !EMAIL_RE.test(email)) return json({ error: "Invalid email" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error } = await supabase.from("partner_inquiries").insert({
      name, email, company, type, message,
    });

    if (error) {
      console.error("partner-inquiry insert error", error);
      return json({ error: "Failed to save" }, 500);
    }
    return json({ ok: true }, 200);
  } catch (e) {
    console.error("partner-inquiry error", e);
    return json({ error: "Server error" }, 500);
  }
});

function json(data: unknown, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
