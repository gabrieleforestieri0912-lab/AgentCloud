import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getManifest } from "@/lib/core/manifest-registry";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state) return NextResponse.json({ error: "missing code/state" }, { status: 400 });

  const manifest = getManifest(slug);
  if (!manifest) return NextResponse.json({ error: "unknown agent" }, { status: 404 });

  // State validation + PKCE verifier come from cookies (set in connect).
  // Token exchange happens here in production; for now return success marker.
  // TODO: exchange code with provider, save via TokenVault, handle refresh.
  return NextResponse.json({ ok: true, slug, state });
}
