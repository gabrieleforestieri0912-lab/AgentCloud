import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProvider } from "@/lib/connectors/providers";
import crypto from "crypto";

export const runtime = "nodejs";

function base64Url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider: providerId } = await params;
  const provider = getProvider(providerId);
  if (!provider) return NextResponse.json({ error: "unknown provider" }, { status: 404 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));

  const clientId = process.env[provider.clientIdEnv];
  if (!clientId) {
    return NextResponse.json({ error: "provider not configured" }, { status: 500 });
  }

  const codeVerifier = base64Url(crypto.randomBytes(32));
  const codeChallenge = base64Url(
    crypto.createHash("sha256").update(codeVerifier).digest(),
  );
  const state = base64Url(crypto.randomBytes(24));

  const redirectUri = `${process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin}/api/connectors/${providerId}/callback`;

  const authParams = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: provider.defaultScopes.join(" "),
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });
  if (provider.accessTypeOffline) {
    authParams.set("access_type", "offline");
    authParams.set("prompt", "consent");
  }

  const authUrl = `${provider.authUrl}?${authParams.toString()}`;

  const res = NextResponse.redirect(authUrl);
  // state + verifier in cookie httpOnly, single-use, short-lived
  const cookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 10,
  };
  res.cookies.set(`oauth_state_${providerId}`, state, cookieOpts);
  res.cookies.set(`oauth_verifier_${providerId}`, codeVerifier, cookieOpts);
  res.cookies.set(`oauth_user_${providerId}`, user.id, cookieOpts);
  return res;
}
