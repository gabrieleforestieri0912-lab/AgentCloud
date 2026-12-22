import { NextResponse } from "next/server";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { isAppId } from "@/lib/artifact-apps";

/**
 * App installabile, letta dal client desktop all'installazione e a ogni
 * apertura (controllo versione). `currentUserId` c'è anche nel 404: il client
 * lo confronta con l'autore e con chi ha installato l'app.
 */

type Context = { params: Promise<{ artifactId: string }> };
const noStore = { "Cache-Control": "no-store" };

export async function GET(_req: Request, { params }: Context) {
  const { artifactId } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  const missing = () =>
    NextResponse.json({ error: "not_found", currentUserId: user.id }, { status: 404, headers: noStore });
  if (!isAppId(artifactId)) return missing();

  const db = await createClient();
  const { data, error } = await db
    .from("artifact_apps")
    .select("id, user_id, title, content, version, permissions_tier")
    .eq("id", artifactId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) return NextResponse.json({ error: "store_failed" }, { status: 500, headers: noStore });
  if (!data) return missing();
  return NextResponse.json(
    {
      id: data.id,
      title: data.title,
      content: data.content,
      version: data.version,
      requestedPermissions: data.permissions_tier,
      authorId: data.user_id,
      currentUserId: user.id,
    },
    { headers: noStore },
  );
}

/** Disinstallazione dal client: libera il posto dell'app nell'account. */
export async function DELETE(_req: Request, { params }: Context) {
  const { artifactId } = await params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  if (!isAppId(artifactId)) return NextResponse.json({ error: "invalid_id" }, { status: 400, headers: noStore });
  const db = await createClient();
  const { error } = await db.from("artifact_apps").delete().eq("id", artifactId).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "store_failed" }, { status: 500, headers: noStore });
  return NextResponse.json({ ok: true }, { headers: noStore });
}
