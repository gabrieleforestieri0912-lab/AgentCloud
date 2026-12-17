# Command Center: architettura, dati e piano di rilascio

Riprogettazione di AgentCloud attorno ai **Progetti**: ogni business o store ha
il suo brand kit, le sue integrazioni, il suo team di agenti specializzati e una
dashboard operativa (Command Center) con attività in tempo reale, posta degli
agenti con coda di approvazione e calendario delle azioni programmate.

Decisioni prese con il founder (16/12/2026):

| Tema | Decisione |
| --- | --- |
| Dati | Reali dove il backend esiste già (approvazioni, pianificazioni, esecuzioni); mock per le parti nuove finché non vengono collegate, fase per fase |
| Progetti | Separazione reale: tabella `projects`, `project_id` sulle tabelle operative, dati esistenti spostati in un "Progetto principale" per utente |
| Web Builder | Genera davvero il sito (AI), anteprima in app, modifiche via chat, export HTML. Dominio personalizzato in una fase successiva |
| Rilascio | Su `main` a fasi, dietro un flag di anteprima finché non si apre a tutti |
| Hero | Il brief del visitatore si conserva, si passa alla registrazione, poi il progetto nasce con quel brief |
| Approva e invia | Invio reale tramite la casella collegata, usando le approvazioni esistenti (avviso prima di attivarlo) |
| Video "Come funziona" | Registrati dal nuovo Command Center in tema chiaro |
| Lingue | Tutte le 15 lingue del sito |
| Tema | Chiaro ovunque per default; in app l'utente può scegliere lo scuro |
| Crediti | Un solo saldo per account; ogni consumo è attribuito a un progetto |
| Pagine esistenti | Restano, come sezioni del progetto selezionato |

---

## 1. Architettura informativa

### Sito pubblico

```
/                         Home
  Hero: "Modalità Crea"   Command Input + "Sorprendimi" + esempi
                          Anteprima del team: mentre scrivi si accendono gli
                          agenti che prenderebbero in carico il progetto
                          (regole sulle parole chiave, nessuna chiamata AI)
  Invio                   → brief salvato (sessionStorage + ?brief=)
                          → /signup (o /login) → /dashboard/new?brief=…
/agents                   Marketplace, con il nuovo Web & Store Architect
/login, /signup           invariati nel flusso, ricevono e passano ?brief
```

### Area riservata

```
/dashboard                → redirect al progetto attivo (ultimo usato)
/dashboard/new            Crea progetto: brief → nome, brand kit proposto,
                          team di agenti proposto, integrazioni da collegare
/dashboard/p/[projectId]/
  overview                Panoramica: metriche + Live Activity Feed
  inbox                   Posta degli agenti + coda "Chiedi prima"
  calendar                Calendario azioni programmate (giorno/settimana/mese)
  site                    Web & Store Architect: anteprima, chat, versioni
  agents                  Team del progetto: stato, autonomia, istruzioni
  brand                   Brand kit (oggi "Brain")
  integrations            Integrazioni del progetto (oggi Connessioni/App/Integrazioni)
  runs                    Esecuzioni (log tecnico completo)
  costs                   Consumi crediti del progetto
/dashboard/subscriptions  Abbonamento (livello account)
/settings, /account       Impostazioni e account (livello account)
```

Le route attuali (`/dashboard/approvals`, `/dashboard/schedules`, `/dashboard/brain`…)
restano valide e reindirizzano alla sezione equivalente del progetto attivo.

### Struttura della dashboard

Niente sidebar: le sezioni stanno in un **dock in basso**, come il Dock del Mac
(piastrelle colorate che si ingrandiscono al passaggio del mouse, separatori tra
i gruppi, punto sotto la sezione aperta, badge sulle code). Il selettore progetti
sta nell'intestazione. Stesso componente (`components/Dock.tsx`) per la dashboard
attuale e per il Command Center.

```
┌──────────────────────────────────────────────────────────────┐
│ AgentCloud / [Caffè Monte ▾] / Panoramica                    │
│ ┌────────┬────────┬────────┬────────┐                        │
│ │Carrelli│Ticket  │Ore     │Da      │                        │
│ └────────┴────────┴────────┴────────┘                        │
│ ┌ Visitatori ─────────────────────── globo ┐                 │
│ Attività in tempo reale          Team                        │
│                                                              │
│   [▦][✉3][▤] | [◎][◍][☺][✎] | [∿][¤] | [+]   ← dock          │
└──────────────────────────────────────────────────────────────┘
```

