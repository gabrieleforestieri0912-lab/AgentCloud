# Regole operative permanenti — AgentCloud

Valgono per ogni sessione di lavoro in questo repository. Sono qui perché
opencode le carica a ogni avvio (vedi `opencode.json` → `instructions`).

---

## 1. Dopo ogni modifica, salva su GitHub

A fine blocco di lavoro — non dopo ogni singolo file — committa e spingi.

**Tutto va su `main`, sempre.** Non si committa su branch di lavoro e non si
lasciano modifiche su branch: se il checkout è su un altro branch, si torna
su `main` *prima* di iniziare a lavorare. I branch di feature esistenti
restano solo come riferimenti; non vanno usati come destinazione di lavoro.
Se un deploy non esce, la prima cosa da controllare è che il commit sia su
`main`: la produzione esce da lì.

1. `git status` e `git diff` **prima** di committare: guarda cosa stai per
   includere.
2. `git add` dei file intenzionali, per nome. **Non** usare `git add -A` né
   `git commit -a`: la working tree contiene `.env`, `.next` e artefatti di
   build che non devono finire in un commit.
3. `git commit` con un messaggio che spiega il **perché**, non il **cosa**. Il
   repo usa `type(scope): cosa` → `feat(chat): …`, `fix(woocommerce): …`.
   Se le modifiche sono indipendenti, fai più commit: un commit = un concetto.
4. `git push` su `main`.

Vincoli:

- **Mai segreti.** `.env` e `.env.local` sono già in `.gitignore`: va rispettato,
  non aggirato. Se un file tracciato contiene una chiave o un token, non
  pusharlo e segnalalo.
- **Non toccare gli stash dell'utente.** `git stash list` può contenere lavoro in
  corso che non è tuo: non lo applichi, non lo droppi, non lo committi.
- **Niente force-push.** Se serve davvero, chiedi prima.

---

## 1-bis. La produzione è su Vercel; le configurazioni Cloudflare si conservano

Il progetto **ha rimigrato su Vercel**: la produzione gira lì, non più su
Cloudflare Workers. Da qui tre regole permanenti:

1. **Ogni variabile d'ambiente va salvata anche su Vercel.** Quando aggiungi
   o modifichi una variabile (in `.env`/`.env.local`, in un nuovo file di codice
   o in `docs/PROJECT.md` → Environment Variables), la rispecchi in Vercel
   (dashboard o `vercel env add <nome> production`): un env var che esiste solo
   in locale è un deploy che parte ma non funziona — l'environment vero della
   produzione è quello di Vercel, non `.env`.
2. **Le configurazioni Cloudflare NON si eliminano.** `wrangler.jsonc`,
   `open-next.config.ts`, `scripts/safe-deploy.mjs`, `scripts/check-cloudflare.mjs`,
   `wrangler` tra le devDependencies e i contenuti di `docs/DEPLOY.md` restano
   intatti anche se la produzione è su Vercel: potrebbe tornarci in futuro.
   Non rimuoverle, non "pulirle", non riscriverle come se fossero obsolete.
3. **Deploy destinazione: Vercel.** Gli script `deploy` e `deploy:publish` in
   `package.json` puntano ancora a Cloudflare (volontariamente): non si
   commettano su `main` manutenzioni pensate solo per Cloudflare, e un deploy
   di produzione va fatto con il canale Vercel (dashboard o `vercel` CLI).
   Se serve introdurre uno script deploy Vercel, si aggiunge *di fianco*, non
   al posto di quello esistente.

---

## 2. I test che crei vengono eliminati quando passano

I test in questo repository sono uno strumento di verifica usa-e-getta, non un
deliverable.

1. Scrivi il file di test ed eseguilo.
2. Se **passa**: eliminalo prima di committare. Ha fatto il suo lavoro.
3. Se **fallisce**: **non** eliminarlo. Il fallimento è un bug reale, e si
   corregge nel codice di produzione — non rilassando l'asserzione. Correggi,
   rilancia finché passa, poi elimini il test come sopra.

La regola vale solo per i file che **crei tu**: non per test già presenti nel
repository.

### Cosa segue da questa regola

Un test eliminato non protegge da regressioni: da domani non presidia più
quel comportamento. La verifica permanente è quindi tutta qui:

