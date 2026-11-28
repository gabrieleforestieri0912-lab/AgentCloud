# Monitoraggio e gestione del consenso cookie

## Metriche da osservare (FASE 7)

### Consenso (`consent_logs`)
- Volume giornaliero per `action` (accept_all / reject_all / custom / revoke).
- Tasso di rifiuto (`reject_all` + `custom` con categorie false) vs accettazione.
- Decisioni senza `user_id` (ospiti anonimi) vs autenticati — sanity check della copertura.
- Decisioni con versione precedente a `CONSENT_VERSION` (re-prompt in corso).
- Errori di inserimento nella route `/api/consent-log` (log server).

### Banner
- Tasso di apertura del banner (client-side, via evento `consentchange`).
- Errori JS nel componente `CookieConsent` (Sentry/monitoring frontend).
- CLS / LCP sulla home (il banner è fixed, CLS deve restare 0).

### Integrità
- Cookie `ac_consent` con versione ≠ `CONSENT_VERSION` → re-prompt automatico.
- Consenso più vecchio di `CONSENT_DURATION_DAYS` (180 gg) → re-prompt.
- Nuova categoria attivata (es. `analytics`) richiede bump di `CONSENT_VERSION`
  e aggiornamento di `ACTIVE_CATEGORIES` in `src/lib/consent/config.ts`.

## Procedure operative

- **Nuovo strumento analytics/marketing**: aggiungere la categoria a
  `ACTIVE_CATEGORIES`, scrivere lo script dietro il gate `hasConsent(...)`,
  incrementare `CONSENT_VERSION`, aggiornare `COOKIE_INVENTORY` e la Cookie Policy.
- **Modifica della Cookie Policy**: incrementare `CONSENT_VERSION` → tutti i
  visitatori vedranno di nuovo il banner.
- **Revoca globale**: non automatizzata; gli utenti possono revocare dal footer.
  Per revocare lato server, cancellare le righe di `consent_logs` non ha
  effetto sul cookie client-side (solo il client può cancellarlo).
- **Retention**: `consent_logs` cresce di una riga per decisione. Prevedere
  una pulizia periodica delle righe più vecchie di 13 mesi (obbligo di
  conservazione della prova del consenso vs minimizzazione).

## Alert suggeriti

- Picco anomalo di `reject_all` da un singolo IP (possibile bot).
- Tasso di errore di `/api/consent-log` > 1%.
- Assenza di decisioni per > 24h su traffico non nullo (banner rotto).