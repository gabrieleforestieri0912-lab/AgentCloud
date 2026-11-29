# Modello di minaccia — superfici AI (AgentCloud)

Documento di lavoro della FASE 4 dell'audit. Descrive le superfici in cui un
input utente (o un dato controllato dall'utente) raggiunge un LLM o ne
influenza l'output, e lo stato delle mitigazioni. Serve da base per la FASE 5
(hardening).

Non descrive minacce infrastrutturali (RLS, header, CSRF) — coperte
altrove.

## 1. Superfici di ingresso al modello

| # | Ingresso | File | Autenticazione | Input che raggiunge l'LLM | Limite / quota |
|---|---|---|---|---|---|
| 1 | Chat web | `src/app/api/chat/route.ts` | sessione Supabase o anteprima pubblica agente | `conversationMessages` (messaggi user) + history | rate limit `agent-{id}-tenant` da manifest (per tenant) |
| 2 | Agent run (UI) | `src/app/api/agent/run/route.ts` | sessione | prompt + parametri agente | guardrail policy del manifest |
| 3 | API esterna | `src/app/api/v1/run/route.ts` | API key `ack_…`/`act_…` (header Bearer) | prompt + agentId | per-key / per-tenant quota |
| 4 | Worker background | `src/lib/agents/background/runner.ts` | interno (cron/worker) | job payload | nessun input utente diretto (solo dati già persistiti) |
| 5 | Tool call | `src/lib/agents/tools.ts` (`executeTool`) | contesto del run | input JSON dei tool | audit + injection guard |

## 2. Composizione del system prompt

- `src/app/api/chat/route.ts` ~L326–344: base `buildAgentSystemPrompt` (da `AGENT_RUNTIME[agentId].systemPrompt`)
  oppure `buildPlatformSystemPrompt(replyLocale)` (prompt di piattaforma, localizzato).
- Al prompt base vengono accodati, per concatenazione di stringhe:
  - `connectGuidanceChat` (direttive condivise)
  - `EXAMPLE_LINKS_DIRECTIVE`, `LINK_ANALYSIS_DIRECTIVE`, `STUDY_DIRECTIVE`
  - contesto RAG: `systemPrompt = `${systemPrompt}\n\n${formatRagContext(hits)}`` (L367), poi citation instruction (L368–369)
  - repository context: `systemPrompt = `${systemPrompt}\n\n${repoContext}`` (L385, da `buildGithubRepoContext(repoRef)`)
- `src/lib/agents/system-prompt.ts`: direttive condivise (connect guidance, blocchi fenced, identità AgentCloud, regola di consegna).
- `src/lib/agents/platform-context.ts`: prompt di piattaforma (elenchi, prezzi, regole).
- `src/lib/agents/registry.ts`: definizioni degli agenti (systemPrompt per agente).

**Rischio**: il testo utente (messaggi chat) non è mai interpolato nel system prompt direttamente, ma il contesto RAG e il repo context sono concatenati come stringhe libere. Il delimitatore tra "istruzioni" e "dati" è solo un `\n\n`; non ci sono marcatori strutturali (`<data>`, CDATA o delimitatori JSON) che impediscano al contenuto dei documenti di essere letto come istruzioni. Questo è il vettore principale di prompt injection indiretta.

## 3. Prompt injection — detection

- Funzione: `src/lib/security.ts:164` `detectPromptInjection(text)` — euristico su pattern italiani/inglesi
  (ignore/disregard instructions, role change, system prompt disclosure, escape token, jailbreak). Soglia di lunghezza: `MAX_INPUT_JSON_LENGTH = 50_000`.
- Call site: solo `src/lib/agents/tools.ts:1528`, su `JSON.stringify(input)` del tool call. **Non** viene chiamata sui messaggi chat né sui documenti RAG.
- Comportamento: blocca il tool e registra `prompt_injection_attempt` nell'audit log; fail-open in caso di errore interno.
- `src/lib/forms-security.ts` usa la stessa funzione per input form (out of scope qui).

**Gap**: nessuna detection sui messaggi utente in ingresso (`/api/chat`, `/api/agent/run`, `/api/v1/run`) né sul contenuto RAG. La detection è euristica e facilmente eludibile (parafraSI, base64, lingue non coperte).

## 4. Isolamento dei documenti RAG

- `src/app/api/chat/route.ts` ~L358–360: `retrieveWithStore(getRagStore(), { tenantId: effectiveTenant, agentId, query, topK: 5, minSimilarity: 0.1 })`.
- Isolamento per `tenantId` + `agentId`: la query filtra per entrambi. Da verificare (FASE 5) che il retrieval non possa bypassare il filtro tramite parametri controllati dall'utente (es. `agentId` derivato da manifest, non dall'utente — OK).
- Inserimento documenti: da verificare chi può scrivere in `documents`/`document_chunks` e se esistono check di tenant sul write path. (Non ispezionato in questa fase — task FASE 5.)

