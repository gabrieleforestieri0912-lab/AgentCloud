import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getManifest } from "@/lib/core/manifest-registry";
import { connectionStatus, getFreshConnection, loadConnection } from "@/lib/core/oauth-service";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: slug } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const manifest = getManifest(slug);
  if (!manifest || manifest.oauth.length === 0) {
    return NextResponse.json({ error: "no oauth" }, { status: 404 });
  }

  const url = new URL(req.url);
  const requested = url.searchParams.get("provider");
  const providers = requested
    ? manifest.oauth.filter((o) => o.provider === requested)
    : manifest.oauth;
  if (providers.length === 0) {
    return NextResponse.json({ error: "provider not declared" }, { status: 400 });
  }

  // Refresh automatico: lo stato "connected" non deve diventare falso solo
  // perché l'access token è scaduto (il refresh token è ancora valido).
  const connections = await Promise.all(
    providers.map(async (o) => {
      const conn =
        (await getFreshConnection(user.id, slug, o.provider).catch(() => null)) ??
        (await loadConnection(user.id, slug, o.provider).catch(() => null));
      return connectionStatus(o.provider, conn);
    }),
  );

  return NextResponse.json({
    slug,
    connected: connections.some((c) => c.connected),
    connections,
  });
}
