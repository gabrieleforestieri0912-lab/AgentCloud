# AgentCloud — Audit responsive mobile (FASE 0)

> Documento della **FASE 0**: sola ricognizione, **nessuna modifica al codice**.
> Metodo: mappa delle route/layout condivisi + scansione dei pattern problematici
> (`h-screen`/`100vh`, larghezze fisse, `grid-cols` senza fallback, `overflow-x`,
> `fixed`/`sticky`, target touch, font input) su `src/app` e `src/components`.

## 0. Premessa importante — differenze dall'assunzione del brief

Il brief presuppone una base con **shadcn/ui** (Sheet, Drawer, Dialog,
DropdownMenu, Tabs) e due banner (`LaunchCountdownBanner`, `FoundingSpotsBanner`).
Il repository **non li contiene**:

- **shadcn/ui NON esiste**: manca `src/components/ui/`, e non ci sono le
  dipendenze `@radix-ui/*`, `class-variance-authority`, `clsx`,
  `tailwind-merge`, `vaul`. L'UI è composta da componenti custom + Tailwind v4.
- **Banner assenti**: `LaunchCountdownBanner` e `FoundingSpotsBanner` non
  esistono in `src/`. Esiste solo `CountdownTimer` (usato nella waitlist).
- Molte fondamenta del responsive **sono già presenti**: `viewport` corretto,
  `h-dvh` nelle shell, drawer mobile in dashboard e chat, breakpoint `sm/md/lg`
  sulle griglie, `max-md:` per card-ificare le righe tabellari, modali waitlist
  con `max-h-[90dvh] overflow-y-auto`.

Quindi questo audit **non inventa rotture**: elenca i problemi reali residui.
Le scelte su come sostituire shadcn/ui e i banner sono in **Decisioni aperte**.

## 1. Mappa delle route e dei layout condivisi

| Gruppo | Route | Layout/shell |
|---|---|---|
| Marketing pubblico | `/`, `/about`, `/integrations`, `/mobile`, `/agents`, `/bundles`, `/bundles/[slug]`, `/agent/[id]`, `/a/[slug]`, `/contact` | `Navbar` + `MobileNav` + `Footer`; `app/layout.tsx` |
| Auth/onboarding | `/login`, `/signup`, `/reset-password`, `/reset`, `/waitlist`, `/select-agent` | standalone (no Navbar) |
| App (protetta) | `/chat`, `/dashboard`, `/dashboard/integrations`, `/dashboard/subscriptions`, `/account`, `/settings`, `/cart`, `/agents/[slug]/deploy` | `DashboardShell` (task) / `ChatInterface` (chat) |
| Admin | `/admin/carts`, `/admin/waitlist-codes` | `DashboardShell` |
| Legale | `/privacy`, `/terms`, `/refunds` | Navbar + Footer |
| Install/CLI | `/install`, `/cli/auth` | standalone |

Layout/props condivisi ispezionati: `src/app/layout.tsx`, `DashboardShell`,
`AppHeader`, `Navbar`, `MobileNav`, `Footer`, `ChatInterface`, `WaitlistForm`,
`DemoLimitModal`, `SubscribePaywallModal`, `DashboardCharts`.

## 2. Check `app/layout.tsx` (viewport)

✅ **Già corretto**: `export const viewport: Viewport = { width: "device-width",
initialScale: 1, themeColor: "#0a0a0f" }`. Nessuna azione necessaria in FASE 1
su questo punto.

## 3. Tabella dei problemi

