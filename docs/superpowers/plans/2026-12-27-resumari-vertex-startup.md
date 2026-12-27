# Skill Vertex Startup e collegamento reciproco con Resumari

**Obiettivo:** le skill `persuasive-pricing` e `napoleon-hill` nel catalogo con creatore "Vertex Startup", e un
collegamento Resumari ↔ AgentCloud avviabile da entrambi i siti. Progetto approvato in chat il 2026-12-27.

**Rami:** AgentCloud `feat/resumari-vertex-startup`, Resumari `feat/agentcloud` (parte da `fix/input-chat`).

## Vincoli

- Ogni servizio consuma i propri crediti; il collegamento si revoca da entrambi i siti.
- Resumari conserva la chiave di AgentCloud solo cifrata e invia solo il testo scelto dall'utente.
- Niente SQL in produzione e niente push senza l'ok dell'utente.

## Da controllare con attenzione

- Il testo di un video è materiale non fidato: agli agenti arriva separato dalla richiesta dell'utente.
- Codice di consenso intercettato: senza `code_verifier` non vale nulla.
- Collegamento avviato da un altro utente: `state` legato a chi lo ha iniziato.
- Chiave revocata su AgentCloud: Resumari lo dice e propone di ricollegare, non dà un errore generico.
- Migration non ancora applicata: i collegamenti MCP di oggi continuano a funzionare.

## 1. Skill (AgentCloud)

- `src/lib/skills/bodies.ts`: `SKILL_BODIES: Record<string, string>`, corpo completo delle due SKILL.md. Modulo a parte
  perché il catalogo viene serializzato verso il browser.
- `catalog.ts`: campo `author?: string` in `SkillPlugin`, plugin `vertex-startup`.
- `runtime.ts` e `zip.ts` usano `SKILL_BODIES[slug]` quando c'è; lo zip dichiara `author`.
- Testi en/es/de/fr, `createdBy` nel dizionario in tutte le lingue, autore in scheda, pagina plugin e pagina skill.
- `supabase/seed-skills-vertex-startup.sql`.

## 2. AgentCloud usa Resumari

- AgentCloud: voce `resumari` in `MCP_REGISTRY`, logo.
- Resumari: callback di AgentCloud fra quelli noti; tabella `mcp_grants` (una riga per app collegata) con refresh token
  a rotazione salvato come hash; `POST /api/mcp/oauth/revoke`; `GET|DELETE /api/mcp/grants` per l'elenco e la revoca.

## 3. Resumari usa AgentCloud

- AgentCloud: pagina `/connect/resumari` (consenso), `POST /api/connect/authorize` (sessione, stessa origine) che firma un
  codice di 120 s, `POST|DELETE /api/connect/token` che scambia il codice (PKCE S256) con una chiave `ack_…` e la revoca,
  `GET /api/v1/agents` con gli agenti usabili.
- Resumari: `src/lib/agentcloud.ts`, tabella `agentcloud_connections`, route `/api/agentcloud` (stato, scollega),
  `/connect`, `/callback`, `/run`; sezione in Impostazioni e pulsante "Passa a un agente" sotto le risposte.

## Verifica

Test, typecheck, lint e build nei due progetti; poi prova nel browser in locale dei due sensi.