Su mobile il dock scorre in orizzontale, senza ingrandimento.

### Visite dei siti

I siti pubblicati dalla pagina Crea (`published_sites`) contano le visite vere:
ogni pagina servita porta in fondo un piccolo script che manda `POST /_ac/visit`
al dominio del sito; il proxy lo gira a `/api/sites/serve/[slug]` (POST), che
scrive in `site_visits` (schema in `supabase/schema-site-visits.sql`). Niente
cookie né IP salvati: il visitatore è un hash giornaliero di IP + user agent +
sito + data + sale (`SITE_VISITS_SALT`, se manca la chiave service-role). Paese,
città e coordinate arrivano dagli header di geolocalizzazione di Vercel; bot e
anteprime dei link sono scartati. `/api/sites/analytics?period=7|30` aggrega per
l'utente (`lib/site-visits.ts`); la dashboard mostra la card in home e la pagina
`/dashboard/visitors`. Il Command Center usa gli stessi pannelli
(`components/visitors/`) con dati dimostrativi.

### Stati degli agenti (badge, ovunque uguali)

| Stato | Significato |
| --- | --- |
| Attivo | Sta lavorando o è pronto ad agire |
| In attesa di approvazione | Ha almeno una bozza ferma nella coda "Chiedi prima" |
| Programmato | Ha azioni future a calendario e nessuna in corso |
| In pausa | Fermato dall'utente |
| Errore | Ultima esecuzione fallita: serve un intervento |

Autonomia per agente: **Chiedi prima** (oggi livello L1) o **Autopilot** (L3),
sopra la tabella `agent_autonomy` esistente.

---

## 2. Schema dei dati

Convenzioni esistenti mantenute: `tenant_id text` = id utente, `uuid` come chiavi,
RLS per tenant su ogni tabella, timestamp `timestamptz`.

### Nuove tabelle

```sql
-- Un business/store dell'utente.
projects (
  id           uuid pk,
  tenant_id    text not null,
  name         text not null,                -- "Caffè Artigianale"
  slug         text not null,                -- unique (tenant_id, slug)
  brief        text,                         -- il prompt di partenza
  logo_url     text,
  status       text default 'active',        -- active | archived
  is_default   boolean default false,        -- il "Progetto principale"
  created_at, updated_at
)

-- Team di agenti del progetto (l'attivazione/abbonamento resta in user_agents).
project_agents (
  project_id   uuid fk projects,
  agent_slug   text,
  status       text default 'active',        -- active | paused
  instructions text default '',              -- istruzioni specifiche del progetto
  added_at     timestamptz,
  primary key (project_id, agent_slug)
)

-- Posta degli agenti verso il founder.
agent_messages (
  id           uuid pk,
  tenant_id    text, project_id uuid fk,
  agent_slug   text,
  kind         text,                         -- report | alert | question | draft
  subject      text, body text,              -- markdown
  approval_id  uuid fk agent_approvals null, -- per kind = draft: l'azione da approvare
  read_at, archived_at, created_at
)

-- Azioni singole a calendario (es. follow-up carrello dopo 24h).
-- Le ricorrenze restano in agent_schedules (cron) e il calendario le espande.
scheduled_actions (
  id           uuid pk,
  tenant_id    text, project_id uuid fk,
  agent_slug   text,
  title        text, instructions text,
  run_at       timestamptz,
  status       text,                         -- scheduled | paused | done | cancelled | failed
  schedule_id  uuid fk agent_schedules null, -- se nasce da una ricorrenza
  payload      jsonb,
  created_at, updated_at
)

-- Registro attività per il feed in tempo reale (Supabase Realtime).
activity_events (
  id           uuid pk,
  tenant_id    text, project_id uuid fk,
  agent_slug   text,
  kind         text,                         -- cart_detected, site_updated, ticket_resolved…
  status       text,                         -- running | done | waiting_approval | failed
  message_key  text, params jsonb,           -- testo tradotto lato client
  ref_type     text, ref_id text,            -- run, approval, message, site_version…
  created_at
)

-- Web & Store Architect.
sites (
  id, tenant_id, project_id uuid fk,
  name, status,                              -- draft | published
  current_version_id uuid,
  custom_domain text null, published_url text null,
  created_at, updated_at
)
site_versions (
  id, site_id fk,
  spec jsonb,                                -- pagine e sezioni (vedi sotto)
  prompt text,                               -- richiesta che l'ha generata
  created_at
)
```

