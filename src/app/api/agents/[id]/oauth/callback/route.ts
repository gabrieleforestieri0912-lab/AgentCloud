import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/supabase/server";
import { getManifest } from "@/lib/core/manifest-registry";
import { decodeOAuthState, getOAuthFlow, oauthRedirectUri } from "@/lib/core/oauth";
import { storeConnection } from "@/lib/core/oauth-service";
import { getTokenVault } from "@/lib/core/token-vault";

/**
 * Callback OAuth: verifica lo state (nonce in cookie httpOnly), scambia il
 * codice con i token e li salva cifrati nel vault.
 *
 * Nessun token, codice o verifier viene mai restituito o loggato: la risposta
 * contiene solo provider, scopes e scadenza.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: slug } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const cookieStore = await cookies();
  const clearCookies = (res: NextResponse) => {
    res.cookies.delete(`oauth_verifier_${slug}`);
    res.cookies.delete(`oauth_state_${slug}`);
    return res;
  };
  const fail = (status: number, error: string) =>
    clearCookies(NextResponse.json({ error }, { status }));

  const oauthError = url.searchParams.get("error");
  if (oauthError) {
    return fail(400, oauthError === "access_denied" ? "access_denied" : "oauth_error");
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state) return fail(400, "missing_code_or_state");

  const payload = decodeOAuthState(state);
  const nonce = cookieStore.get(`oauth_state_${slug}`)?.value;
  if (
    !payload ||
    !nonce ||
    payload.n !== nonce ||
    payload.t !== user.id ||
    payload.a !== slug
  ) {
    return fail(400, "state_mismatch");
  }

  const manifest = getManifest(slug);
  if (!manifest) return fail(404, "unknown_agent");
  const oauthCfg = manifest.oauth.find((o) => o.provider === payload.p);
  if (!oauthCfg) return fail(400, "provider_not_declared");

  const verifier = cookieStore.get(`oauth_verifier_${slug}`)?.value;
  if (!verifier) return fail(400, "missing_verifier");

  const flow = getOAuthFlow(payload.p);
  if (!flow) return fail(501, "provider_not_configured");

  let tokens;
  try {
    tokens = await flow.exchangeCode({
      code,
      redirectUri: oauthRedirectUri(slug),
      codeVerifier: verifier,
    });
  } catch {
    // L'errore del provider può contenere il codice: si logga solo la fase.
    console.error("oauth callback: token exchange failed");
    return fail(502, "token_exchange_failed");
  }

  const vault = getTokenVault();
  const existing = await vault.load(user.id, slug, payload.p).catch(() => null);
  if (!tokens.refreshToken && existing?.tokens.refreshToken) {
    tokens.refreshToken = existing.tokens.refreshToken;
  }
  if (tokens.scopes.length === 0) tokens.scopes = oauthCfg.scopes;

  let conn;
  try {
    conn = await storeConnection(
      { tenantId: user.id, agentId: slug, provider: payload.p, tokens },
      { vault },
    );
  } catch {
    console.error("oauth callback: token vault store failed");
    return fail(500, "store_failed");
  }

  return clearCookies(
    NextResponse.json({
      ok: true,
      provider: payload.p,
      scopes: conn.tokens.scopes,
      expiresAt: new Date(conn.tokens.expiresAt).toISOString(),
    }),
  );
}
