# Meta: WhatsApp Business e Instagram

Il codice è pronto e spento. Si accende con `META_MESSAGING_ENABLED=1` su Vercel
solo dopo che Meta ha approvato l'app. Prima dell'approvazione Meta permette le
chiamate solo agli account con un ruolo nell'app (admin, sviluppatori, tester).

## Cosa fa una volta acceso

| Agente | Strumento | Approvazione |
|---|---|---|
| Support Agent | `whatsapp_send_message`: risposta a un cliente che ha scritto nelle ultime 24 ore | sì, ogni messaggio |
| Support Agent, Social Media | `instagram_list_comments`: commenti agli ultimi post | no, è lettura |
| Support Agent, Social Media | `instagram_reply_comment`: risposta pubblica a un commento | sì, ogni risposta |

Non fa ancora: leggere i messaggi WhatsApp in arrivo (serve il webhook
`messages`), messaggi diretti Instagram (permesso `instagram_manage_messages`),
template WhatsApp fuori dalla finestra di 24 ore.

## Da fare su Meta

1. **Business Manager verificato** (Meta Business Suite → Impostazioni →
   Centro sicurezza → Verifica dell'azienda). Servono i documenti della
   società e un dominio verificato (`agentcloud.agency`).
2. **App di tipo Business** su developers.facebook.com, collegata al Business
   Manager. Prodotti da aggiungere: *Facebook Login for Business*, *WhatsApp*,
   *Instagram* (API con Facebook Login).
3. **URL di redirect OAuth** in Facebook Login → Impostazioni:
   `https://www.agentcloud.agency/api/integrations/whatsapp_business/callback` e
   `https://www.agentcloud.agency/api/integrations/meta_instagram/callback`
   (stesso dominio di `NEXT_PUBLIC_SITE_URL`: il redirect si costruisce da lì).
4. **Informativa privacy, termini e URL di cancellazione dati** nelle
   impostazioni di base dell'app.
5. **App Review**, permessi da chiedere in *Advanced Access*:
   - `whatsapp_business_management`
   - `whatsapp_business_messaging`
   - `business_management`
   - `instagram_basic`
   - `instagram_manage_comments`
   - `pages_show_list`
   - `pages_read_engagement`

   Per ognuno Meta vuole un video dello schermo che mostri il flusso reale
   (collegamento, azione dell'agente, approvazione del merchant) e una
   descrizione dell'uso.
6. **Variabili su Vercel** (Production): `META_APP_ID`, `META_APP_SECRET`, poi
   `META_MESSAGING_ENABLED=1` solo ad approvazione ottenuta. Facoltativa:
   `META_GRAPH_VERSION` (default `v24.0`).

I token durano circa 60 giorni: alla scadenza l'agente chiede di ricollegare
l'account.
