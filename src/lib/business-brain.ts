import { notifyLocalStore } from "@/lib/local-store";

export type BusinessBrain = {
  id: string;
  projectId: string;
  brandName: string;
  /** Sito dell'attività; i progetti della chat non ce l'hanno. */
  website?: string;
  toneOfVoice: string;
  offer: string;
  targetAudience: string;
  decisions: string[];
  assets: string[];
  updatedAt: string;
};

export const BUSINESS_BRAIN_STORAGE_KEY = "agentcloud_business_brain_v1";

function readAll(): Record<string, BusinessBrain> {
  try {
    if (typeof window === "undefined" || !window.localStorage) return {};
    const raw = window.localStorage.getItem(BUSINESS_BRAIN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(map: Record<string, BusinessBrain>) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(BUSINESS_BRAIN_STORAGE_KEY, JSON.stringify(map));
    notifyLocalStore();
  } catch {}
}

/**
 * Brain del progetto letto dall'account (con copia locale come cache per la
 * chat). Se il server non risponde resta la copia locale.
 */
export async function fetchBrain(projectId: string): Promise<BusinessBrain | null> {
  try {
    const res = await fetch(`/api/business-brain?project=${encodeURIComponent(projectId)}`);
    if (!res.ok) return getBrain(projectId);
    const data = await res.json();
    if (!data) return getBrain(projectId);
    const brain: BusinessBrain = {
      id: data.id,
      projectId: data.project_id,
      brandName: data.brand_name ?? "",
      website: typeof data.extra?.website === "string" ? data.extra.website : "",
      toneOfVoice: data.tone_of_voice ?? "",
      offer: data.offer ?? "",
      targetAudience: data.target_audience ?? "",
      decisions: data.decisions ?? [],
      assets: data.assets ?? [],
      updatedAt: data.updated_at,
    };
    const all = readAll();
    all[projectId] = brain;
    writeAll(all);
    return brain;
  } catch {
    return getBrain(projectId);
  }
}

/** Salva sull'account e in locale. `true` se il server ha confermato. */
export async function persistBrain(brain: BusinessBrain): Promise<boolean> {
  saveBrain(brain);
  try {
    const res = await fetch("/api/business-brain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: brain.projectId, brandName: brain.brandName, website: brain.website, toneOfVoice: brain.toneOfVoice, offer: brain.offer, targetAudience: brain.targetAudience, decisions: brain.decisions, assets: brain.assets }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function getBrain(projectId: string): BusinessBrain | null {
  const all = readAll();
  return all[projectId] ?? null;
}

export function saveBrain(brain: BusinessBrain): void {
  const all = readAll();
  all[brain.projectId] = { ...brain, updatedAt: new Date().toISOString() };
  writeAll(all);
}

export function createBrain(projectId: string, partial: Partial<Omit<BusinessBrain, "id" | "projectId" | "updatedAt">> = {}): BusinessBrain {
  return {
    id: (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2),
    projectId,
    brandName: partial.brandName ?? "",
    website: partial.website ?? "",
    toneOfVoice: partial.toneOfVoice ?? "",
    offer: partial.offer ?? "",
    targetAudience: partial.targetAudience ?? "",
    decisions: partial.decisions ?? [],
    assets: partial.assets ?? [],
    updatedAt: new Date().toISOString(),
  };
}

export function brainContextBlock(brain: BusinessBrain | null): string {
  if (!brain) return "";
  const lines = [
    brain.brandName && `Brand: ${brain.brandName}`,
    brain.website && `Sito: ${brain.website}`,
    brain.toneOfVoice && `Tono di voce: ${brain.toneOfVoice}`,
    brain.offer && `Offerta: ${brain.offer}`,
    brain.targetAudience && `Target: ${brain.targetAudience}`,
    brain.decisions.length && `Decisioni: ${brain.decisions.join("; ")}`,
  ].filter(Boolean);
  if (!lines.length) return "";
  return `[Business Brain]\n${lines.join("\n")}`;
}