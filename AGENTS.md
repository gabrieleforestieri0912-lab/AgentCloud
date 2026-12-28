<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Changelog pubblico

Non aggiornare il changelog senza prima leggere `docs/CHANGELOG_RULES.md`.
Prima di scrivere, mostra le modifiche candidate divise in Includere/Escluse
con motivazione e attendi conferma. Le voci pubbliche sono in inglese e
parlano agli utenti, non al team: niente nomi di file, componenti o stile.

## Git e deploy

Il deploy di produzione su Vercel parte da `main`: a fine lavoro le modifiche
vanno portate su `main` e pushate, non lasciate su un branch. Prima del push:
typecheck, lint, test e build verdi. Se il lavoro richiede script SQL su
Supabase, nuove variabili d'ambiente o attiva invii verso utenti reali (email,
notifiche), dillo all'utente prima del push: il deploy è immediato.

Il sito in produzione sta sul team Vercel `vertex-9`, progetto `agentcloud`
(dal 28/12/2026): le variabili d'ambiente si leggono e si salvano lì. Il
vecchio team `vertex-782b` è bloccato e non serve più il dominio. Se il
connettore Vercel mostra un altro team, fermati e chiedi all'utente di
ricollegarlo.
