# AgentCloud Mobile (Flutter)

App mobile ufficiale di **AgentCloud** per iOS e Android.

## Funzionalità
- **Dashboard agenti**: panoramica in tempo reale degli agenti attivi nel tuo workspace, con badge "Tuo" sugli agenti realmente abbonati (da `/api/user/owned`).
- **Chat e Task execution**: interazione via chat e trigger di esecuzioni agentiche con le API di AgentCloud. La risposta arriva in **streaming real-time** (eventi `text` SSE mostrati in bolla viva) e si può **interrompere** a metà generazione (l'arrivo parziale resta in chat).
- **Conversazioni persistite**: la cronologia vive in locale (SharedPreferences) come la sidebar della chat web vive in localStorage; la lista "Recenti" riprende le chat con titolo, messaggi e agente.
- **Conferma umana**: quando un tool modifica contenuto esistente, la chat mostra Approva/Annulla e riprende la run con il token firmato (stesso flusso della chat web).
- **Repository GitHub e branch**: dalla chat (icona branch in alto) si collega un repository (`owner/repo`, URL GitHub, anche `/tree/<branch>`) e si sceglie su quale branch lavora l'agente: il predefinito (`main`) o un altro, con la lista dei branch letta dal server (`GET /api/github/branches`). Il repository attivo viaggia come `githubRepo` nel body di `/api/agent/run`; il token GitHub resta sul server.
- **Reset password**: link "Password dimenticata?" col medesimo redirectTo della pagina web `/reset-password`.
- **Notifiche push**: avvisi istantanei su task completati (in arrivo con Firebase/APNs).

## Allineamento alla piattaforma web

Contratti e cataloghi seguono la fonte di verità web (`src/`):

- contratti SSE e conferma umana → `src/app/api/agent/run/route.ts`, client in `lib/src/api/agentcloud_client.dart`;
- catalogo agenti → `src/lib/agents.ts`, modello in `lib/src/models/agent.dart`;
- catalogo integrazioni → `CONNECTABLE_INTEGRATIONS` di `src/lib/integrations.ts` (una voce per brand), modello in `lib/src/models/integration.dart`;
- bundle → `src/lib/bundles.ts`, modello in `lib/src/models/bundle.dart`;
- repository collegati → `src/lib/github-repos.ts` (stesso parser), modello in `lib/src/models/github_repo.dart`.

Il test web `src/lib/mobile-catalog-sync.test.ts` (in `npm test`) fallisce se
agenti, bundle o integrazioni dell'app divergono dal web: dopo ogni modifica ai
cataloghi web aggiorna i modelli Dart finché torna verde.

## Requisiti
- Flutter SDK `>=3.10.0`
- Dart SDK `>=3.0.0 <4.0.0`
- Android Studio / Xcode per la compilazione mobile

## Setup e Avvio

1. Installa le dipendenze:
   ```bash
   flutter pub get
   ```
2. Esegui in modalità sviluppo:
   ```bash
   flutter run
   ```
3. Build per produzione:
   ```bash
   # Android APK / App Bundle
   flutter build apk --release
   flutter build appbundle --release

   # iOS (su macOS con Xcode)
   flutter build ipa --release
   ```

## Pubblicazione

- ID app: `agency.agentcloud.app` (Android e iOS). Non si cambia dopo la prima pubblicazione.
- Build firmate per gli store: `codemagic.yaml` nella root del repo (workflow `android-release` e `ios-release`); keystore Android e API key App Store Connect si configurano nel pannello Codemagic.
- Icone: sorgenti in `icon/`, si rigenerano con `dart pub global run flutter_launcher_icons`.
