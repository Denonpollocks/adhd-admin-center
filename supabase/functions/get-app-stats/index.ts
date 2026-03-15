import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json401(body: { error: string; code?: string }) {
  return new Response(JSON.stringify(body), {
    status: 401,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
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
    const appUrl = Deno.env.get("APP_SUPABASE_URL");
    const appKey = Deno.env.get("APP_SUPABASE_SERVICE_ROLE_KEY");
    if (!appUrl || !appKey)
      return new Response(JSON.stringify({ error: "App Supabase not configured" }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    const app = createClient(appUrl, appKey);
    const { count: total, error: e1 } = await app
      .from("profiles")
      .select("*", { count: "exact", head: true });
    if (e1)
      return new Response(JSON.stringify({ error: e1.message }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    const { data: rows, error: e2 } = await app.from("profiles").select("tier");
    if (e2)
      return new Response(JSON.stringify({ error: e2.message }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    const counts = { beginner: 0, premium: 0, pro: 0 };
    for (const r of rows ?? []) {
      if (r.tier in counts) (counts as Record<string, number>)[r.tier]++;
    }
    return new Response(
      JSON.stringify({ total: total ?? 0, tierCounts: counts }),
      { headers: { ...cors, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
