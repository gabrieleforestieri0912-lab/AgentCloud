# Pubblicare l'app desktop

Come mettere online il download dell'app desktop su https://www.agentcloud.agency/desktop.

## Cosa è già pronto

- **Workflow `.github/workflows/desktop-release.yml`**: parte quando si crea un tag `desktop-v<versione>`, compila l'app su macOS, Windows e Linux, la avvia per una prova e pubblica i file come release di GitHub (il repository è pubblico, quindi chiunque può scaricarli).
- **Regola sulla firma**: macOS e Windows vengono pubblicati **solo se** i loro secret di firma esistono. Un sistema senza firma viene saltato, con un avviso nel log. Linux non si firma e viene pubblicato sempre. Se nessun sistema è pronto, la release non viene creata. Se una build fallisce, non esce nulla.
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

- **Vecchia release pubblica:** esiste già `desktop-v0.1.0` ("AgentCloud Desktop v0.1.0 (Windows)"), con un `.exe` non firmato che chiunque può scaricare da GitHub. Il sito la ignora perché il nome del file non segue il nuovo formato. Se non la vuoi più pubblica, eliminala o rendila bozza su GitHub.
- **Aggiornamenti:** l'app non ha aggiornamenti automatici. Chi l'ha installata deve scaricare a mano la nuova versione dalla pagina.
- **Avviso di sicurezza:** su Windows, anche con un certificato OV, SmartScreen può mostrare un avviso per le prime installazioni, finché il file non acquisisce reputazione.
