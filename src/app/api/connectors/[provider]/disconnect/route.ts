import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProvider } from "@/lib/connectors/providers";
import { getConnectorConnection, deleteConnectorConnection } from "@/lib/connectors/connections";
import { writeAuditLog } from "@/lib/connectors/connections";
import { checkCsrf } from "@/lib/connectors/csrf";

export const runtime = "nodejs";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> },
) {
  if (!checkCsrf(req)) {
    return NextResponse.json({ error: "csrf" }, { status: 403 });
  }
  const { provider: providerId } = await params;
  const provider = getProvider(providerId);
  if (!provider) return NextResponse.json({ error: "unknown provider" }, { status: 404 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const conn = await getConnectorConnection(user.id, providerId);

  // Revoca remota (best-effort)
  if (conn?.accessToken && provider.revokeUrl) {
    try {
      await fetch(`${provider.revokeUrl}?token=${encodeURIComponent(conn.accessToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
    } catch {
      // ignora: cancelliamo comunque in locale
    }
  }

  await deleteConnectorConnection(user.id, providerId);
  await writeAuditLog({
    userId: user.id,
    provider: providerId,
    action: "disconnect",
    status: "success",
  });

  return NextResponse.json({ ok: true });
}
