import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { setConnectorEnabled } from "@/lib/connectors/connections";
import { checkCsrf } from "@/lib/connectors/csrf";

export const runtime = "nodejs";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> },
) {
  if (!checkCsrf(req)) {
    return NextResponse.json({ error: "csrf" }, { status: 403 });
  }
  const { provider } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const enabled = Boolean(body.enabled);
  await setConnectorEnabled(user.id, provider, enabled);
  return NextResponse.json({ ok: true, enabled });
}