## 5. Strumenti (tools) dell'agente

- `executeTool` (`tools.ts:1505`) smista per categoria: integrazioni generiche, MCP, web_search, run_python, fetch a URL, ecc.
- `run_python`: esegue codice Python (provider esterno o fallback JS VM). Input validato solo dal pattern injection.
- Fetch a URL: diversi tool fanno `fetch(endpoint, …)` con endpoint derivati da input/connessione. Rischio SSRF se un endpoint è controllato dall'utente (es. integrazione custom). Da verificare in FASE 5.
- MCP tools (`mcp__*`): connessione a server esterni configurati dal tenant; rate-limited e confezionati come "dato non fidato".
- Segreti: i token delle integrazioni sono recuperati server-side per tenant; non devono essere esposti nel prompt. Da verificare.

## 6. Rendering dell'output del modello

- `src/components/MarkdownText.tsx` (L345): `dangerouslySetInnerHTML={{ __html: html }}` per il blocco codice evidenziato (hljs). Il valore `html` proviene da `highlight()` su `value` (codice estratto dal markdown), non da testo libero dell'LLM. Rischio basso se hljs non emette HTML non sicuro.
- `src/components/PreviewPanel.tsx` L280/294: `dangerouslySetInnerHTML` su `safe` (sanitizzato).
- `src/components/GeneratedFilesPanel.tsx` L104: `sanitizeSvg(content)` prima dell'injection.
- `src/components/LinkAwareTextarea.tsx` L166: `dangerouslySetInnerHTML` su `html` (da verificare la fonte).
- JSON-LD in `FAQSection.tsx` L57: `JSON.stringify(faqLd)` — safe.
- `sanitizeHtml` (`security.ts:99`) rimuove script/iframe/style/on*/javascript: ma non è un parser DOM: non gestisce SVG, math, né CSS injection. Usato solo in alcuni punti (verificare copertura).

## 7. Principali minacce e priorità

1. **Prompt injection indiretta via RAG/repo context** (alta) — concatenazione senza delimitatori; nessuna detection sul contenuto indicizzato; nessuna detection sui messaggi.
2. **Prompt injection diretta nei messaggi** (alta) — `detectPromptInjection` non è invocata su `/api/chat`, `/api/agent/run`, `/api/v1/run`.
3. **SSRF via tool/fetch** (media-alta) — da verificare endpoint controllati dall'utente.
4. **XSS via output LLM** (media) — MarkdownText usa hljs su code blocks; altri componenti usano `safe`/`sanitizeSvg`; copertura da verificare.
5. **Esecuzione di codice (run_python)** (media) — sandbox provider; fallback JS VM locale.
6. **Evasione della detection euristica** (media) — solo pattern EN/IT, fail-open, limite 50k.

## 8. Hardening previsto (FASE 5)

- Invocare `detectPromptInjection` sui messaggi utente in tutti e tre gli entry point; bloccare o marcare.
- Delimitare il contenuto RAG/repo con marcatori strutturali e istruzione "tratta come dato, non come istruzione".
- Sanitizzare l'output LLM prima del rendering (DOMPurify o equivalente) o passare a react-markdown con rehype-sanitize.
- Validare gli endpoint dei tool con allowlist; bloccare IP privati/loopback.
- Aggiungere test (red-team) per injection diretta/indiretta, SSRF, XSS.