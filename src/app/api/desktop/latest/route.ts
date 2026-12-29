import { NextResponse } from "next/server";
import { getDesktopRelease } from "@/lib/desktop-release";

/** Ultima versione del programma desktop, per il pulsante "Aggiorna" in chat. */
export async function GET() {
  const release = await getDesktopRelease();
  return NextResponse.json({ version: release?.version ?? null, pageUrl: release?.pageUrl ?? null });
}
