import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE, PREVIEW_VALUE } from "@/lib/command-center/flag";

/** Attiva o spegne l'anteprima del Command Center per questo browser. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ flag: string }> }) {
  const { flag } = await params;
  if (flag === PREVIEW_VALUE) {
    const res = NextResponse.redirect(new URL("/command-center", request.url));
    res.cookies.set(PREVIEW_COOKIE, PREVIEW_VALUE, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
    return res;
  }
  if (flag === "off") {
    const res = NextResponse.redirect(new URL("/", request.url));
    res.cookies.delete(PREVIEW_COOKIE);
    return res;
  }
  return new NextResponse(null, { status: 404 });
}
