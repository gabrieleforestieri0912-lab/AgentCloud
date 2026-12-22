import { NextResponse } from "next/server";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { MAX_FILE_BYTES, byteLength } from "@/lib/chat-files";
import { MAX_APPS, MAX_APP_TITLE, requestedTier } from "@/lib/artifact-apps";

/**
 * Artefatti della chat installabili come app desktop (vedi src/lib/artifact-apps.ts).
 *
 * POST  { sourceKey, title, content } → crea o aggiorna l'app → { id }
 * PATCH { sourceKey, title, content } → aggiorna solo se esiste già → { id | null }
 *
 * Il livello di permessi lo ricava il server dal contenuto, mai dal body; la
 * versione la incrementa il database quando qualcosa cambia davvero.
 */

const noStore = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: noStore });

async function readApp(req: Request) {
  const user = await getSessionUser();
  if (!user) return fail("unauthorized", 401);
  const body = (await req.json().catch(() => null)) as { sourceKey?: unknown; title?: unknown; content?: unknown } | null;
  if (!body) return fail("invalid_json", 400);
  const { sourceKey, content } = body;
  const title = typeof body.title === "string" ? body.title.trim().slice(0, MAX_APP_TITLE) : "";
  if (typeof sourceKey !== "string" || !sourceKey || sourceKey.length > 200) return fail("invalid_source", 400);
  if (!title) return fail("invalid_title", 400);
  if (typeof content !== "string" || !content.trim()) return fail("invalid_content", 400);
  if (byteLength(content) > MAX_FILE_BYTES) return fail("too_large", 413);
  return { userId: user.id, sourceKey, values: { title, content, permissions_tier: requestedTier(content) } };
}

export async function POST(req: Request) {
  const app = await readApp(req);
  if (app instanceof NextResponse) return app;

  const db = await createClient();
  const { count, error: countError } = await db
    .from("artifact_apps")
    .select("id", { count: "exact", head: true })
    .eq("user_id", app.userId)
    .neq("source_key", app.sourceKey);
  if (countError) return fail("store_failed", 500);
  if ((count ?? 0) >= MAX_APPS) return fail("limit", 403);

  const { data, error } = await db
    .from("artifact_apps")
    .upsert({ user_id: app.userId, source_key: app.sourceKey, ...app.values }, { onConflict: "user_id,source_key" })
    .select("id")
    .single();
  if (error) return fail("store_failed", 500);
  return NextResponse.json({ id: data.id }, { headers: noStore });
}

export async function PATCH(req: Request) {
  const app = await readApp(req);
  if (app instanceof NextResponse) return app;

  const db = await createClient();
  const { data, error } = await db
    .from("artifact_apps")
    .update(app.values)
    .eq("user_id", app.userId)
    .eq("source_key", app.sourceKey)
    .select("id")
    .maybeSingle();
  if (error) return fail("store_failed", 500);
  return NextResponse.json({ id: data?.id ?? null }, { headers: noStore });
}
