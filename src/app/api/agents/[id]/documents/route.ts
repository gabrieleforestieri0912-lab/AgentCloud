import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getManifest } from "@/lib/core/manifest-registry";
import { getRagStore } from "@/lib/core/rag-store";

const MAX_DOC_CHARS = 500_000;
const DOC_ID_RE = /^[A-Za-z0-9._:-]{1,128}$/;

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

function tenantOf(user: { id: string } | null) {
  return user && user.id !== "anonymous" ? user.id : null;
}

/** GET /api/agents/[slug]/documents — elenco documenti del tenant. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: slug } = await params;
  const user = await getSessionUser();
  const tenantId = tenantOf(user);
  if (!user || !tenantId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const manifest = getManifest(slug);
  if (!manifest) return NextResponse.json({ error: "unknown agent" }, { status: 404 });
  if (!manifest.routing.allowRag) return badRequest("rag disabled for this agent");

  try {
    const documents = await getRagStore().listDocuments(tenantId, slug);
    return NextResponse.json({ slug, documents, count: documents.length });
  } catch {
    console.error("documents list failed");
    return NextResponse.json({ error: "list_failed" }, { status: 502 });
  }
}

/** POST /api/agents/[slug]/documents — carica/aggiorna un documento. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: slug } = await params;
  const user = await getSessionUser();
  const tenantId = tenantOf(user);
  if (!user || !tenantId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const manifest = getManifest(slug);
  if (!manifest) return NextResponse.json({ error: "unknown agent" }, { status: 404 });
  if (!manifest.routing.allowRag) return badRequest("rag disabled for this agent");

  let body: {
    docId?: unknown;
    source?: unknown;
    page?: unknown;
    text?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return badRequest("invalid json");
  }

  const text = typeof body.text === "string" ? body.text : "";
  if (!text.trim()) return badRequest("text is required");
  if (text.length > MAX_DOC_CHARS) return badRequest("document too large");

  const docId =
    typeof body.docId === "string" && body.docId.trim()
      ? body.docId.trim()
      : crypto.randomUUID();
  if (!DOC_ID_RE.test(docId)) return badRequest("invalid docId");

  const source =
    typeof body.source === "string" && body.source.trim()
      ? body.source.trim().slice(0, 256)
      : "upload";
  const page =
    typeof body.page === "number" && Number.isInteger(body.page) && body.page > 0
      ? body.page
      : undefined;

  try {
    const result = await getRagStore().upsertDocument({
      tenantId,
      agentId: slug,
      docId,
      source,
      page,
      text,
    });
    return NextResponse.json({ ok: true, slug, ...result });
  } catch {
    // Il contenuto del documento non va mai nei log.
    console.error("documents ingest failed");
    return NextResponse.json({ error: "ingest_failed" }, { status: 502 });
  }
}

/** DELETE /api/agents/[slug]/documents?docId=... — elimina un documento. */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: slug } = await params;
  const user = await getSessionUser();
  const tenantId = tenantOf(user);
  if (!user || !tenantId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const manifest = getManifest(slug);
  if (!manifest) return NextResponse.json({ error: "unknown agent" }, { status: 404 });

  const docId = new URL(req.url).searchParams.get("docId")?.trim();
  if (!docId || !DOC_ID_RE.test(docId)) return badRequest("invalid docId");

  try {
    const deleted = await getRagStore().deleteDocument(tenantId, slug, docId);
    if (!deleted) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json({ ok: true, slug, docId });
  } catch {
    console.error("documents delete failed");
    return NextResponse.json({ error: "delete_failed" }, { status: 502 });
  }
}
