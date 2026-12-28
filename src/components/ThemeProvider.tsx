"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { isLandingPath, THEME_COLOR, THEME_STORAGE_KEY } from "@/lib/theme-script";

export type Theme = "light" | "dark" | "system";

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
 return s === "light" || s === "dark" || s === "system" ? s : "light";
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
 * Tema dell'utente, uguale su tutte le pagine tranne la landing, che è sempre
 * chiara (la scelta resta salvata). Senza una scelta salvata il sito è chiaro.
 * Il primo disegno lo fa `themeInitScript` prima dell'idratazione.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
 const landing = isLandingPath(usePathname());
 const [theme, setThemeState] = useState<Theme>(readStoredTheme);
 const [resolved, setResolved] = useState<"light" | "dark">(() => (landing ? "light" : resolve(readStoredTheme())));

 useEffect(() => {
 const shown = landing ? "light" : theme;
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
 }, [theme, landing]);

 // Una scelta fatta in un'altra scheda vale anche qui.
 useEffect(() => {
 const onStorage = (e: StorageEvent) => {
 if (e.key === THEME_STORAGE_KEY) setThemeState(readStoredTheme());
 };
 window.addEventListener("storage", onStorage);
 return () => window.removeEventListener("storage", onStorage);
 }, []);

 const setTheme = useCallback((next: Theme) => {
 localStorage.setItem(THEME_STORAGE_KEY, next);
 setThemeState(next);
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
