import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { CHANGELOG_ENTRIES } from "@/content/changelog/entries";

const LATEST_CHANGELOG_ID = CHANGELOG_ENTRIES[0]?.id ?? null;
const VALID_CHANGELOG_IDS = new Set(CHANGELOG_ENTRIES.map((entry) => entry.id));

function isValidEntryId(value: unknown): value is string {
  return typeof value === "string" && VALID_CHANGELOG_IDS.has(value);
}

/**
 * GET /api/user/changelog-status
 *
 * Returns `{ lastSeenChangelogId, lastPopupSeenId }` for the authenticated user.
 * On first access (both columns null), initializes them to the latest changelog
 * entry so new users do not receive notifications for past releases.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("last_seen_changelog_id, last_popup_seen_id")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("[changelog-status] GET failed:", error.message);
    return NextResponse.json({ error: "fetch_failed" }, { status: 500 });
  }

  let lastSeenChangelogId = profile?.last_seen_changelog_id ?? null;
  let lastPopupSeenId = profile?.last_popup_seen_id ?? null;

  // First access: initialize both seen IDs to the latest release.
  if (lastSeenChangelogId === null && lastPopupSeenId === null && LATEST_CHANGELOG_ID) {
    lastSeenChangelogId = LATEST_CHANGELOG_ID;
    lastPopupSeenId = LATEST_CHANGELOG_ID;

    if (profile) {
      await supabase
        .from("profiles")
        .update({
          last_seen_changelog_id: LATEST_CHANGELOG_ID,
          last_popup_seen_id: LATEST_CHANGELOG_ID,
        })
        .eq("id", user.id);
    } else {
      await supabase.from("profiles").insert({
        id: user.id,
        email: user.email ?? null,
        last_seen_changelog_id: LATEST_CHANGELOG_ID,
        last_popup_seen_id: LATEST_CHANGELOG_ID,
      });
    }
  }

  return NextResponse.json({
    lastSeenChangelogId,
    lastPopupSeenId,
  });
}

/**
 * POST /api/user/changelog-status
 *
 * Body: `{ lastSeenChangelogId?: string, lastPopupSeenId?: string }`
 * Updates the authenticated user's seen changelog/popup IDs in `profiles`.
 */
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { lastSeenChangelogId?: unknown; lastPopupSeenId?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const updates: {
    last_seen_changelog_id?: string;
    last_popup_seen_id?: string;
  } = {};

  if (body.lastSeenChangelogId !== undefined) {
    if (!isValidEntryId(body.lastSeenChangelogId)) {
      return NextResponse.json({ error: "invalid_changelog_id" }, { status: 400 });
    }
    updates.last_seen_changelog_id = body.lastSeenChangelogId;
  }

  if (body.lastPopupSeenId !== undefined) {
    if (!isValidEntryId(body.lastPopupSeenId)) {
      return NextResponse.json({ error: "invalid_popup_id" }, { status: 400 });
    }
    updates.last_popup_seen_id = body.lastPopupSeenId;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "no_updates" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id)
    .select("id, last_seen_changelog_id, last_popup_seen_id")
    .maybeSingle();

  if (error) {
    console.error("[changelog-status] POST failed:", error.message);
    return NextResponse.json({ error: "update_failed" }, { status: 500 });
  }

  if (!data) {
    const { data: inserted, error: insertError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        email: user.email ?? null,
        ...updates,
      })
      .select("last_seen_changelog_id, last_popup_seen_id")
      .maybeSingle();

    if (insertError) {
      console.error("[changelog-status] insert failed:", insertError.message);
      return NextResponse.json({ error: "insert_failed" }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      lastSeenChangelogId: inserted?.last_seen_changelog_id ?? null,
      lastPopupSeenId: inserted?.last_popup_seen_id ?? null,
    });
  }

  return NextResponse.json({
    ok: true,
    lastSeenChangelogId: data.last_seen_changelog_id ?? null,
    lastPopupSeenId: data.last_popup_seen_id ?? null,
  });
}
