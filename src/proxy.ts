import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { handleAgentFront } from "./agent-front";
import { isPublicPath } from "@/lib/public-paths";
import { isDesktopAppUserAgent } from "@/lib/desktop-app";
import { DEFAULT_LOCALE, detectLocale, isLocale, LOCALE_COOKIE, type Locale } from "@/lib/i18n/constants";
import {
  isLocalizablePath,
  isUrlLocale,
  localizePath,
  splitLocalePath,
  URL_LOCALE_HEADER,
} from "@/lib/i18n/locale-paths";
import { ensureAdminRole } from "@/lib/admin-access";
import { ONBOARDING_DEFER_COOKIE } from "@/lib/onboarding/constants";
import { SUPABASE_USER_HEADER } from "@/lib/supabase/session-header";
import { siteLabelFromHost, sitesDomain } from "@/lib/sites";

// getDictionary NON viene importato a livello di modulo: pullisce l'intero
// modulo dei dizionari (~670 KB, 5 lingue) nella valutazione del proxy a ogni
// cold start del Worker. Qui serve un solo campo (apiErrors.unauthorized) su
// tre percorsi di errore → import dinamico lazy.
async function unauthorizedMessage(locale: Locale): Promise<string> {
  const { getDictionary } = await import("@/lib/i18n/dictionaries");
  return getDictionary(locale).apiErrors.unauthorized;
}

function getLocaleForRequest(request: NextRequest) {
  const cookieVal = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookieVal)) return { locale: cookieVal as ReturnType<typeof detectLocale>, needsCookie: false };
  const country =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    request.headers.get("x-country") ??
    null;
  const acceptLanguage = request.headers.get("accept-language");
  const detected = detectLocale({ country, acceptLanguage });
  return { locale: detected, needsCookie: true };
}

function withLocaleCookie(response: NextResponse, locale: string) {
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}

/** Prosegue verso la pagina; `/it/plans` viene servito da `/plans` in italiano. */
function forward(request: NextRequest, headers: Headers) {
  headers.delete(URL_LOCALE_HEADER);
  const localized = splitLocalePath(request.nextUrl.pathname);
  if (!localized) return NextResponse.next({ request: { headers } });
  headers.set(URL_LOCALE_HEADER, localized.locale);
  const url = request.nextUrl.clone();
  url.pathname = localized.path;
  return NextResponse.rewrite(url, { request: { headers } });
}

/** Prosegue senza utente: l'header d'identità inviato dal client non passa mai. */
function anonymousNext(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete(SUPABASE_USER_HEADER);
  return forward(request, headers);
}

