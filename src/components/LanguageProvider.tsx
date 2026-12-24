"use client";

/**
 * Provider di lingua (i18n) per i client component.
 *
 * Come funziona: il layout radice passa la lingua corrente E il suo
 * dizionario (letto sul server), che il provider espone via `useLanguage()`.
 * `setLocale` scarica il dizionario della nuova lingua (un chunk per lingua,
 * vedi lib/i18n/load-dictionary.ts), poi scrive il cookie e fa un refresh per
 * ri-renderizzare i server component. Nessun dizionario è importato
 * staticamente qui: altrimenti tutte le 15 lingue finirebbero nel bundle.
 */
import {
 createContext,
 useCallback,
 useContext,
 useEffect,
 useRef,
 useState,
} from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { loadDictionary, rememberDictionary } from "@/lib/i18n/load-dictionary";
import { usePathname, useRouter } from "next/navigation";
import { LOCALE_COOKIE, isLocale, type Locale } from "@/lib/i18n/constants";
import { localizePath, splitLocalePath } from "@/lib/i18n/locale-paths";

type LanguageContextValue = {
 locale: Locale;
 setLocale: (locale: Locale) => void;
 dict: Dictionary;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Provides the active locale and its dictionary (both resolved by the server
 * layout) and a setter that switches the language in place, with no page
 * reload and no state loss:
 *
 * 1. The new language's dictionary is downloaded (one chunk per language,
 * cached after the first time); then the React context updates, so every
 * client component re-renders in the new language at once.
 * 2. The choice is persisted in a cookie.
 * 3. A debounced `router.refresh()` re-fetches the server components of the
 * current route in the background, so content rendered on the server
 * (page headings, legal pages, agent pages...) catches up in the new
 * language. It is a soft in-place refresh — not a full page reload — and
 * rapid toggling is coalesced into a single refresh.
 */
export function LanguageProvider({
 initialLocale,
 initialDictionary,
 children,
}: {
 initialLocale: Locale;
 initialDictionary: Dictionary;
 children: React.ReactNode;
}) {
 const [state, setState] = useState(() => {
 rememberDictionary(initialLocale, initialDictionary);
 return { locale: initialLocale, dict: initialDictionary };
 });
 const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
 // Ultima lingua richiesta: con cambi rapidi vince l'ultima, anche se un
 // dizionario richiesto prima arriva dopo.
 const requested = useRef<Locale>(initialLocale);
 const router = useRouter();

 const pathname = usePathname();

 const apply = useCallback(
 (next: Locale, persist: () => void) => {
 requested.current = next;
 loadDictionary(next).then(
 (dict) => {
 if (requested.current !== next) return;
 setState({ locale: next, dict });
 persist();
 // Unisce i cambi rapidi di lingua in un unico refresh di sottofondo.
 if (refreshTimer.current) clearTimeout(refreshTimer.current);
 refreshTimer.current = setTimeout(() => router.refresh(), 200);
 },
 () => {
 // Chunk non scaricabile (rete assente o deploy nuovo): il server
 // conosce tutte le lingue, quindi si ricarica la pagina nella nuova.
 if (requested.current !== next) return;
 persist();
 window.location.reload();
 },
 );
 },
 [router],
 );

 const setLocale = useCallback(
 (next: Locale) => {
 const persist = () => {
 document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
 };
 const { pathname: current, search, hash } = window.location;
 const target = localizePath(current, next);
 if (target === current) return apply(next, persist);
 // La pagina ha un indirizzo per lingua: ci si va davvero, così anche
 // <html lang> e i metadati sono quelli della lingua scelta.
 persist();
 window.location.assign(target + search + hash);
 },
 [apply],
 );

 // Chi apre un link /it con un'altra lingua scelta legge quella pagina in
 // italiano; passando a una pagina senza prefisso torna la sua scelta.
 useEffect(() => {
 const chosen = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`))?.[1];
 const wanted = splitLocalePath(pathname)?.locale ?? chosen;
 if (isLocale(wanted) && wanted !== requested.current) apply(wanted, () => {});
 }, [pathname, apply]);

 return (
 <LanguageContext.Provider value={{ locale: state.locale, setLocale, dict: state.dict }}>
 {children}
 </LanguageContext.Provider>
 );
}

export function useLanguage(): LanguageContextValue {
 const ctx = useContext(LanguageContext);
 if (!ctx) {
 throw new Error("useLanguage must be used within a LanguageProvider");
 }
 return ctx;
}