- `npm run typecheck`
- `npm run lint`
- `npm run build`

E per il codice che gira davvero, esercizio manuale: partire il server e
provare il percorso. Un "il test passava" non basta come evidenza — il test
appena eliminato non controllerà più nulla domani.

---

## 3. Prima di dichiarare finito un lavoro

**Una modifica non è conclusa quando è scritta: è conclusa quando è stata
provata e funziona correttamente.** Il codice che compila non è una prova di
funzionamento, è il minimo. Se non riesci a verificare il comportamento, il
lavoro non è finito: dillo apertamente invece di presentarlo come
concluso.

Prima di dire "fatto" devi avere questa evidenza:

- typecheck pulito
- lint senza errori nuovi (i warning preesistenti non sono un blocco)
- build che compila
- **il comportamento nuovo è stato provato** (vedi sotto)
- i file di test che hai creato per la verifica sono eliminati

### Cosa significa "provato", per tipo di modifica

| Modifica | Prova minima |
|----------|--------------|
| UI / layout | pagina renderizzata davvero (build locale o produzione) e comportamento controllato: niente doppia scrollbar, niente layout rotto, testo presente |
| Route / API | chiamata HTTP reale alla route, con status e body attesi — non "il file esiste" |
| Integrazione esterna | chiamata vera al provider, o almeno al suo handler con i dati del caso |
| Tool / prompt | invocazione reale del tool e verifica di ciò che il modello ne ricava |
| Script / migrazione | esecuzione dello script e verifica dell'effetto sui dati |

### Regole di verifica

- **Prova il percorso vero**, non un mock: se la modifica sta in un form →
  invia il form; se sta in una fetch → guarda la risposta; se sta in un tool →
  chiamalo e leggi cosa torna.
- **Il caso di errore è metà del lavoro**: una funzione che regge solo quando
  tutto va bene non è verificata. Prova anche l'errore (input invalido,
  timeout, risorsa non raggiungibile) e verifica che il fallimento venga
  **detto**, non nascosto e non inventato.
- **Non rilassare l'asserzione per farla passare**: se la verifica fallisce,
  il bug è nel codice di produzione.
- **Leggi il risultato, non solo il codice di uscita**: uno script che esce 0
  ma non ha fatto nulla è una verifica mancata.
- **Ciò che non puoi provare qui** (login interattivo, dashboard esterna,
  store reale, click dentro un admin) va detto nell'atto finale: elenca cosa
  hai potuto verificare e cosa resta all'utente. Non presentare come
  verificato ciò che hai solo dedotto.

---

## 4. Il changelog pubblico ha regole sue

**Non aggiornare il changelog senza prima leggere `docs/CHANGELOG_RULES.md`.**
Lì regole sono definitive: il test (l'utente se ne accorge? può fare
qualcosa di nuovo? lo citerebbe a un collega?), le esclusioni, il formato, il
limite di 7 punti per voce e il processo di approvazione.

In breve:

- **Quando**: solo a fine lavoro (chiusura di fase o di PR), mai a ogni commit.
- **Prima di scrivere**: mostra le modifiche candidate divise in
  `CANDIDATE CHANGES` (Includere / Escluse, con la risposta al test) e
  **attendi la conferma esplicita**. Nessuna voce viene scritta senza.
- **Dove**: `src/content/changelog/entries.ts`, inserendo la voce **in cima**
  all'array `CHANGELOG_ENTRIES` (più recente prima), rispettando il tipo
  `ChangelogEntry` di `src/lib/changelog.ts`.
- **Lingua**: le voci pubbliche sono in inglese, come il resto del sito.
- **Cosa entra**: nuove funzionalità, integrazioni, piani/prezzi/limiti,
  miglioramenti percepibili, bug reali risolti, sicurezza e privacy, e
  funzioni `Coming soon` che diventano disponibili.
- **Cosa NON entra**: colori, raggi, dimensioni, spaziature, icone, stile dei
  pulsanti, sfondi e decorazioni; refactor; rinomine; dipendenze senza effetto
  visibile; test, CI, configurazione, tipi; fix di errori invisibili agli
  utenti.
- **Niente tecnicismi**: nessun nome di file, componente, libreria, tabella o
  comando; nessun dettaglio di sicurezza sfruttabile. Si descrive il
  beneficio, non l'implementazione.
