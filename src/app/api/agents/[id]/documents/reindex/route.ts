import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getManifest } from "@/lib/core/manifest-registry";
import { getRagStore } from "@/lib/core/rag-store";

/** POST /api/agents/[slug]/documents/reindex — re-embedding dei documenti. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: slug } = await params;
  const user = await getSessionUser();
  const tenantId = user && user.id !== "anonymous" ? user.id : null;
  if (!user || !tenantId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const manifest = getManifest(slug);
  if (!manifest) return NextResponse.json({ error: "unknown agent" }, { status: 404 });
  if (!manifest.routing.allowRag) {
    return NextResponse.json({ error: "rag disabled for this agent" }, { status: 400 });
  }

  let docId: string | undefined;
  try {
    const body = (await req.json()) as { docId?: unknown };
    if (typeof body.docId === "string" && body.docId.trim()) docId = body.docId.trim();
  } catch {
    // body opzionale: senza docId si reindicizza l'intero agente
  }

  try {
    const result = await getRagStore().reindex(tenantId, slug, docId);
    return NextResponse.json({ ok: true, slug, ...result });
  } catch {
    console.error("documents reindex failed");
    return NextResponse.json({ error: "reindex_failed" }, { status: 502 });
  }
}
