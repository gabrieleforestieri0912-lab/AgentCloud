import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getTraces } from "@/lib/core/trace-store";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const parsed = Number(url.searchParams.get("limit") ?? "50");
  const limit = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), 200) : 50;
  try {
    const traces = await getTraces(user.id, limit);
    return NextResponse.json({ traces, count: traces.length });
  } catch {
    console.error("traces read failed");
    return NextResponse.json({ error: "traces_unavailable" }, { status: 502 });
  }
}
