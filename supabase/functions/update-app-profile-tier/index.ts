import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VALID_TIERS = ["beginner", "premium", "pro"];

function json401(body: { error: string; code?: string }) {
  return new Response(JSON.stringify(body), {
    status: 401,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST")
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...cors, "Content-Type": "application/json" },
    });

  try {
    const authHeader = req.headers.get("Authorization") ?? req.headers.get("authorization");
    const token = authHeader?.replace(/^Bearer\s+/i, "")?.trim() || null;
    if (!token || token === "undefined")
      return json401({ error: "Unauthorized", code: "missing_token" });
    const platform = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!
    );
    const { data: claims, error } = await platform.auth.getClaims(token);
    if (error || !claims?.claims?.sub)
      return json401({ error: "Unauthorized", code: "invalid_token" });

    const body = (await req.json()) as { id?: string; tier?: string };
    const id = body?.id;
    const tier = body?.tier;
    if (!id || typeof id !== "string" || !tier || !VALID_TIERS.includes(tier))
      return new Response(JSON.stringify({ error: "Missing or invalid id or tier" }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json" },
      });

    const appUrl = Deno.env.get("APP_SUPABASE_URL");
    const appKey = Deno.env.get("APP_SUPABASE_SERVICE_ROLE_KEY");
    if (!appUrl || !appKey)
      return new Response(JSON.stringify({ error: "App Supabase not configured" }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    const app = createClient(appUrl, appKey);

    const { error: updateError } = await app.from("profiles").update({ tier }).eq("id", id);
    if (updateError)
      return new Response(JSON.stringify({ error: updateError.message }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
