import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getTraces } from "@/lib/core/trace-store";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const limit = Number(url.searchParams.get("limit") ?? "50");
  const traces = getTraces(user.id, Math.min(limit, 200));
  return NextResponse.json({ traces, count: traces.length });
}
