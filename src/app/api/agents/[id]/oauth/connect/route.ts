import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getManifest } from "@/lib/core/manifest-registry";
import {
  encodeOAuthState,
  generateCodeChallenge,
  generateCodeVerifier,
  getOAuthFlow,
  oauthRedirectUri,
} from "@/lib/core/oauth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: slug } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const manifest = getManifest(slug);
  if (!manifest || manifest.oauth.length === 0) {
    return NextResponse.json({ error: "no oauth" }, { status: 404 });
  }

  const url = new URL(req.url);
  const provider = url.searchParams.get("provider") ?? manifest.oauth[0].provider;
  const oauthCfg = manifest.oauth.find((o) => o.provider === provider);
  if (!oauthCfg) {
    return NextResponse.json({ error: "provider not declared" }, { status: 400 });
  }

  const flow = getOAuthFlow(provider);
  if (!flow) {
    // Configurazione assente/corretta: si dice, non si finge un connect riuscito.
    return NextResponse.json(
      { error: "provider not configured", provider },
      { status: 501 },
    );
  }

  const nonce = crypto.randomUUID();
  const state = encodeOAuthState({
    n: nonce,
    t: user.id,
    a: slug,
    p: provider,
  });
  const verifier = generateCodeVerifier();
  const challenge = await generateCodeChallenge(verifier);
  const redirectUri = oauthRedirectUri(slug);

  const authUrl = flow.buildAuthUrl({
    tenantId: user.id,
    agentId: slug,
    provider,
    scopes: oauthCfg.scopes,
    redirectUri,
    state,
    codeChallenge: challenge,
    accessType: "offline",
    prompt: "consent",
  });

  const res = NextResponse.json({ authUrl, provider, scopes: oauthCfg.scopes });
  const cookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 600,
  };
  res.cookies.set(`oauth_verifier_${slug}`, verifier, cookieOpts);
  res.cookies.set(`oauth_state_${slug}`, nonce, cookieOpts);
  return res;
}
