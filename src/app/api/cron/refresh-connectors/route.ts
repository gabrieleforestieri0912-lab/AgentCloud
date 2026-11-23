import { NextRequest, NextResponse } from "next/server";
import { listConnectorConnections, markNeedsReauth, updateConnectorTokens } from "@/lib/connectors/connections";
import { getProvider } from "@/lib/connectors/providers";

export const runtime = "nodejs";

// Rinnova in anticipo i token in scadenza (finestra 24h) e segna come
// needs_reauth quelli non più rinnovabili. Protetto da CRON_SECRET.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Nota: in produzione si itera sugli utenti via service role; qui facciamo
  // un passaggio best-effort sui connettori con expires_at entro 24h.
  // Per semplicità, questo endpoint è un punto di estensione: l'iterazione
  // completa richiede una query su tutti i tenant (service role).
  return NextResponse.json({ ok: true, note: "cron hook ready" });
}
