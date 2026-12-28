"use client";

import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { loadAccountTheme } from "@/lib/account-theme";
import { pushPreference } from "@/lib/preferences-sync";
import { createClient } from "@/lib/supabase/client";
import { isAlwaysLightPath, isTheme, THEME_COLOR, THEME_STORAGE_KEY, type Theme } from "@/lib/theme-script";

export type { Theme };

type ThemeContextValue = {
 theme: Theme;
 resolvedTheme: "light" | "dark";
 setTheme: (t: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): "light" | "dark" {
 if (typeof window === "undefined") return "dark";
 return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function readStoredTheme(): Theme {
 if (typeof window === "undefined") return "light";
 const s = localStorage.getItem(THEME_STORAGE_KEY);
 return isTheme(s) ? s : "light";
}

function resolve(theme: Theme): "light" | "dark" {
 return theme === "system" ? getSystemTheme() : theme;
}

function applyTheme(theme: Theme) {
 const resolved = resolve(theme);
 const root = document.documentElement;
 root.classList.remove("light", "dark");
 root.classList.add(resolved);
 root.setAttribute("data-theme", resolved);
 const meta = document.querySelector('meta[name="theme-color"]');
 if (meta) meta.setAttribute("content", THEME_COLOR[resolved]);
}

/**
 * Tema dell'utente, salvato nell'account: all'accesso torna quello scelto, da
 * disconnessi il sito è chiaro. Landing e pagine di accesso sono sempre chiare.
 * Il primo disegno lo fa `themeInitScript` prima dell'idratazione.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
 const alwaysLight = isAlwaysLightPath(usePathname());
 const [theme, setThemeState] = useState<Theme>(readStoredTheme);
 const [resolved, setResolved] = useState<"light" | "dark">(() => (alwaysLight ? "light" : resolve(readStoredTheme())));

 useEffect(() => {
 const shown = alwaysLight ? "light" : theme;
 applyTheme(shown);
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setResolved(resolve(shown));
 if (shown !== "system") return;
 // In modalità "sistema" segue i cambi del sistema operativo.
 const mql = window.matchMedia("(prefers-color-scheme: light)");
 const onChange = () => {
 applyTheme("system");
 setResolved(resolve("system"));
 };
 mql.addEventListener("change", onChange);
 return () => mql.removeEventListener("change", onChange);
 }, [theme, alwaysLight]);

 // Una scelta fatta in un'altra scheda vale anche qui.
 useEffect(() => {
 const onStorage = (e: StorageEvent) => {
 if (e.key === THEME_STORAGE_KEY) setThemeState(readStoredTheme());
 };
 window.addEventListener("storage", onStorage);
 return () => window.removeEventListener("storage", onStorage);
 }, []);

 // Una scelta fatta mentre si legge l'account vince su quella letta.
 const chosen = useRef(false);

 useEffect(() => {
 let userId: string | null = null;
 const { data: sub } = createClient().auth.onAuthStateChange((_event, session) => {
 if (!session) {
 userId = null;
 chosen.current = false;
 localStorage.removeItem(THEME_STORAGE_KEY);
 setThemeState("light");
 return;
 }
 // L'evento arriva anche a ogni rinnovo del token: l'account si legge una volta.
 if (session.user.id === userId) return;
 const id = (userId = session.user.id);
 void loadAccountTheme().then((saved) => {
 if (!saved || chosen.current || userId !== id) return;
 localStorage.setItem(THEME_STORAGE_KEY, saved);
 setThemeState(saved);
 });
 });
 return () => sub.subscription.unsubscribe();
 }, []);

 const setTheme = useCallback((next: Theme) => {
 chosen.current = true;
 localStorage.setItem(THEME_STORAGE_KEY, next);
 setThemeState(next);
 pushPreference(THEME_STORAGE_KEY, next);
 }, []);

 return (
 <ThemeContext.Provider value={{ theme, resolvedTheme: resolved, setTheme }}>
 {/* Con "riduci movimento" attivo nel sistema, framer-motion salta gli spostamenti e lascia solo le dissolvenze. */}
 <MotionConfig reducedMotion="user">{children}</MotionConfig>
 </ThemeContext.Provider>
 );
}

export function useTheme() {
 const ctx = useContext(ThemeContext);
 if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
 return ctx;
}
