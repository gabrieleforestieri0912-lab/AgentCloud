import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";

export async function DELETE(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  // TODO: revoke + delete from TokenVault.
  return NextResponse.json({ ok: true, slug });
}
