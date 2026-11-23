import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listConnectorConnections } from "@/lib/connectors/connections";

export const runtime = "nodejs";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const conns = await listConnectorConnections(user.id);
  return NextResponse.json({
    connections: conns.map((c) => ({
      provider: c.provider,
      status: c.status,
      scopes: c.scopes,
      connected: true,
      connectedAt: c.createdAt,
      enabledForChat: c.enabledForChat,
    })),
  });
}
