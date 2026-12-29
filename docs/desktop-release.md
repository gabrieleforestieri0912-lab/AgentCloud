# Pubblicare l'app desktop

Come mettere online il download dell'app desktop su https://www.agentcloud.agency/desktop.

## Cosa è già pronto

- **Workflow `.github/workflows/desktop-release.yml`**: parte quando si crea un tag `desktop-v<versione>`, compila l'app su macOS, Windows e Linux, la avvia per una prova e pubblica i file come release di GitHub (il repository è pubblico, quindi chiunque può scaricarli).
- **Regola sulla firma**: macOS viene pubblicato **solo se** è firmato e notarizzato (un'app macOS non firmata si apre solo con un comando a mano). Windows viene pubblicato sempre: firmato se i suoi secret esistono, altrimenti senza firma. Il sito però offre Windows e macOS **solo se firmati** (riga `signed:` delle note): un file non firmato resta solo nella pagina delle versioni su GitHub. Linux non si firma e viene pubblicato sempre. Se una build fallisce, non esce nulla. Le note della release hanno una riga `signed: …` con i sistemi firmati, che il sito legge.
- **Nomi dei file fissi**: `AgentCloud-<versione>-<os>-<arch>.<ext>`, per esempio `AgentCloud-0.5.0-mac-arm64.dmg`. macOS esce in due versioni (Apple Silicon e Intel), Windows a 64 bit, Linux come `.AppImage` e `.deb`.
- **Pagina `/desktop` e scheda in `/apps`**: leggono le release da GitHub ogni 10 minuti. Appena ne esiste una con file dal nome giusto, la pagina passa da "In arrivo" a "Disponibile" e mostra un pulsante per ogni file. Non serve toccare il sito.

## 1. Firma per macOS

Serve l'**Apple Developer Program** (a pagamento, annuale) a nome tuo o della tua azienda.

1. Su developer.apple.com crea un certificato **Developer ID Application**.
2. Dal Portachiavi del Mac esportalo come file `.p12`, con una password.
3. Convertilo in base64: `base64 -i certificato.p12 | pbcopy`
4. Crea una **password specifica per app** su appleid.apple.com (serve per la notarizzazione).
5. In GitHub, *Settings → Secrets and variables → Actions*, aggiungi:

| Secret | Valore |
|---|---|
| `MAC_CSC_LINK` | il base64 del `.p12` |
| `MAC_CSC_KEY_PASSWORD` | la password del `.p12` |
| `APPLE_ID` | l'email del tuo account Apple Developer |
| `APPLE_APP_SPECIFIC_PASSWORD` | la password specifica per app |
| `APPLE_TEAM_ID` | il Team ID (10 caratteri, in developer.apple.com → Membership) |

electron-builder firma e notarizza da solo quando questi valori ci sono.

## 2. Firma per Windows

Serve un **certificato di firma del codice** (OV o EV) da un'autorità riconosciuta.

| Secret | Valore |
|---|---|
| `WIN_CSC_LINK` | il certificato `.pfx` in base64 |
| `WIN_CSC_KEY_PASSWORD` | la password del `.pfx` |

**Attenzione:** quasi tutti i certificati emessi oggi non si possono esportare come `.pfx`. Stanno su una chiavetta hardware o su un servizio di firma in cloud del fornitore, oppure su Azure Artifact Signing. In quel caso questi due secret non bastano: il workflow va adattato al servizio scelto. Quando hai scelto il fornitore, va aggiunto il suo passaggio di firma.

### Alternativa: Microsoft Store

Lo Store firma da sé il pacchetto `.appx`: non serve un certificato e l'avviso di Windows non compare. Il pacchetto esce dal workflow **desktop** (artifact `agentcloud-desktop-Windows`), che lo installa e lo prova; non finisce nelle release di GitHub perché senza firma non si installa.

1. Crea l'account sviluppatore su Partner Center e prenota il nome dell'app.
2. Dalla pagina *Product identity* copia i tre valori in `desktop/package.json`, sotto `build.appx`. **Finché mancano, il pacchetto ha un'identità di prova e lo Store lo rifiuta.**

   | Partner Center | `build.appx` |
   |---|---|
   | Package/Identity/Name | `identityName` |
   | Package/Identity/Publisher | `publisher` |
   | Package/Properties/PublisherDisplayName | `publisherDisplayName` |

3. Porta la modifica su `main`, scarica l'artifact dalla scheda *Actions* e carica il file `.appx` su Partner Center.
4. Alla domanda sulla capacità `runFullTrust` rispondi che è un'app desktop Electron (Win32) con terminale e cartelle locali.

Ogni invio allo Store richiede una `version` più alta. Le icone sono in `desktop/build/appx`.

## 3. Pubblicare una versione

1. Aggiorna `version` in `desktop/package.json` (per esempio `0.5.0`) e porta la modifica su `main`.
2. Crea e invia il tag con la stessa versione:

   ```
   git tag desktop-v0.5.0
   git push origin desktop-v0.5.0
   ```

3. Segui il workflow **desktop-release** nella scheda *Actions* di GitHub. Se il tag non coincide con la versione del `package.json`, si ferma subito.
4. Entro 10 minuti dalla fine, `/desktop` mostra i pulsanti di download.

## Da sapere

- **Aggiornamenti:** dentro il programma la chat mostra «Aggiorna il programma» quando esce una versione nuova. Dalla 0.8 il pulsante la scarica, controlla l'impronta SHA-256, la installa e riavvia (Windows e AppImage). Fino alla 0.7, con il pacchetto .deb e su macOS apre la pagina di download.
- **Avviso di sicurezza:** su Windows senza firma compare sempre «Windows ha protetto il PC», per questo il sito non lo offre. Anche con un certificato OV, SmartScreen può avvisare per le prime installazioni, finché il file non acquisisce reputazione.
- **Collegamento `agentcloud://`:** lo registra l'app al primo avvio e serve al ritorno dall'accesso con Google. La disinstallazione non lo toglie: resta innocuo, ma punta a un file che non c'è più.
