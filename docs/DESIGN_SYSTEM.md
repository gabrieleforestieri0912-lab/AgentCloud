# Design system

AgentCloud non usa una libreria di componenti esterna: il sistema vive in due
punti, e ogni pagina deve attingere da lì invece di introdurre valori nuovi.

## 1. Token

Tutti i token sono custom properties definite in `src/app/globals.css`.

| Gruppo | Esempi | Uso |
| --- | --- | --- |
| Superfici | `--surface`, `--surface-raised`, `--surface-sunken`, `--surface-glass-*`, `--surface-veil-*` | Sfondi di pagina, card, pannelli e overlay. |
| Testo | `--ink`, `--ink-emphasis`, `--ink-quiet`, `--ink-muted`, `--ink-faint` | Gerarchia del testo. Non usare `text-neutral-*` per il testo corrente. |
| Bordi | `--line`, `--line-hair`, `--line-soft`, `--line-strong` | Hairline, card, divisori. |
| Brand | `--color-brand-*` (scala azzurra) + `brand-*` di Tailwind | CTA, link, stati attivi. |
| Layout | `--container-page`, `--container-wide`, `--container-narrow` | Larghezza massima dei contenitori. |
| Movimento | `src/lib/motion.ts` (`reveal`, durate condivise) | Entrate e transizioni; rispettare `prefers-reduced-motion`. |

Regole:

- Niente colori esadecimali o `rgb()` sparsi nei componenti: se manca un
  token, si aggiunge in `globals.css` con un nome semantico.
- Le utility semantiche (`surface-raised`, `surface-tint`, `border-line-hair`,
  `text-[var(--ink-muted)]`) sono preferite alle classi neutre di Tailwind.
- Il tema chiaro si ottiene ridefinendo i token sotto `html.light`; i
  componenti non contengono varianti di tema.

## 2. Componenti condivisi

- `src/components/ui/Button.tsx` — CTA e azioni.
- `src/components/ui/Card.tsx` — contenitore con bordo e superficie.
- `src/components/ui/PageTitle.tsx` — titolo di pagina con la scala tipografica
  del sito.
- `src/components/decor.tsx` — sfondi, grana, connettori e altri elementi
  decorativi (sempre `aria-hidden`).
- Bottoni pieni: classe `o3d-button` (include il bersaglio minimo di 44px).

## 3. Accessibilità

- Bersaglio minimo: 44px per i controlli primari, 24px per i link testuali.
- Ogni icona decorativa è `aria-hidden`; le icone cliccabili hanno
  `aria-label` o testo visibile.
- Focus visibile su tutti gli elementi interattivi (`focus-visible:ring-*`).
- I testi secondari usano i token `--ink-*`, verificati per contrasto sul tema
  scuro e chiaro.

## 4. Come aggiungere una sezione

1. Usa i token esistenti, non nuovi colori.
2. Riusa `Button`, `Card`, `PageTitle` e `reveal` invece di reinventarli.
3. Verifica a 375px e 1440px, in tema scuro e chiaro.
4. Esegui `npm run typecheck`, `npm run lint`, `npm run build` e la verifica
   manuale del percorso.