Gravità: **bloccante** (impedisce l'uso) / **alta** (uso molto scomodo) /
**media** (frizioni) / **bassa** (rifinitura).

| Route / Componente | Problema | Gravità | Fix proposto |
|---|---|---|---|
| `globals.css` (global) | Nessuna rete di sicurezza `overflow-x: hidden` su `html, body` (c'è solo `body.overflow-x-hidden` nel layout, non una regola globale) | media | Aggiungere in FASE 1 `html, body { overflow-x: hidden }` come safety net |
| Header/footer/bottom bar fissi (`ChatInterface` FAB, input chat, `AppHeader`, `Footer`) | Nessun uso di `env(safe-area-inset-*)`: su iPhone con notch/home indicator i controlli possono finire sotto la barra di sistema | alta | Applicare padding `safe-area-inset-bottom/left/right` a FAB, input bar e footer |
| `src/app/login/page.tsx`, `src/app/signup/page.tsx` | Input con `text-sm` (14px) → **zoom automatico iOS** al focus | alta | Input/textarea/select a **16px minimo** su mobile (classe o regola CSS in FASE 1) |
| `ChatInterface.tsx` (textarea `text-[13px]`, altri input) | Font < 16px → zoom iOS; textarea chat principale | alta | 16px su mobile; mantenere 13–14px da `sm:` in su |
| `ChatInterface.tsx` ~L1548-1553 (menu conversazione) | Bottone "..." delle conversazioni non attive è **hover-only** (`opacity-0 group-hover:opacity-100`) → **invisibile su touch**: rename/archivia/elimina non raggiungibili | alta | Renderlo sempre visibile sotto `lg` (`opacity-100 lg:opacity-0 lg:group-hover:opacity-100`) |
| `AppHeader.tsx` pannello impostazioni rapide (`w-72 absolute right-0`) | Su 320px il pannello è a filo del bordo; con padding header può sforare a sinistra | media | `w-[min(18rem,calc(100vw-2rem))]` e/o centratura |
| `AppHeader.tsx`, `SidebarAccount.tsx`, `cart-client.tsx`, `Navbar.tsx` | Target touch < 44×44: gear `h-8 w-8`, menu conversazione `p-1.5` (~26px), remove carrello `h-8 w-8`, close `h-8 w-8`, pill lingua `py-1.5 text-xs` | media | Alzare a ≥44px lato mobile (varianti touch), senza peggiorare il desktop |
| Pagine con `min-h-screen` (`about`, `account`, `admin/*`, `agents`, `bundles`, `cart`, `contact`, `integrations`, `privacy`, `refunds`, `terms`, `mobile`, `install`, `page`) | `100vh`-based → problema barra indirizzi mobile; preferibile `dvh` | bassa | Migrare a `min-h-dvh` dove il contenitore è a tutta altezza |
| `DemoLimitModal.tsx`, `SubscribePaywallModal.tsx` | `max-w-md p-6` **senza** `max-h`/`overflow-y-auto`: in landscape basso il contenuto può sforare e i bottoni uscire | media | `max-h-[90dvh] overflow-y-auto overscroll-contain` (come già fa `WaitlistForm`) |
| `cart-client.tsx` (riga item) | Riga `flex items-start gap-4` con icona + testo + prezzo + remove: a 320px il contenuto centrale si comprime molto | media | Su `<sm` impilare prezzo/azioni sotto il testo (colonna) |
| `dashboard/subscriptions/page.tsx`, `WaitlistCodesManager.tsx` | `<table>` in `overflow-x-auto` (già contenuto) ma le colonne non si nascondono su mobile → scroll orizzontale interno | bassa | Card su mobile (label:valore) o nascondere colonne secondarie |
| `HeroSection.tsx` (mini-chat hero) | Input vicino al fondo: la tastiera mobile può coprire il campo (nessun `scroll-margin`/adeguamento `visualViewport`); container `h-dvh` | media | `scroll-margin`/`scrollIntoView` sul focus + altezza basata su dvh |
| `DashboardShell.tsx` | `AppHeader` renderizzato **due volte** (`hidden lg:block` + `lg:hidden`): non simultaneo, ma markup duplicato | bassa | Un solo `AppHeader` con breakpoint interni (cleanup) |
| Globale — testi | 110 occorrenze di `text-[9-12px]` | bassa | Verifica leggibilità su mobile; alzare i casi critici |
| Globale — hover | 337 usi di `hover:`; la maggior parte decorativi, il caso critico è il menu conversazione (sopra) | bassa | Audit mirato delle azioni hover-only residue |

### Già a posto (nessuna azione)

- `app/layout.tsx` viewport ✅
- `DashboardShell` — sidebar già drawer mobile (overlay + hamburger + chiusura alla navigazione) ✅ → FASE 2 quasi completa
- `ChatInterface` — shell `h-dvh` + drawer sidebar mobile + FAB hamburger ✅
- `Navbar`/`MobileNav` — nav desktop `hidden lg:flex`, menu mobile separato, dropdown `w-[420px] max-w-[90vw]` ✅
- `Footer` — colonne impilate, bottom bar `flex-wrap` ✅
- `DashboardCharts` — `sm:grid-cols-2 lg:grid-cols-4`, `lg:grid-cols-[1fr_320px]`, `ResponsiveContainer width="100%"` ✅
- `dashboard/page.tsx` — righe agenti `lg:grid-cols-[...]` con `max-md:rounded-lg max-md:border` (card su mobile) ✅
- `settings-client.tsx`, `account-client.tsx` — `sm:grid-cols-2/3` ✅
- `WaitlistForm.tsx` — modali `max-h-[90dvh] overflow-y-auto overscroll-contain` ✅
- `deploy-client.tsx` — blocchi codice `overflow-x-auto break-all` ✅

## 4. Decisioni aperte (default proposto — non bloccanti)

| # | Decisione | Default proposto |
|---|---|---|
| D1 | **shadcn/ui assente** (Sheet/Drawer/Dialog/DropdownMenu/Tabs non esistono) | **Non installare dipendenze**: riusare i pattern custom già presenti (drawer in `DashboardShell`/`ChatInterface`, overlay a pannello, modali centrate). Chiedo conferma se preferisci introdurre shadcn/ui + Radix. |
| D2 | Banner `LaunchCountdownBanner`/`FoundingSpotsBanner` assenti | Nessun intervento (non esistono); l'unico elemento affini è `CountdownTimer` nella waitlist |
| D3 | Modali lunghi → bottom sheet (vaul) | Nessun vaul: Dialog a quasi tutto schermo con `max-h-[90dvh] overflow-y-auto` |
| D4 | Branch/commit con working tree **già sporco** (modifiche non committate dai task precedenti) | Creo `fix/mobile-responsive-<timestamp>` e committo **solo i file toccati in ogni fase**, lasciando intatti i file pre-esistenti |
| D5 | Tabelle dati su mobile | Card (label:valore) dove la tabella è riducibile; altrimenti scroll interno |
| D6 | Breakpoint mobile→desktop | `lg` (1024px) per le sidebar, `md` (768px) per le griglie (già prevalente nel codice) |
| D7 | Test automatici responsive (Playwright) | Non aggiungere ora |
| D8 | Push/PR | **Non eseguo push**: preparo branch e commit locali; la PR la apri tu (o me lo chiedi esplicitamente) |

## 5. Sintesi

- **Problemi bloccanti:** 0 rilevati a livello di layout statico (la shell
  dashboard/chat è già mobile-ready).
- **Problemi alta gravità:** 3 (menu conversazione hover-only; font input 14px
  → zoom iOS; assenza safe-area sui controlli fissi).
- **Media:** 6 · **Bassa:** 5.
- Le fasi successive possono concentrarsi su: fondamenta globali (safe-area,
  16px input, `dvh`), azioni hover-only, modali senza `max-h`, cart e tabelle.

---

**PROSSIMO PASSO (dopo tua conferma):** FASE 1 — Fondamenta globali
(`globals.css`, viewport, `dvh`, target touch, utility condivise).

## §6 FASE 1 — implementazione (Ott 2026)

Stato dopo l'implementazione, modifiche fatte:

- **Viewport**: `layout.tsx` ora emette `viewport-fit=cover` (attiva gli
  `env(safe-area-inset-*)`; prima erano no-op) e
  `interactive-widget=resizes-content` (su Chrome/Android la tastiera
  rimpicciolisce il layout: il composer si solleva nativamente).
- **Tastiera iOS**: hook `src/hooks/useKeyboardViewport.ts` (visualViewport);
  quando la tastiera è aperta la radice della chat prende l'altezza visibile
  reale e il fondo della conversazione resta ancorato.
- **Anti-zoom iOS (input ≥16px)**: textarea della chat (`LinkAwareTextarea`),
  input di login/signup/reset-password, ricerca agenti del picker, form repo
  del menu "+", form progetto e rinomina — prima 13–15px con auto-zoom.
- **Composer mobile**: trigger flottante in basso a sinistra (si sovrapponeva
  all'input) sostituito da un pulsante menu nell'header; bottone "torna in
  fondo" dentro il wrapper del composer (`bottom-full`, offset dinamico);
  voice-mode nascosto sotto `sm`; target tattili 40px su "+" e mic;
  padding laterale 12px.
- **Menu "+" e picker agente**: larghezze `min(ampiezza, 100vw-margine)` e
  sottomenu in blocco in linea su schermi stretti (prima `left-full` usciva
  dal viewport).
- **Menu conversazioni**: pulsante ⋮ non più hover-only su touch (opacità
  ridotta ma visibile).
- Verifiche: typecheck/lint/build; Chromium headless a 360px su login e gate
  `/chat`: nessun overflow orizzontale, meta viewport vivo, input 16px.

Restano aperti: tabelle → card nelle pagine dashboard/admin, riverifica
scorciatoie hover su altre schermate non chat.

## §7 FASE 1 — completamento fondamenta (Nov 2026)

Le voci rimaste aperte delle "fondamenta globali" sono state chiuse:

- **dvh**: `help` (`min-h-dvh`), `reset-password` e le barre laterali dei
  docs (`max-h-[calc(100dvh-…)]`) — gli ultimi residui di `100vh` nelle
  pagine pubbliche.
- **Target touch**: utility `.touch-target` ora limitata a `<1024px` (44px
  sui mobile, inerte su desktop così non ridisegna l'interfaccia grande) e
  applicata ai controlli primari: carrello/notifiche/avatar in `AppHeader`,
  gear e trigger menu in chat, rimozione nel popover carrello, chiusura di
  `DemoLimitModal`/`SubscribePaywallModal`, pill lingua nel footer.
- **Sicurezza overflow orizzontale**: già presente (`html, body {
  overflow-x: hidden }` in `@layer base`) — verificata, non duplicata.

### Verifiche (Edge headless + CDP, 360×740, zero dipendenze)

- **0 overflow orizzontale** su 10 route: `/`, `/login`, `/help`,
  `/reset-password`, `/agents`, `/bundles`, `/contact`, `/privacy`,
  `/chat` (reindirizza a login), `/docs` — controllati sia `scrollWidth`
  sia ogni elemento fuori viewport non clippato da ancestor.
- Pill lingua footer **44px** (`min-height: 44px`), hamburger **44×44**,
  input login/contact **16px**.
- Screenshot in `Temp/opencode/mobile-audit/` (home, login, help, footer):
  layout e colonne footer corretti a 360px.

### Restano aperti (FASE 2+)

- Modali senza `max-h`/`overflow-y` (`DemoLimitModal`,
  `SubscribePaywallModal`) → `max-h-[90dvh] overflow-y-auto`.
- Azioni hover-only residue fuori chat: `ChangelogTimeline` (copia link),
  copia negli `docs` (`DocBlockRenderer`, `DocSearchModal`).
- Riga carrello a 320px → impilare prezzo/azioni; tabelle dashboard/admin →
  card su mobile.
- **Da verificare con sessione autenticata**: header chat — `AppHeader`
  (pill carrello/notifiche/avatar) e header assoluto (gear/share/cart/bell)
  sono entrambi in cima alla stessa colonna: confermare a occhio se si
  sovrappongono. Anche i target touch di `AppHeader` non esercitabili
  senza login.

## §8 FASE 2 — modali, hover-only e tabelle (Nov 2026)

Modifiche:

- **Modali scrollabili**: `DemoLimitModal` e `SubscribePaywallModal` con
  `max-h-[90dvh] overflow-y-auto overscroll-contain` — su schermi corti il
  contenuto scorre invece di essere tagliato fuori viewport.
- **Copia link changelog visibile su touch**: `ChangelogTimeline` — il
  pulsante era `opacity-0 group-hover:opacity-100`, quindi irreperibile
  senza hover; ora è sempre visibile sotto `lg` e torna hover-only da
  `lg` in su (con `lg:focus-visible` per la tastiera).
- **Riga carrello impilata sotto `sm`**: `cart-client` — testo a tutta
  larghezza, prezzo e rimozione su una riga propria sotto; a 320px il
  contenuto non si comprime più fino a illeggibilità.
- **Storico abbonamenti a card sotto `sm`**: `dashboard/subscriptions` —
  card label-valore sotto `sm`, tabella classica `hidden sm:block` da
  `sm` in su (decisione D5 dell'audit).
- Lasciati **volontariamente** come sono: hint `#` di `DocBlockRenderer`
  e freccia di `DocSearchModal` (decorativi, non azioni) e copia codici
  dei docs (già sempre visibile).

### Verifiche (Edge headless + CDP, 360px)

- `/changelog`: pulsante copia con `opacity: 1` a 360px e click reale
  (CDP input) → icona di conferma ✓.
- Riga carrello: `flex-direction: column`, prezzo/azioni sotto il testo,
  0 overflow ✓ (residenza `localStorage["agentcloud_cart_v1"]` con slug
  reale).
- Modali a viewport corta (400px): `max-height: 360px` (= 90dvh),
  `overflow-y: auto`, `overscroll-behavior-y: contain`, contenuto
  scrollabile e dentro il viewport, 0 overflow ✓.
- **Limite**: `/cart` e le pagine dashboard sono dietro il proxy di
  autenticazione (`src/proxy.ts`): il carrello è stato esercitato con una
  pagina harness **temporanea** (poi eliminata) che renderizza il
  `CartClient` reale; lo storico abbonamenti resta verificato solo da
  typecheck/build — serve una sessione loggata per il controllo live.

### Restano aperti (FASE 3)

- Hover-only residui: `ArrowRight` in `solutions/[slug]` (solo
  `group-hover`, senza variante focus).
- Tabelle admin/generated files → card su mobile (come lo storico).
- Verifica autenticata header chat (sovrapposizione sospetta, §7).
- Hero/keyboard: riverifica focus su mobile.

## §9 FASE 3 — header chat, hover, keyboard, touch target (Nov 2026)

### Difetto confermato: due header sovrapposti in chat

L'ipotesi della §7 era **reale** (misurata con CDP, non a occhio): in chat
`AppHeader` (pill carrello/notifiche/avatar, `sticky z-40`) e l'header
assoluto della chat (`z-10`) occupavano la stessa riga — a 360px si
sovrapponevano di 173×40px, il pill "Dashboard" della chat risultava
coperto e non cliccabile e il carrello appariva due volte. Deciso con
l'utente: **un solo header in chat**.

Modifiche:

- **`AppHeader` rimossa da `ChatInterface`** (rimane in `DashboardShell`,
  che la usa già in variante dashboard). La sua riga è stata ricomposta
  nella riga della chat: ghost, gear, condivisione, carrello, notifiche,
  dashboard e — nuovo — **avatar account** (`AccountMenu` con
  `position="top-right" compactAvatar`, stato indipendente da quello della
  sidebar, entry "Impostazioni" collegata alla modale in-chat).
- **Pill Dashboard icon-only sotto `sm`**: l'etichetta testuale non starebbe
  in riga a 360px; restano `aria-label` + `title`. Il pill resta sempre
  presente ed è l'unico accesso alla dashboard dalla chat (l'avatar menu non
  ha la voce).
- **Rotella impostazioni nascosta sotto `sm`**: a 360px con messaggi la riga
  (menu + 6 controlli da 44px) non può contenere anche il gear; la stessa
  modale si apre da "Impostazioni" del menu account, quindi nessuna funzione
  va persa. Osservazione: il ghost **non** è stato nascosto sotto `sm` —
  è l'unico ingresso/uscita della modalità Fantasma (nient'altro la
  raggiunge), sarebbe diventata irraggiungibile su tutti i telefoni.
- **Padding/gap ridotti sotto `sm`**: header `px-4 → px-3`, gap tra sezioni
  e nel titolo `gap-2 → gap-1` (solo sotto `sm`): la riga a 360px con
  condivisione entra esattamente nel padding, senza tagliare l'avatar.
- **Codice morto rimosso**: `AppHeader` ignorava il prop `quickSettings`
  (variante "chat" più non esistente) — via anche
  `handleDefaultAgentChange`/`handleChatTextSizeChange` e i loro import
  (le preferenze si scrivono in `SetupPreferences`/`AgentDefaultPicker`).

### Hover-only, hero, touch target

- **`solutions/[slug]`**: freccia card agente `opacity-100` sotto `lg` e
  `lg:group-hover` + `lg:group-focus-within` da `lg` su (unico residuo
  hover-only della ricognizione; `ChangelogTimeline` era già stato sistemato
  in FASE 2, gli altri hint `#` sono decorativi).
- **Hero keyboard**: hook `useKeyboardViewport` (stesso della chat) —
  l'altezza esplicita si applica **solo** in stato chat con tastiera aperta,
  così a riposo il contenuto centrato non viene tagliato; focus autenticato
  sulla textarea → `scrollIntoView({block:"center"})` dopo 350ms, così su
  iOS il campo resta sopra la tastiera.
- **`touch-target` aggiunta** (44px sotto `lg`): GhostModeButton, share /
  cart / notifiche / pill Dashboard della chat, copia embed in
  `deploy-client`, bottone reset della hero.

### Oggetti FASE 0 ormai obsoleti (ricognizione rifatta)

- `h-screen`/`100vh` in `src`: **0 occorrenze** (migrazione a `h-dvh`
  già completa).
- Pannello `w-72` di `AppHeader`: inesistente (le preferenze sono in
  `/settings`); di fatto `AppHeader` renderizza solo carrello/notifiche.
- `DashboardShell` con doppio header: risolto (un solo `AppHeader`).
- Admin: esiste solo `/admin/carts` ed è già a card; `WaitlistCodesManager`
  è sparito.
- `text-[9px]`: 0 occorrenze; tutte le tabelle scrollano internamente
  (decisione D5 già verificata: `MarkdownText`, `PreviewPanel`,
  `GeneratedFilesPanel`, storico abbonamenti).
- Safe-area: tutti gli elementi fissi in fondo hanno
  `env(safe-area-inset-bottom)` (composer chat, footer onboarding, footer
  sito) e `layout.tsx` ha `viewportFit: "cover"`.

### Verifiche (Edge headless + CDP, verifiche reali, non dedotte)

- **Header chat a 360px, stato riposo**: AppHeader assente, sezioni
  sinistra/destra senza intersezione, 5 bottoni tutti 44×44, hit-test
  `elementFromPoint` su pill Dashboard e avatar dentro il proprio target,
  `scrollWidth = 360`, 0 overflow.
- **Stato `messages>0` (Condividi visibile)**: la chat reale è auth-only
  (`/chat` → 307 `/login`) e l'anon è gateato da `chatAccountReady`; lo
  stato è stato raggiunto in due modi: modalità Ghost (non gateata, invio
  reale con bubble) e **cookie di sessione Supabase forgiato in locale**
  (token finto mai verificato client-side, solo per la verifica). In
  entrambi: riga a 360px che finisce **esattamente** a 348px (bordo del
  padding `px-3`), 0 overflow, 0 sovrapposizione, Condividi presente e
  abilitata, target 44px.
- **Desktop 1280px**: 7 controlli (gear etichetta Dashboard visibili),
  nessuna sovrapposizione, 0 overflow.
- **Hero**: click reale CDP sulla textarea da ospite → modale "Accedi per
  continuare" aperta e focus rilasciato (percorso guest intatto).
- **solutions**: `opacity: 1` della freccia a 360px.

### Limiti noti e non verificabili qui

- **320px + messaggi (non-ghost)**: 7 controlli × 44px + gap non entrano in
  296px di contenuto — la sezione sinistra collassa e il bottone menu resta
  parzialmente coperto dal ghost (hit-test al centro del menu: passa al
  ghost). Sotto la baseline di 360px dell'audit; a 360px tutto entra.
- **Non esercitati live**: target di `AppHeader` nella dashboard e copia
  embed in `deploy-client` (aree dietro login), bottone reset della hero
  (visibile solo con messaggi, raggiungibili solo da autenticato) e la
  compensazione tastiera iOS dell'hero (stesso hook della chat, verificato
  solo a livello di codice). La pagina harness temporanea usata per queste
  verifiche è stata eliminata.
