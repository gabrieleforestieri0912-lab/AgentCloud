"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { isAppPath, THEME_COLOR } from "@/lib/theme-script";

export type Theme = "light" | "dark" | "system";

type ThemeContextValue = {
 theme: Theme;
 resolvedTheme: "light" | "dark";
 setTheme: (t: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "agentcloud_theme";

function getSystemTheme(): "light" | "dark" {
 if (typeof window === "undefined") return "dark";
 return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function applyTheme(theme: Theme) {
 const resolved = theme === "system" ? getSystemTheme() : theme;
 const root = document.documentElement;
 root.classList.remove("light", "dark");
 root.classList.add(resolved);
 root.setAttribute("data-theme", resolved);
 const meta = document.querySelector('meta[name="theme-color"]');
 if (meta) meta.setAttribute("content", THEME_COLOR[resolved]);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
 // Fuori dall'app (sito pubblico, login, signup) il tema è sempre scuro.
 const forcedDark = !isAppPath(usePathname());
 const [theme, setThemeState] = useState<Theme>(() => {
 if (typeof window !== "undefined") {
 const s = localStorage.getItem(STORAGE_KEY) as Theme | null;
 if (s === "light" || s === "dark" || s === "system") return s;
 }
 return "dark";
 });
 const [resolved, setResolved] = useState<"light" | "dark">(() => {
 if (forcedDark) return "dark";
 if (typeof window !== "undefined") {
 const s = (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "dark";
 if (s === "system") return getSystemTheme();
 if (s === "light" || s === "dark") return s;
 }
 return "dark";
 });

 useEffect(() => {
 const stored = (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "dark";
 const valid: Theme = stored === "light" || stored === "dark" || stored === "system" ? stored : "dark";
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setThemeState(valid);
 const r = forcedDark ? "dark" : valid === "system" ? getSystemTheme() : valid;
 setResolved(r);
 applyTheme(forcedDark ? "dark" : valid);
 // Listen system changes when in system mode
 const mql = window.matchMedia("(prefers-color-scheme: light)");
 const onChange = () => {
 if (valid === "system" || localStorage.getItem(STORAGE_KEY) === "system") {
 const sys = mql.matches ? "light" : "dark";
 setResolved(forcedDark ? "dark" : sys);
 if (!forcedDark) applyTheme("system");
 }
 };
 mql.addEventListener("change", onChange);
 return () => mql.removeEventListener("change", onChange);
 }, [forcedDark]);

 const setTheme = useCallback((next: Theme) => {
 setThemeState(next);
 localStorage.setItem(STORAGE_KEY, next);
 const r = next === "system" ? getSystemTheme() : next;
 setResolved(forcedDark ? "dark" : r);
 applyTheme(forcedDark ? "dark" : next);
 }, [forcedDark]);

 // Il sito pubblico resta scuro senza toccare la preferenza salvata.
 useEffect(() => {
 applyTheme(forcedDark ? "dark" : theme);
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setResolved(forcedDark ? "dark" : theme === "system" ? getSystemTheme() : theme);
 }, [theme, forcedDark]);

 return (
 <ThemeContext.Provider value={{ theme, resolvedTheme: forcedDark ? "dark" : resolved, setTheme }}>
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


