"use client";

import { pushPreference } from "./preferences-sync";
import { isTheme, THEME_STORAGE_KEY, type Theme } from "./theme-script";

/** Tema salvato nell'account; null se non c'è o non si riesce a leggerlo. */
export async function loadAccountTheme(): Promise<Theme | null> {
  try {
    const res = await fetch("/api/user/preferences", { cache: "no-store" });
    if (!res.ok) return null;
    const { preferences } = (await res.json()) as { preferences?: Record<string, unknown> };
    const saved = preferences?.[THEME_STORAGE_KEY];
    if (isTheme(saved)) return saved;
    // Scelta fatta quando il tema stava solo nel browser: passa nell'account.
    const local = localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(local)) pushPreference(THEME_STORAGE_KEY, local);
  } catch {
    // Server irraggiungibile: resta il tema del browser.
  }
  return null;
}
