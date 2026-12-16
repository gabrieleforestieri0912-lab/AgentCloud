export type AuthMethod = "google" | "email";

export const LAST_AUTH_METHOD_KEY = "ac_last_auth_method";
const VALID_METHODS = new Set<string>(["google", "email"]);

export function isAuthMethod(value: unknown): value is AuthMethod {
  return typeof value === "string" && VALID_METHODS.has(value);
}

/**
 * Reads the last used authentication method. The `ac_last_auth_method`
 * cookie wins: `/auth/callback` rewrites it on every sign-in (Google
 * included), while localStorage is only written by this page and can still
 * hold an older method. localStorage is the fallback when cookies are blocked.
 */
export function getLastAuthMethod(): AuthMethod | null {
  if (typeof window === "undefined") return null;

  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${LAST_AUTH_METHOD_KEY}=([^;]+)`),
    );
    const fromCookie = match ? decodeURIComponent(match[1]) : null;
    if (isAuthMethod(fromCookie)) {
      try {
        window.localStorage.setItem(LAST_AUTH_METHOD_KEY, fromCookie);
      } catch {
        // Ignore storage errors
      }
      return fromCookie;
    }
  } catch {
    // Ignore cookie access errors
  }

  try {
    const stored = window.localStorage.getItem(LAST_AUTH_METHOD_KEY);
    if (isAuthMethod(stored)) return stored;
  } catch {
    // Ignore storage access errors (e.g. private mode)
  }

  return null;
}

/**
 * Persists the last used authentication method on the client.
 */
export function setLastAuthMethod(method: AuthMethod): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_AUTH_METHOD_KEY, method);
  } catch {
    // Ignore storage errors
  }
  try {
    document.cookie = `${LAST_AUTH_METHOD_KEY}=${encodeURIComponent(method)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  } catch {
    // Ignore cookie errors
  }
}
