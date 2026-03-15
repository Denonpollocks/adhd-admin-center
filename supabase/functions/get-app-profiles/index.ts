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

    let tier: string | null = null;
    let search: string | null = null;
    if (req.method === "POST") {
      try {
        const body = await req.json() as { tier?: string; search?: string };
        tier = body?.tier ?? null;
        search = body?.search?.trim() ?? null;
      } catch {
        // ignore
      }
    } else {
      const url = new URL(req.url);
      tier = url.searchParams.get("tier");
      search = url.searchParams.get("search")?.trim() ?? null;
    }

    let query = app
      .from("profiles")
      .select("id, full_name, tier, onboarding_completed, created_at")
      .order("created_at", { ascending: false });

    if (tier && ["beginner", "premium", "pro"].includes(tier)) {
      query = query.eq("tier", tier);
    }
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,id.ilike.%${search}%`);
    }

    const { data, error: e } = await query;
    if (e)
      return new Response(JSON.stringify({ error: e.message }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    return new Response(JSON.stringify({ profiles: data ?? [] }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
