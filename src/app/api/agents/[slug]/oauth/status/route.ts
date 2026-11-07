import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  // TODO: load from TokenVault and return connection status.
  return NextResponse.json({ connected: false, slug });
}
