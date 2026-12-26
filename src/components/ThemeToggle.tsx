"use client";

/**
 * Interruttore del tema, visibile a tutti — anche da disconnessi.
 *
 * Perché serve: il controllo esisteva solo nel menu account e in /settings,
 * entrambi dietro il login. Chi aveva scelto "scuro" una volta restava scuro
 * per sempre, perché da fuori non c'era modo di tornare al chiaro.
 *
 * Le due icone sono impilate e la visibilità la decide la classe su <html>,
 * già scritta prima dell'idratazione: nessun lampo di icona sbagliata e nessun
 * disallineamento tra server e client.
 */
import { Moon, Sun } from "@/components/icons";
import { useTheme } from "./ThemeProvider";
import { useLanguage } from "./LanguageProvider";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { dict } = useLanguage();
  const next = resolvedTheme === "dark" ? "light" : "dark";
  const label =
    next === "dark" ? dict.chat.settingsDark : dict.chat.settingsLight;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 items-center justify-center rounded-full border border-line text-[var(--ink-quiet)] transition-colors hover:border-line-strong-hover hover:text-[var(--ink)] lg:h-9 lg:w-9 ${className}`}
    >
      <Moon size={16} className="theme-toggle-moon" />
      <Sun size={16} className="theme-toggle-sun" />
    </button>
  );
}
