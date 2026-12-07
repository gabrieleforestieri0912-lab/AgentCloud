/**
 * Business Brain lato server: il contesto aziendale dell'account (progetto
 * "default") letto da `business_brains` per le esecuzioni in background,
 * che non hanno il localStorage del browser.
 *
 * Best-effort: senza DB o senza riga l'esecuzione parte senza contesto.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { brainContextBlock } from "@/lib/business-brain";

export const DEFAULT_BRAIN_PROJECT = "default";

export async function businessBrainBlockForTenant(tenantId: string): Promise<string> {
  const db = createAdminClient();
  if (!db) return "";
  try {
    const { data } = await db
      .from("business_brains")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("project_id", DEFAULT_BRAIN_PROJECT)
      .maybeSingle();
    if (!data) return "";
    const row = data as {
      id: string;
      project_id: string;
      brand_name: string | null;
      tone_of_voice: string | null;
      offer: string | null;
      target_audience: string | null;
      decisions: string[] | null;
      assets: string[] | null;
      updated_at: string;
    };
    return brainContextBlock({
      id: row.id,
      projectId: row.project_id,
      brandName: row.brand_name ?? "",
      toneOfVoice: row.tone_of_voice ?? "",
      offer: row.offer ?? "",
      targetAudience: row.target_audience ?? "",
      decisions: row.decisions ?? [],
      assets: row.assets ?? [],
      updatedAt: row.updated_at,
    });
  } catch {
    return "";
  }
}
