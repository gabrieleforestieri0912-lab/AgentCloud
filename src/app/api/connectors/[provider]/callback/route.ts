import { NextRequest, NextResponse } from "next/server";
import { getProvider } from "@/lib/connectors/providers";
import { upsertConnectorConnection } from "@/lib/connectors/connections";
import { writeAuditLog } from "@/lib/connectors/connections";
import { getSessionUser } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider: providerId } = await params;
  const provider = getProvider(providerId);
  if (!provider) return NextResponse.json({ error: "unknown provider" }, { status: 404 });

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const savedState = req.cookies.get(`oauth_state_${providerId}`)?.value;
  const verifier = req.cookies.get(`oauth_verifier_${providerId}`)?.value;
  const userId = req.cookies.get(`oauth_user_${providerId}`)?.value;

  // Pulisci i cookie (single-use)
  const clearCookies = (res: NextResponse) => {
    res.cookies.delete(`oauth_state_${providerId}`);
    res.cookies.delete(`oauth_verifier_${providerId}`);
    res.cookies.delete(`oauth_user_${providerId}`);
    return res;
  };

  if (error) {
    const res = NextResponse.redirect(new URL(`/settings?connector=${providerId}&error=${encodeURIComponent(error)}`, req.url));
    return clearCookies(res);
  }
  // Il cookie da solo non prova chi è l'utente: deve coincidere con la sessione.
  const sessionUser = await getSessionUser();
  if (!code || !state || !savedState || state !== savedState || !verifier || !userId || sessionUser?.id !== userId) {
    const res = NextResponse.redirect(new URL(`/settings?connector=${providerId}&error=invalid_state`, req.url));
    return clearCookies(res);
  }

  const clientId = process.env[provider.clientIdEnv];
  const clientSecret = process.env[provider.clientSecretEnv];
  if (!clientId) {
    const res = NextResponse.redirect(new URL(`/settings?connector=${providerId}&error=not_configured`, req.url));
    return clearCookies(res);
  }

  const redirectUri = `${process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin}/api/connectors/${providerId}/callback`;

  try {
    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    });
    if (clientSecret) body.set("client_secret", clientSecret);

    const tokenRes = await fetch(provider.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: body.toString(),
    });
    if (!tokenRes.ok) {
      const res = NextResponse.redirect(new URL(`/settings?connector=${providerId}&error=token_exchange_failed`, req.url));
      return clearCookies(res);
    }
    const json = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
    };
    if (!json.access_token) {
      const res = NextResponse.redirect(new URL(`/settings?connector=${providerId}&error=no_access_token`, req.url));
      return clearCookies(res);
    }

    const expiresAt = json.expires_in
      ? new Date(Date.now() + json.expires_in * 1000).toISOString()
      : null;
    const scopes = json.scope ? json.scope.split(/\s+/) : provider.defaultScopes;

    await upsertConnectorConnection({
      userId,
      provider: providerId,
      accessToken: json.access_token,
      refreshToken: json.refresh_token ?? null,
      expiresAt,
      scopes,
    });

    await writeAuditLog({
      userId,
      provider: providerId,
      action: "connect",
      status: "success",
    });

    const res = NextResponse.redirect(new URL(`/settings?connector=${providerId}&connected=1`, req.url));
    return clearCookies(res);
  } catch {
    const res = NextResponse.redirect(new URL(`/settings?connector=${providerId}&error=callback_failed`, req.url));
    return clearCookies(res);
  }
}
