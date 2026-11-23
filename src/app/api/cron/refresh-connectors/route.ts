import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateConnectorTokens, markNeedsReauth } from "@/lib/connectors/connections";
import { getProvider } from "@/lib/connectors/providers";

export const runtime = "nodejs";

const WINDOW_MS = 24 * 60 * 60 * 1000;

async function refreshOne(userId: string, providerId: string, refreshToken: string, expiresAt: string | null) {
  const provider = getProvider(providerId);
  if (!provider) return;
  const clientId = process.env[provider.clientIdEnv];
  const clientSecret = process.env[provider.clientSecretEnv];
  if (!clientId) return;
  try {
    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    });
    if (clientSecret) body.set("client_secret", clientSecret);
    const res = await fetch(provider.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    if (!res.ok) {
      if (res.status === 400 || res.status === 401) {
        await markNeedsReauth(userId, providerId, `refresh failed: ${res.status}`);
      }
      return;
    }
    const json = (await res.json()) as { access_token?: string; expires_in?: number; refresh_token?: string };
    if (!json.access_token) {
      await markNeedsReauth(userId, providerId, "no access_token in refresh response");
      return;
    }
    const newExpires = json.expires_in
      ? new Date(Date.now() + json.expires_in * 1000).toISOString()
      : (expiresAt ?? new Date(Date.now() + 3600 * 1000).toISOString());
    await updateConnectorTokens({
      userId,
      provider: providerId,
      accessToken: json.access_token,
      expiresAt: newExpires,
      refreshToken: json.refresh_token ?? refreshToken,
    });
  } catch (e) {
    await markNeedsReauth(userId, providerId, e instanceof Error ? e.message : String(e));
  }
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "no admin client" }, { status: 500 });

  const cutoff = new Date(Date.now() + WINDOW_MS).toISOString();
  const { data, error } = await admin
    .from("connector_connections")
    .select("user_id, provider, refresh_token, expires_at, status")
    .eq("status", "active")
    .lt("expires_at", cutoff);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let refreshed = 0;
  for (const row of data ?? []) {
    const rt = row.refresh_token ? (row.refresh_token as { data: string; iv: string; tag: string }) : null;
    // decrypt via connections helper isn't exposed; re-import crypto
    const { decryptToken } = await import("@/lib/connectors/crypto");
    const refreshToken = rt ? decryptToken(rt) : null;
    if (!refreshToken) continue;
    await refreshOne(row.user_id, row.provider, refreshToken, row.expires_at ?? null);
    refreshed++;
  }

  return NextResponse.json({ ok: true, processed: data?.length ?? 0, refreshed });
}