### Tabelle esistenti che ricevono `project_id`

`agent_runs`, `agent_approvals`, `agent_schedules`, `agent_notifications`,
`tenant_integrations` (unique diventa `tenant_id, project_id, provider`),
conversazioni della chat. `business_brains` e `credit_ledger` hanno già
`project_id` (testo): passano a riferire `projects.id`.

Migrazione: per ogni utente si crea un progetto `is_default` e i record esistenti
ricevono il suo id. `project_id` resta nullable finché tutte le API non lo
scrivono, poi diventa `not null`.

### Metriche della panoramica

Calcolate dai dati, non salvate: carrelli recuperati (eventi `cart_recovered` e
valore), ticket risolti, ore risparmiate (stima per tipo di azione, tabella di
coefficienti nel codice), approvazioni in attesa (`agent_approvals.stato = 'pending'`).

### Web Builder: perché `spec` e non HTML libero

L'AI non scrive HTML da zero: compone il sito da una **libreria di sezioni curate**
(hero, benefici, prova sociale, griglia prodotti, scheda prodotto, FAQ, raccolta
contatti, CTA, footer), ognuna con varianti di layout, e ne scrive i testi sul
target del progetto. Il tema viene dal brand kit (palette, tipografia, tono).
Così ogni sito parte da un livello di qualità garantito, le modifiche via chat
("più minimal, aggiungi le recensioni") toccano la spec e non rompono il layout,
e l'export produce HTML statico pulito. Il modulo contatti scrive nel progetto e
avvisa gli altri agenti; carrello e checkout passano da Shopify/WooCommerce o da
un link di pagamento.

---

## 3. Fasi di rilascio

| Fase | Contenuto | Tocca il database | Visibile a |
| --- | --- | --- | --- |
| 0 | Tema chiaro di default | No | Tutti (fatto) |
| 1 | Hero "Modalità Crea" + Command Center completo con dati mock: progetti, panoramica e feed, inbox con approvazioni, calendario, Web Builder (anteprima e chat simulate) | No | Flag di anteprima |
| 2 | Tabella progetti, `project_id`, migrazione al "Progetto principale"; Command Center collegato ai dati reali esistenti (approvazioni, pianificazioni, esecuzioni) | Sì, script SQL | Flag |
| 3 | Inbox reale (`agent_messages`), "Approva e invia" con invio reale | Sì | Flag, poi tutti |
| 4 | Web & Store Architect reale: generazione, iterazione via chat, export | Sì | Flag, poi tutti |
| 5 | Video "Come funziona" registrati dal Command Center chiaro; apertura a tutti | No | Tutti |
| 6 | Pubblicazione su dominio personalizzato | Sì + infrastruttura | Tutti |

Ogni fase esce nelle 15 lingue. Prima di ogni push che richiede SQL, nuove
variabili d'ambiente o invii verso utenti reali, il founder viene avvisato.

### Flag di anteprima

Cookie `agentcloud_preview=command-center`, impostato visitando
`/preview/command-center` e tolto con `/preview/off`. Senza il cookie la home
e la dashboard restano quelle attuali.

---

## 4. Direzione visiva

Coerente con AgentCloud in tema chiaro: stessi token (`--surface`, `--ink`,
`brand-*`), stesso font di sistema, stesse icone Lucide.

- **Colori**: bianco `#ffffff` e grigio carta `#f6f8fb` per le superfici,
  inchiostro `#111111`, testo secondario `#4a4a4a`, blu brand `#2f6be0` (`brand-500`) solo
  per azioni e selezione. Stati: verde `#16a34a` attivo, ambra `#b45309` in
  attesa di approvazione, indaco `#4f46e5` programmato, grigio pausa, rosso errore.
- **Tipografia**: font di sistema del sito; numeri tabellari per orari e
  metriche; gerarchia per peso e dimensione, niente maiuscoletto né etichette
  sopra ogni blocco.
- **Il punto forte**: il Live Activity Feed è la spina dorsale della panoramica,
  un nastro verticale con orario, agente e azione; le voci nuove entrano in
  cima, quelle in corso mostrano lo stato che avanza. Tutto il resto è quieto.
- **Movimento**: solo dove risponde a un'azione (approvi → la bozza esce dalla
  coda; trascini un evento → si sposta) e nel feed per le voci nuove. Rispetta
  "riduci movimento".
- **Hero**: il Command Input è la hero. Mentre scrivi, sotto l'input si
  accendono gli agenti del team che prenderebbero in carico il progetto.
