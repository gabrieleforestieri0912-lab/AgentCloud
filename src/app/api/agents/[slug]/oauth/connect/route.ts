import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { getManifest } from "@/lib/core/manifest-registry";
import { generateCodeVerifier, generateCodeChallenge } from "@/lib/core/oauth";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const manifest = getManifest(slug);
  if (!manifest || manifest.oauth.length === 0) return NextResponse.json({ error: "no oauth" }, { status: 404 });

  const url = new URL(req.url);
  const provider = url.searchParams.get("provider") ?? manifest.oauth[0].provider;
  const oauthCfg = manifest.oauth.find((o) => o.provider === provider);
  if (!oauthCfg) return NextResponse.json({ error: "provider not declared" }, { status: 400 });

  const redirectUri = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/api/agents/${slug}/oauth/callback`;
  const state = `${user.id}|${slug}|${provider}|${crypto.randomUUID()}`;
  const verifier = generateCodeVerifier();
  const challenge = await generateCodeChallenge(verifier);

  // Store verifier in a short-lived cookie (state anti-CSRF + PKCE).
  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID ?? "");
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", oauthCfg.scopes.join(" "));
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "consent");

  const res = NextResponse.json({ authUrl: authUrl.toString() });
  res.cookies.set(`oauth_verifier_${slug}`, verifier, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600 });
  res.cookies.set(`oauth_state_${slug}`, state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600 });
  return res;
}
