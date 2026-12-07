import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSessionUser } from "@/lib/supabase/server";

/**
 * Registro crediti dell'utente autenticato.
 *
 * Il tenant è SEMPRE l'utente della sessione: nessun id utente viene
 * accettato dal client (prima `?user=` permetteva di leggere il registro di
 * chiunque, perché il client service-role salta le RLS).
 *
 * Solo lettura: i movimenti di credito li scrive il server (billing, consumo
 * agenti), mai il browser. Un POST pubblico permetteva di assegnarsi crediti.
 */
export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("project") || "default";
  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 500 });
  const { data, error } = await db
    .from("credit_ledger")
    .select("*")
    .eq("tenant_id", user.id)
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });
  return NextResponse.json(data ?? []);
}