async function resolveSession(request: NextRequest) {
  // Il client Supabase viene creato UNA volta per richiesta; i cookie di
  // refresh eventualmente scritti da Auth durante getUser vengono raccolti qui
  // e applicati una sola volta alla response finale (prima ogni write
  // ricreava la response: stesso risultato, più lavoro inutile).
  const cookieWrites: Array<{
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }> = [];
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookieWrites.push(...cookiesToSet);
        },
      },
    },
  );
  let {
    data: { user },
  } = await supabase.auth.getUser();

  // Fallback Bearer: CLI (`agentcloud login` → /cli/auth) e mobile condividono lo stesso DB.
  // Se non c'è sessione cookie ma c'è Authorization: Bearer <supabase_access_token>, validalo.
  // In alternativa accetta i token API personali `act_…` generati nelle impostazioni.
  // Le API key `ack_…` sono escluse: hanno scope per-agente e valgono solo su /api/v1/run.
  if (!user) {
    const auth = request.headers.get("authorization") ?? request.headers.get("Authorization");
    if (typeof auth === "string" && auth.startsWith("Bearer ")) {
      const token = auth.slice(7).trim();
      if (token.length > 20) {
        try {
          const { isPat, resolveBearerCredential } = await import("@/lib/supabase/pat");
          if (isPat(token)) {
            const cred = await resolveBearerCredential(token);
            if (cred) user = cred.user as unknown as typeof user;
          } else {
            const { createClient } = await import("@supabase/supabase-js");
            const supa = createClient(
              process.env.NEXT_PUBLIC_SUPABASE_URL!,
              process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
              { global: { headers: { Authorization: `Bearer ${token}` } } },
            );
            const { data: { user: bearerUser } } = await supa.auth.getUser(token);
            if (bearerUser) user = bearerUser as unknown as typeof user;
          }
        } catch {}
      }
    }
  }

  // Propaga l'utente risolto a pagina/route handler via header interno: così
  // `getSessionUser()` lato pagina NON rifà `auth.getUser()` (un solo giro di
  // Auth per richiesta, metà delle chiamate di prima). L'header è interno al
  // worker: viene stabilito qui a ogni richiesta e non è spoofabile dall'esterno.
  const requestHeaders = new Headers(request.headers);
  // Il valore che arriva dal browser viene scartato: senza questo, chiunque
  // potrebbe inviare l'header a mano e farsi passare per un altro utente
  // nelle route che leggono `getSessionUser()` (per esempio /api/user/usage,
  // che è pubblica e riporta piano e consumo).
  requestHeaders.delete(SUPABASE_USER_HEADER);
  // Solo ASCII: `Headers.set` lancia sui caratteri fuori da Latin-1 (nomi in
  // cinese, polacco, emoji). Con \uXXXX resta lo stesso JSON.
  if (user) {
    requestHeaders.set(
      SUPABASE_USER_HEADER,
      JSON.stringify(user).replace(/[^\x20-\x7e]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`),
    );
  }
  const response = forward(request, requestHeaders);
  for (const { name, value, options } of cookieWrites) {
    response.cookies.set(name, value, options as never);
  }

  return { user, response, supabase };
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  // Siti pubblicati (<slug>.<SITES_DOMAIN>): ogni percorso va al sito, prima
  // di auth, cookie e Agent Front: quel dominio non è l'app.
  const siteLabel = siteLabelFromHost(request.headers.get("host"), sitesDomain());
  if (siteLabel !== null) {
    const url = request.nextUrl.clone();
    url.pathname = `/api/sites/serve/${siteLabel || "_"}`;
    url.search = "";
    return NextResponse.rewrite(url);
  }

  // ora.ai Agent Front: riporta il traffico degli agenti e, in Autopilot,
  // serve robots.txt / llms.txt / agents.md / markdown / ask / mcp prima di
  // qualsiasi logica di auth. Restituisce null quando non ha nulla da servire.
  const oraResponse = await handleAgentFront(request, event);
  if (oraResponse) return oraResponse;

  // Da qui in poi le regole di accesso ragionano sulla pagina, senza /it.
  const localized = splitLocalePath(request.nextUrl.pathname);
  const pathname = localized?.path ?? request.nextUrl.pathname;
  const landingChatStart =
    pathname === "/chat" &&
    request.nextUrl.searchParams.get("start") === "1" &&
    Boolean(request.nextUrl.searchParams.get("q")?.trim()) &&
    (request.nextUrl.searchParams.get("q")?.length ?? 0) <= 4000;
  let landingStartSession: Awaited<ReturnType<typeof resolveSession>> | null = null;

  const { locale: requestLocale, needsCookie } = getLocaleForRequest(request);
  const detectedLocale = localized?.locale ?? requestLocale;

  // Pagina con un indirizzo nella lingua del visitatore: ce lo portiamo.
  // Temporaneo, perché dipende da chi visita. Mai il contrario: /it resta italiano
  // per tutti, altrimenti i motori di ricerca non potrebbero leggerlo.
  if (
    !localized &&
    (request.method === "GET" || request.method === "HEAD") &&
    isUrlLocale(requestLocale) &&
    isLocalizablePath(pathname)
  ) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(pathname, requestLocale);
    const redirectRes = NextResponse.redirect(url);
    return needsCookie ? withLocaleCookie(redirectRes, requestLocale) : redirectRes;
  }

  // ─── Rotte esenti da auth ─
  const isAuthRoute =
    pathname.startsWith("/auth/") ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/reset-password";
  const isAsset = pathname.startsWith("/_next/") || pathname.includes(".");
  const isApiPublic = pathname.startsWith("/api/") && isPublicPath(pathname);

  const isPublicPage = isPublicPath(pathname) && !pathname.startsWith("/api/");

  // Un prompt proveniente dalla landing può aprire la chat anonima solo per
  // mostrare il messaggio e chiedere l'accesso; gli utenti autenticati
  // proseguono invece nel normale gate (incluso l'onboarding).
  if (landingChatStart) {
    try {
      landingStartSession = await resolveSession(request);
      if (!landingStartSession.user) {
        return needsCookie
          ? withLocaleCookie(landingStartSession.response, detectedLocale)
          : landingStartSession.response;
      }
    } catch {
      landingStartSession = null;
    }
  }

  if (isAuthRoute || isApiPublic || isAsset || isPublicPage) {
    let res: NextResponse = anonymousNext(request);
    try {
      const resolved = await resolveSession(request);
      res = resolved.response;

      // ─── Utente autenticato sulla landing: dritto alla dashboard ───
      // La vetrina resta pubblica per i motori di ricerca e per chi non ha
      // account (nessun redirect a /login), ma chi è già dentro non ha
      // motivo di rileggerla: digitando "/" entra nella dashboard, come
      // dopo il login. Solo la home esatta: le altre pagine pubbliche
      // restano consultabili. Il vecchio /pricing va alla landing in next.config.
      // Lo stesso per /signup: i "Provalo gratis" del sito portano lì anche chi ha già un account.
      if (resolved.user && (pathname === "/" || pathname === "/signup")) {
        const url = request.nextUrl.clone();
        url.pathname = "/dashboard";
        url.search = "";
        url.hash = "";
        const redirectRes = NextResponse.redirect(url);
        return needsCookie ? withLocaleCookie(redirectRes, detectedLocale) : redirectRes;
      }
      // App desktop: niente landing dentro il programma. Chi non è ancora
      // entrato va dritto all'accesso (chi è entrato è già andato in dashboard).
      if (pathname === "/" && isDesktopAppUserAgent(request.headers.get("user-agent"))) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        url.search = "";
        url.hash = "";
        const redirectRes = NextResponse.redirect(url);
        return needsCookie ? withLocaleCookie(redirectRes, detectedLocale) : redirectRes;
      }
    } catch {
      res = anonymousNext(request);
    }
    return needsCookie ? withLocaleCookie(res, detectedLocale) : res;
  }

  // ─── Post-lancio: Rotte protette che richiedono sessione ─
  const isProtectedPage = [
    "/account",
    "/admin",
    "/cart",
    "/chat",
    "/create",
    "/dashboard",
    "/onboarding",
    "/settings",
    "/cli/auth",
  ].some((p) => pathname === p || pathname.startsWith(p + "/"));
  try {
    const { response, user, supabase } =
      landingStartSession ?? await resolveSession(request);
    if (!user) {
      if (pathname.startsWith("/api/")) {
        const locale = isLocale(detectedLocale) ? detectedLocale : DEFAULT_LOCALE;
        return NextResponse.json(
          { error: await unauthorizedMessage(locale) },
          { status: 401 },
        );
      }
      // Percorsi sconosciuti: passa a Next.js per la 404 invece del login.
      if (isProtectedPage) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        url.search = "";
        url.hash = "";
        const redirectRes = NextResponse.redirect(url);
        return needsCookie ? withLocaleCookie(redirectRes, detectedLocale) : redirectRes;
      }
      return needsCookie ? withLocaleCookie(response, detectedLocale) : response;
    }

    // ─── Force Full Auth gate: accounts must complete auth ─
    // Check if user has auth_method_completed = false in profiles.
    // If so, redirect to /login?reason=complete_account (unless already on auth pages).
    // Riusa il client della resolveSession (uno per richiesta): prima ricreava
    // un secondo client con `cookies()` di next/headers, che nel proxy NON è
    // disponibile — la query falliva ogni volta e il check girava a vuoto.
    const SETUP_EXEMPT_PATHS = [
      // Il setup stesso (ovvio) e le superfici che restano usabili senza:
      // l'account (cancellare/refare l'onboarding) e le integrazioni, che è
      // la destinazione dei callback OAuth in corso non interrompibile.
      "/onboarding",
      "/account",
      "/dashboard/connections",
      "/dashboard/integrations",
      // La chat: chi si è appena registrato arriva qui e deve ricevere subito
      // una risposta; il setup glielo proponiamo dopo, non prima.
      "/chat",
    ];
    const setupExempt = SETUP_EXEMPT_PATHS.some(
      (prefix) => pathname === prefix || pathname.startsWith(prefix + "/"),
    );
    if (!isAuthRoute && !pathname.startsWith("/api/")) {
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select(
            "auth_method_completed, role, onboarding_decided, onboarding_completed_at, onboarding_skipped",
          )
          .eq("id", user.id)
          .maybeSingle();

        // Punto unico di promozione ad admin: ogni richiesta di pagina
        // autenticata passa da qui, quindi vale per tutti i metodi di accesso
        // (password, Google, link email). Idempotente: con un'email fuori da
        // ADMIN_EMAILS non tocca nulla (zero query), e chi ha gia' ruolo admin
        // non produce nessuna scrittura. Mai bloccante per la navigazione.
        await ensureAdminRole(
          user.id,
          user.email,
          (profile as { role?: string | null } | null)?.role,
        );

        if (profile && (profile as { auth_method_completed?: boolean }).auth_method_completed === false) {
          const url = request.nextUrl.clone();
          url.pathname = "/login";
          // Registrazione con email non ancora confermata: precompila l'email
          // così può richiedere in un clic il link di accesso.
          url.search = `reason=complete_account&email=${encodeURIComponent(user.email ?? "")}`;
          url.hash = "";
          const redirectRes = NextResponse.redirect(url);
          return needsCookie ? withLocaleCookie(redirectRes, detectedLocale) : redirectRes;
        }

        // ─── Guard setup guidato ──────────────────────────────────────────
        // Solo i profili con `onboarding_decided = false` vengono accompagnati
        // a /onboarding (i profili esistenti al deploy sono marcati true dalla
        // migrazione: nessuno già attivo viene bloccato). Fail-open su errore
        // di query: niente guardomania che manda in loop la piattaforma.
        // Il cookie di defer ("Più tardi") tiene il guard spento per la
        // sessione corrente: è un rimando, non una decisione presa.
        const onboarding = profile as {
          onboarding_decided?: boolean | null;
          onboarding_completed_at?: string | null;
          onboarding_skipped?: boolean | null;
        } | null;
        const needsSetup =
          !setupExempt &&
          Boolean(profile) &&
          onboarding?.onboarding_decided === false &&
          !onboarding?.onboarding_completed_at &&
          !onboarding?.onboarding_skipped &&
          !request.cookies.get(ONBOARDING_DEFER_COOKIE);
        if (needsSetup) {
          const url = request.nextUrl.clone();
          url.pathname = "/onboarding";
          // Se l'utente stava aprendo una pagina precisa (es. /chat?agent=…),
          // al termine del setup ci torniamo. Lunghezza difensiva.
          const returnTo = pathname + request.nextUrl.search;
          url.search = returnTo.length <= 10000 ? `returnTo=${encodeURIComponent(returnTo)}` : "";
          url.hash = "";
          const redirectRes = NextResponse.redirect(url);
          return needsCookie ? withLocaleCookie(redirectRes, detectedLocale) : redirectRes;
        }
      } catch {
        // If profile check fails, let user through (fail open for auth gate)
      }
    }

    return needsCookie ? withLocaleCookie(response, detectedLocale) : response;
  } catch {
    // Errore Supabase → trattalo come non autenticato
    if (pathname.startsWith("/api/")) {
      const locale = isLocale(detectedLocale) ? detectedLocale : DEFAULT_LOCALE;
      return NextResponse.json(
        { error: await unauthorizedMessage(locale) },
        { status: 401 },
      );
    }
    if (isProtectedPage) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      url.hash = "";
      const redirectRes = NextResponse.redirect(url);
      return needsCookie ? withLocaleCookie(redirectRes, detectedLocale) : redirectRes;
    }
    const res = anonymousNext(request);
    return needsCookie ? withLocaleCookie(res, detectedLocale) : res;
  }
}

export const config = {
  // Il proxy serve SOLO a decidere auth/redirect su pagine HTML e API: tutti
  // gli asset statici (img, font, css, js, manifest, sitemap, robots) girano
  // direttamente nel binding ASSETS di Cloudflare senza passare dal proxy.
  // L'ultima riga esclude ogni path con estensione di asset noto: ogni
  // richiesta risparmiata è CPU che non si brucia dove non serve.
  matcher: [
    // Path agent-facing (ora.ai Agent Front): il matcher generale qui sotto li
    // escluderebbe per estensione, quindi vanno elencati a parte.
    "/robots.txt",
    "/llms.txt",
    "/agents.md",
    "/openapi.json",
    "/ask",
    "/ask/",
    "/mcp",
    "/mcp/",
    "/.well-known/:path*",
    "/(.*\\.md)",
    // Tutte le API, anche con un'estensione in fondo: è il proxy a scartare
    // l'header d'identità inviato dal client.
    "/api/:path*",
    "/((?!_next/static|_next/image|favicon.ico|google[a-z0-9]+\\.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml|json|js|css|woff2?|ttf|otf|eot|mp4|webm|mp3|wav|wasm|map|webmanifest|md|docx|xlsx|pptx|zip)$).*)",
  ],
};
