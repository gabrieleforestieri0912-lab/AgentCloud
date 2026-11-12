# Regole del changelog pubblico

Documento interno. Vale per il changelog pubblico di AgentCloud (`/changelog`
e il feed RSS) e per ogni voce che finisce in
`src/content/changelog/entries.ts`.

Il changelog è per le **persone che usano il prodotto**. Non è una copia del
`git log`, non è un diario di bordo e non è un elenco di task.

---

## 1. Il test

Una modifica entra nel changelog **solo se almeno una** di queste è vera:

1. Un utente **se ne accorge** o può **fare qualcosa di nuovo**.
2. Cambia **ciò che il prodotto fa o promette** (funzioni, integrazioni, piani,
   prezzi, limiti, sicurezza, correzione di un bug reale).
3. Un utente la **citerebbe a un collega o al supporto**.

Se la risposta è "no" a tutte e tre, la modifica non entra.

### Esclude sempre

Colori, raggi, dimensioni, spaziature, allineamenti, icone, stile dei
pulsanti, sfondi e decorazioni; refactor; rinomine di file o variabili;
aggiornamenti di dipendenze senza effetto visibile; test, CI, configurazione,
tipi; copy interno; correzioni di errori che gli utenti non vedevano;
commit di merge o lavoro in corso.

### Entra sempre

Nuovo agente, nuova integrazione, nuova funzione; cambi di piani, prezzi e
limiti; miglioramenti percepibili (più veloce, flusso nuovo, meno sbattimento);
bug reali risolti; sicurezza e privacy; funzioni `Coming soon` che diventano
disponibili.

### Eccezione sui pulsanti

Una modifica a un pulsante entra **solo** se cambia ciò che l'utente può fare,
descritta come beneficio. Mai descritta come implementazione.

- ✅ *"Connect your Shopify store in two taps from your phone."*
- ❌ *"Updated the Start free button padding and border radius."*

---

## 2. Formato

- **Una voce per release**: data + titolo che dice il beneficio. Più release
  nello stesso giorno si accorpano in una voce sola (si tiene la data più
  recente).
- **Lingua**: le voci pubbliche sono in **inglese**, come tutto il sito.
- **Tag ammessi**: `New`, `Improved`, `Fixed`, `Security`, `Coming soon`.
- **Massimo 7 punti** per voce. Se i punti sono di più, si accorpano quelli
  simili: sette righe utili battono quindici righe inutili.
- **UI minori escluse**. Al massimo **una sola riga generica** per release
  (es. *"Interface polish across the dashboard"*) e solo se la release non ha
  altro da dire.
- **Niente nomi di file, componenti, librerie, tabelle, endpoint o
  comandi.** Niente dettagli di sicurezza sfruttabili: si dice che il rischio
  è chiuso, non come.
- **Stile**: frasi brevi, linguaggio da utente, verbi concreti. Il titolo dice
  il beneficio, non il tema tecnico.

---

## 3. Processo

Il changelog si aggiorna **a fine lavoro** (chiusura di una fase o di una
PR), **mai a ogni commit**.

Prima di toccare `src/content/changelog/entries.ts`, l'agente produce questo
blocco e **si ferma**:

```
CANDIDATE CHANGES
Includere:
- <modifica in linguaggio da utente> — tag: <New|Improved|Fixed|Security|Coming soon> — motivo: <risposta al test>
Escluse:
- <modifica> — motivo: <perché non passa il test>
```

Solo dopo la conferma esplicita la voce viene scritta.

**Nessuna voce viene scritta senza conferma.** La stessa regola vale per le
voci nuove e per le modifiche a voci esistenti.

Una modifica che riguarda **più di una voce** (per esempio un rilascio che
tocca tre parti del prodotto) si propone come **una sola voce per release**:
i punti si raggruppano per tag dentro la voce, non si aprono tre voci.

---

## 4. Controllo automatico (solo sviluppo)

`src/lib/changelog.ts` espone una validazione che, **solo in sviluppo**,
emette un `console.warn` quando una voce:

- supera i 7 punti (`CHANGELOG_MAX_CHANGES`);
- contiene termini tecnici (*component, props, refactor, padding, margin,
  border radius, dependency, bump, lint, typescript, hook, state*);
- contiene nomi di file con estensione (`.ts`, `.tsx`, `.css`, `.json`, …).

Il controllo guarda **titolo, riassunto e ogni punto** della voce. La pagina
`/changelog` lo chiama a ogni render in sviluppo, quindi l'avviso compare
nella console del server mentre si scrive.

Il controllo **non blocca la build**: è un segnale, non un gate.

---

## 5. Percorsi (verificati)

| Cosa | Percorso |
|---|---|
| Voci | `src/content/changelog/entries.ts` |
| Tipi e validazione | `src/lib/changelog.ts` |
| Pagina | `src/app/changelog/page.tsx` |
| Timeline (filtri per tag, ancore) | `src/components/changelog/ChangelogTimeline.tsx` |
| Feed RSS | `src/app/changelog/rss.xml/route.ts` |

La pagina e il feed leggono la stessa costante `CHANGELOG_ENTRIES`: ogni
voce aggiunta o rimossa si vede in entrambi, e l'ancora di una voce è il suo
campo `id`.

---

## 6. Decisioni aperte (valori di default in vigore)

| # | Decisione | Valore |
|---|---|---|
| D1 | Dove stanno le regole | `docs/CHANGELOG_RULES.md` (questo file) + rinvio in `AGENTS.md` e in `.opencode/rules.md` |
| D2 | Granularità | una voce per release, raggruppata per tag |
| D3 | Tag ammessi | `New`, `Improved`, `Fixed`, `Security`, `Coming soon` |
| D4 | Massimo punti per voce | 7 (oltre, si accorpa) |
| D5 | Modifiche UI minori | escluse; al massimo una riga generica per release |
| D6 | Quando si aggiorna | solo a fine lavoro, mai a ogni commit |
| D7 | Controllo automatico | avviso in sviluppo, non blocca la build |

---

## 7. Esempi

**Buoni**

- *"Agents now ask for your approval before issuing refunds."*
- *"Fixed an issue where order updates could appear twice."*
- *"Ten more languages across the platform, with Arabic right to left."*
- *"Compare plans and upgrade without leaving the app."*

**Cattivi**

- *"Updated ConnectButton padding and border radius."*
- *"Refactored the pricing component and bumped dependencies."*
- *"Changed the color of the Start free button."*
- *"The database trigger now runs as security definer with search_path = public."*
