import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getManifest } from "@/lib/core/manifest-registry";
import { disconnectConnection } from "@/lib/core/oauth-service";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: slug } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const manifest = getManifest(slug);
  const url = new URL(req.url);
  const requested = url.searchParams.get("provider");

  // Default: revoca tutte le connessioni dichiarate dal manifest. Se il
  // manifest non esiste si prova comunque il provider esplicito.
  const providers = requested
    ? [requested]
    : manifest?.oauth.map((o) => o.provider) ?? [];
  if (providers.length === 0) {
    return NextResponse.json({ error: "provider not declared" }, { status: 400 });
  }

  const revoked: string[] = [];
  for (const provider of providers) {
    try {
      if (await disconnectConnection(user.id, slug, provider)) {
        revoked.push(provider);
      }
    } catch {
      // La riga locale può essere già sparita: la disconnessione resta idempotente.
      console.error("oauth disconnect failed");
    }
  }

  return NextResponse.json({ ok: true, slug, revoked });
}
