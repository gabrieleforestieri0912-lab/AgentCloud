/**
 * Contenuti arricchiti per la pagina dettaglio agente — marketplace pro.
 *
 * Fornisce demo transcript, capability cards e security bullets per rendere la scheda densa e professionale senza
 * chiamate esterne.
 *
 * Perché le stringhe sono in tabelle per locale e non inline: la versione
 * precedente usava `T(locale, "it", "en")` e `locale === "it" ? [...] : [...]`,
 * quindi es/de/fr ricevevano silenziosamente il testo inglese mentre la
 * pagina mostrava il resto in italiano/castellano/tedesco/francese. Qui ogni
 * blocco è un `Record<Locale, …>`: se una lingua manca, il typecheck fallisce
 * invece di degradare a metà pagina.
 *
 * Niente numeri di risultato (percentuali, voti, tempi): finché non vengono da
 * clienti reali non si mostrano.
 */
import type { Locale } from "@/lib/i18n/constants";
import { fillLocales } from "@/lib/i18n/fallback";
import type { Agent } from "@/lib/agents";

export type TranscriptTurn = { role: "user" | "agent"; text: string; meta?: string };
export type Capability = { title: string; desc: string; tools: string[] };

type Enrichment = {
  transcript: TranscriptTurn[];
  capabilities: Capability[];
  security: string[];
};

/** Frasi del transcript generico, per locale (con placeholder `{t1}`/`{t2}`). */
type GenericTranscript = {
  ask: string;
  handle: string;
  proceed: string;
  done: string;
};

const GENERIC_TRANSCRIPT: Record<Locale, GenericTranscript> =
  fillLocales<GenericTranscript>({
  it: {
    ask: 'Puoi occuparti di "{t1}" per la mia azienda?',
    handle: 'Certo — gestisco **{t1}** end-to-end. Ho già preparato un piano con i tuoi strumenti collegati. Vuoi che proceda con "{t2}"?',
    proceed: "Sì, procedi",
    done: 'Fatto. Ho eseguito **{t2}** e salvato un file pronto da scaricare. Prossimo passo: {workflow}?',
  },
  en: {
    ask: 'Can you handle "{t1}" for my company?',
    handle: 'Absolutely — I handle **{t1}** end-to-end. Plan ready with your connected tools. Proceed with "{t2}"?',
    proceed: "Yes, go ahead",
    done: 'Done — executed **{t2}** and saved a downloadable file. Next: {workflow}?',
  },
  es: {
    ask: '¿Puedes encargarte de "{t1}" para mi empresa?',
    handle: 'Claro — gestiono **{t1}** de principio a fin. Ya tengo un plan listo con tus herramientas conectadas. ¿Sigo con "{t2}"?',
    proceed: "Sí, adelante",
    done: 'Hecho. He ejecutado **{t2}** y he guardado un archivo listo para descargar. Siguiente paso: ¿{workflow}?',
  },
  de: {
    ask: 'Kümmst du dich um "{t1}" für mein Unternehmen?',
    handle: 'Klar — ich erledige **{t1}** durchgängig. Ein Plan mit deinen verbundenen Tools steht bereit. Soll ich mit "{t2}" fortfahren?',
    proceed: "Ja, mach weiter",
    done: 'Erledigt — **{t2}** ausgeführt und eine herunterladbare Datei gespeichert. Nächster Schritt: {workflow}?',
  },
  fr: {
    ask: 'Pouvez-vous gérer « {t1} » pour mon entreprise ?',
    handle: 'Bien sûr — je gère **{t1}** de bout en bout. Un plan est prêt avec vos outils connectés. Je poursuis avec « {t2} » ?',
    proceed: "Oui, allez-y",
    done: 'C’est fait — **{t2}** exécuté et un fichier téléchargeable enregistré. Étape suivante : {workflow} ?',
  },
});

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) =>
    key in values ? values[key] : m,
  );
}

const TRANSCRIPTS: Record<
  string,
  Partial<Record<Locale, TranscriptTurn[]>>
> = {
  "shopify-agent": {
    it: [
      { role: "user", text: "Cerco una t-shirt organica taglia M, budget 30€" },
      { role: "agent", text: "Ho trovato 3 opzioni nel catalogo — la più venduta è **T-shirt Organica Stone** (€26,90). Vuoi che genero il link diretto al carrello?", meta: "shopify_search_products · 1,2s" },
      { role: "user", text: "Sì, genera il link e dimmi i tempi di consegna" },
      { role: "agent", text: "Link creato: **agentcloud.agency/cart/abc123** — consegna stimata 2–3 giorni. Vuoi anche un codice sconto -10% per chiudere?", meta: "shopify_build_cart_url · shopify_create_discount" },
    ],
    en: [
      { role: "user", text: "Find an organic t-shirt size M under €30" },
      { role: "agent", text: "Found 3 options — best seller is **Organic T-shirt Stone** (€26.90). Shall I generate a direct cart link?", meta: "shopify_search_products · 1.2s" },
      { role: "user", text: "Yes, and tell me delivery time" },
      { role: "agent", text: "Link ready: **agentcloud.agency/cart/abc123** — ETA 2–3 days. Want a -10% code to close the sale?", meta: "shopify_build_cart_url" },
    ],
    es: [
      { role: "user", text: "Busco una camiseta orgánica talla M, presupuesto 30€" },
      { role: "agent", text: "He encontrado 3 opciones — la más vendida es **Camiseta Orgánica Stone** (26,90€). ¿Genero el enlace directo al carrito?", meta: "shopify_search_products · 1,2s" },
      { role: "user", text: "Sí, genera el enlace y dime los plazos de entrega" },
      { role: "agent", text: "Enlace creado: **agentcloud.agency/cart/abc123** — entrega estimada en 2–3 días. ¿Quieres también un código de descuento del -10% para cerrar?", meta: "shopify_build_cart_url · shopify_create_discount" },
    ],
    de: [
      { role: "user", text: "Suche ein organisches T-Shirt in Größe M, Budget 30€" },
      { role: "agent", text: "3 Optionen gefunden — der Bestseller ist **Organic T-Shirt Stone** (26,90€). Soll ich den direkten Warenkorb-Link erstellen?", meta: "shopify_search_products · 1,2s" },
      { role: "user", text: "Ja, erstelle den Link und sag mir die Lieferzeit" },
      { role: "agent", text: "Link erstellt: **agentcloud.agency/cart/abc123** — Lieferung in 2–3 Tagen. Soll ich auch einen -10%-Rabattcode zum Abschluss hinzufügen?", meta: "shopify_build_cart_url · shopify_create_discount" },
    ],
    fr: [
      { role: "user", text: "Je cherche un t-shirt bio taille M, budget 30€" },
      { role: "agent", text: "J’ai trouvé 3 options — la plus vendue est **T-shirt Bio Stone** (26,90€). Je génère le lien direct vers le panier ?", meta: "shopify_search_products · 1,2s" },
      { role: "user", text: "Oui, génère le lien et donne-moi les délais de livraison" },
      { role: "agent", text: "Lien créé : **agentcloud.agency/cart/abc123** — livraison estimée sous 2–3 jours. Je vous ajoute aussi un code -10 % pour finaliser ?", meta: "shopify_build_cart_url · shopify_create_discount" },
    ],
  },
  "support-agent": {
    it: [
      { role: "user", text: "Il mio ordine #1024 non è arrivato, è urgente" },
      { role: "agent", text: "Ho classificato il ticket come **urgenza alta**. Dalla KB: verifica corriere con numero + email. Vuoi che controlli lo stato ordine ora?", meta: "KB: spedizioni.md · shopify_get_order_status" },
      { role: "user", text: "Sì, email mario@azienda.com" },
      { role: "agent", text: "Ordine #1024 — **In transito, consegna domani 10:00**. Ho preparato una risposta empatica con tracking. Invio o escalo al team umano?", meta: "Bozza + escalation smart" },
    ],
    en: [
      { role: "user", text: "My order #1024 hasn't arrived — urgent" },
      { role: "agent", text: "Classified as **high urgency**. KB says: check carrier with order + email. Shall I look it up?", meta: "KB + shopify_get_order_status" },
      { role: "user", text: "Yes, mario@company.com" },
      { role: "agent", text: "Order #1024 — **In transit, delivery tomorrow 10am**. Drafted an empathetic reply with tracking. Send or escalate?", meta: "Draft + smart escalation" },
    ],
    es: [
      { role: "user", text: "Mi pedido #1024 no ha llegado, es urgente" },
      { role: "agent", text: "Lo he clasificado como **urgencia alta**. Desde la KB: comprobar el transportista con número + email. ¿Miro el estado del pedido ahora?", meta: "KB: envíos.md · shopify_get_order_status" },
      { role: "user", text: "Sí, email mario@empresa.com" },
      { role: "agent", text: "Pedido #1024 — **En tránsito, entrega mañana a las 10:00**. He preparado una respuesta empática con seguimiento. ¿Envío o escalo al equipo humano?", meta: "Borrador + escalado inteligente" },
    ],
    de: [
      { role: "user", text: "Meine Bestellung #1024 ist nicht angekommen, ist dringend" },
      { role: "agent", text: "Als **hohe Dringlichkeit** eingestuft. Aus der KB: Spediteur mit Nummer + E-Mail prüfen. Soll ich den Bestellstatus abrufen?", meta: "KB: versand.md · shopify_get_order_status" },
      { role: "user", text: "Ja, E-Mail mario@firma.de" },
      { role: "agent", text: "Bestellung #1024 — **Unterwegs, Lieferung morgen 10:00 Uhr**. Ich habe eine empathische Antwort mit Tracking vorbereitet. Senden oder an das Team eskalieren?", meta: "Entwurf + smarte Eskalation" },
    ],
    fr: [
      { role: "user", text: "Ma commande #1024 n’est pas arrivée, c’est urgent" },
      { role: "agent", text: "Classé comme **haute urgence**. Depuis la base : vérifier le transporteur avec le numéro + l’e-mail. Je consulte le statut de la commande ?", meta: "KB : expeditions.md · shopify_get_order_status" },
      { role: "user", text: "Oui, e-mail mario@societe.fr" },
      { role: "agent", text: "Commande #1024 — **En transit, livraison demain 10h00**. J’ai rédigé une réponse empathique avec suivi. J’envoie ou j’escalade à l’équipe ?", meta: "Brouillon + escalade intelligente" },
    ],
  },
  "lead-capture": {
    it: [
      { role: "user", text: "Nuovo lead dal sito: Giulia Bianchi, giulia@acme.it, Acme Srl — chiede demo Shopify" },
      { role: "agent", text: "Lead validato — **Acme Srl** arricchita (50–100 dip., Retail). Score: **Alto**. Notifico le vendite su Slack con contesto e prossimo passo.", meta: "lead_capture_submit → enrich → notify_sales" },
      { role: "user", text: "Perfetto, avvisa il team" },
      { role: "agent", text: "Notifica inviata su #sales: *Giulia Bianchi (Acme) — demo Shopify, alto fit, fonte: chat sito. Azione: contatta entro 1h.*", meta: "Slack webhook · write_file lead-giulia.json" },
    ],
    en: [
      { role: "user", text: "New site lead: Giulia Bianchi, giulia@acme.it — asks for Shopify demo" },
      { role: "agent", text: "Validated — **Acme Srl** enriched (50–100, Retail). Score: **High**. Notifying sales on Slack.", meta: "submit → enrich → notify" },
      { role: "user", text: "Go ahead" },
      { role: "agent", text: "Posted to #sales: *Giulia Bianchi (Acme) — Shopify demo, high fit. Action: contact within 1h.*", meta: "Slack · lead-giulia.json" },
    ],
    es: [
      { role: "user", text: "Nuevo lead del sitio: Giulia Bianchi, giulia@acme.es, Acme Srl — pide demo de Shopify" },
      { role: "agent", text: "Lead validado — **Acme Srl** enriquecida (50–100, Retail). Puntuación: **Alta**. Aviso al equipo comercial en Slack con contexto y siguiente paso.", meta: "lead_capture_submit → enrich → notify_sales" },
      { role: "user", text: "Perfecto, avisa al equipo" },
      { role: "agent", text: "Aviso enviado a #sales: *Giulia Bianchi (Acme) — demo Shopify, encaje alto, origen: chat del sitio. Acción: contactar en 1h.*", meta: "Slack webhook · write_file lead-giulia.json" },
    ],
    de: [
      { role: "user", text: "Neuer Lead von der Website: Giulia Bianchi, giulia@acme.de, Acme GmbH — bittet um Shopify-Demo" },
      { role: "agent", text: "Lead validiert — **Acme GmbH** angereichert (50–100, Retail). Score: **Hoch**. Ich benachrichtige den Vertrieb in Slack mit Kontext und nächsten Schritt.", meta: "lead_capture_submit → enrich → notify_sales" },
      { role: "user", text: "Perfekt, informiere das Team" },
      { role: "agent", text: "Nachricht an #sales: *Giulia Bianchi (Acme) — Shopify-Demo, hoher Fit, Quelle: Website-Chat. Aktion: innerhalb 1h kontaktieren.*", meta: "Slack-Webhook · write_file lead-giulia.json" },
    ],
    fr: [
      { role: "user", text: "Nouveau lead depuis le site : Giulia Bianchi, giulia@acme.fr, Acme SARL — demande une démo Shopify" },
      { role: "agent", text: "Lead validé — **Acme SARL** enrichie (50–100, retail). Score : **Élevé**. J’alerte l’équipe commerciale sur Slack avec le contexte et la prochaine étape.", meta: "lead_capture_submit → enrich → notify_sales" },
      { role: "user", text: "Parfait, préviens l’équipe" },
      { role: "agent", text: "Message posté dans #sales : *Giulia Bianchi (Acme) — démo Shopify, bon fit, source : chat du site. Action : contacter sous 1h.*", meta: "Slack webhook · write_file lead-giulia.json" },
    ],
  },
  "calendar-booking": {
    it: [
      { role: "user", text: "Prenota una call di 30 min con acme@azienda.com giovedì pomeriggio" },
      { role: "agent", text: "Disponibilità giovedì: **14:30, 15:30, 16:30**. Quale preferisci? Aggiungo promemoria 15 min e link Meet.", meta: "calendar_search_availability · get_calendar_events" },
      { role: "user", text: "15:30 va bene" },
      { role: "agent", text: "Evento creato: **Call con Acme — gio 15:30–16:00** con Meet + reminder. Invito inviato.", meta: "calendar_book_event · reminder 15m" },
    ],
    en: [
      { role: "user", text: "Book a 30-min call with acme@company.com Thursday afternoon" },
      { role: "agent", text: "Thursday slots: **2:30pm, 3:30pm, 4:30pm**. Which one? I'll add a 15-min reminder + Meet link.", meta: "availability check" },
      { role: "user", text: "3:30pm" },
      { role: "agent", text: "Booked: **Call with Acme — Thu 3:30–4pm** with Meet + reminder. Invite sent.", meta: "calendar_book_event" },
    ],
    es: [
      { role: "user", text: "Reserva una llamada de 30 min con acme@empresa.com el jueves por la tarde" },
      { role: "agent", text: "Huecos el jueves: **14:30, 15:30, 16:30**. ¿Cuál prefieres? Añado un recordatorio de 15 min y el enlace de Meet.", meta: "calendar_search_availability · get_calendar_events" },
      { role: "user", text: "15:30 me vale" },
      { role: "agent", text: "Evento creado: **Llamada con Acme — jue 15:30–16:00** con Meet + recordatorio. Invitación enviada.", meta: "calendar_book_event · reminder 15m" },
    ],
    de: [
      { role: "user", text: "Buche ein 30-minütiges Gespräch mit acme@firma.de für Donnerstagnachmittag" },
      { role: "agent", text: "Zeiten am Donnerstag: **14:30, 15:30, 16:30**. Welche passt? Ich ergänze eine 15-Minuten-Erinnerung und den Meet-Link.", meta: "calendar_search_availability · get_calendar_events" },
      { role: "user", text: "15:30 passt" },
      { role: "agent", text: "Termin erstellt: **Gespräch mit Acme — Do 15:30–16:00** mit Meet + Erinnerung. Einladung gesendet.", meta: "calendar_book_event · reminder 15m" },
    ],
    fr: [
      { role: "user", text: "Planifiez un appel de 30 min avec acme@societe.fr jeudi après-midi" },
      { role: "agent", text: "Créneaux jeudi : **14h30, 15h30, 16h30**. Lequel préférez-vous ? J’ajoute un rappel de 15 min et le lien Meet.", meta: "calendar_search_availability · get_calendar_events" },
      { role: "user", text: "15h30 me va" },
      { role: "agent", text: "Événement créé : **Appel avec Acme — jeu. 15h30–16h00** avec Meet + rappel. Invitation envoyée.", meta: "calendar_book_event · reminder 15m" },
    ],
  },
  "email-manager": {
    it: [
      { role: "user", text: "Smista le email non lette di questa settimana" },
      { role: "agent", text: "Scansione completata: **23 email** → 4 urgenti, 7 da rispondere, 12 archiviabili. Ho preparato 3 bozze. Vuoi il digest mattutino?", meta: "list_emails · triage" },
      { role: "user", text: "Sì, mostra le bozze" },
      { role: "agent", text: "Bozza 1: *Gentile cliente, confermo consegna domani...* — approvi l'invio con **gmail_send**? Deadline estratta: fattura Acme 30/09.", meta: "gmail_send (su approvazione)" },
    ],
    en: [
      { role: "user", text: "Triage this week's unread emails" },
      { role: "agent", text: "Scanned **23 emails** → 4 urgent, 7 reply-needed, 12 archivable. 3 drafts ready. Want the morning digest?", meta: "list_emails" },
      { role: "user", text: "Show drafts" },
      { role: "agent", text: "Draft 1: *Dear customer, confirming delivery tomorrow...* — approve to send via **gmail_send**? Deadline: Acme invoice 30/09.", meta: "gmail_send on approval" },
    ],
    es: [
      { role: "user", text: "Clasifica los correos sin leer de esta semana" },
      { role: "agent", text: "Escaneo completado: **23 correos** → 4 urgentes, 7 por responder, 12 archivables. He preparado 3 borradores. ¿Quieres el resumen matutino?", meta: "list_emails · triage" },
      { role: "user", text: "Sí, muéstrame los borradores" },
      { role: "agent", text: "Borrador 1: *Estimado cliente, confirmo la entrega de mañana...* — ¿apruebas el envío con **gmail_send**? Fecha límite detectada: factura Acme 30/09.", meta: "gmail_send (con aprobación)" },
    ],
    de: [
      { role: "user", text: "Sortiere die ungelesenen E-Mails dieser Woche" },
      { role: "agent", text: "Scan abgeschlossen: **23 E-Mails** → 4 dringend, 7 zu beantworten, 12 archivierbar. Ich habe 3 Entwürfe vorbereitet. Möchtest du die Morgenübersicht?", meta: "list_emails · triage" },
      { role: "user", text: "Ja, zeig mir die Entwürfe" },
      { role: "agent", text: "Entwurf 1: *Sehr geehrte Kundin, wir bestätigen die Lieferung morgen...* — genehmigst du den Versand mit **gmail_send**? Erkannte Frist: Acme-Rechnung 30.09.", meta: "gmail_send (nach Freigabe)" },
    ],
    fr: [
      { role: "user", text: "Trie les e-mails non lus de cette semaine" },
      { role: "agent", text: "Analyse terminée : **23 e-mails** → 4 urgents, 7 à répondre, 12 archivables. J’ai préparé 3 brouillons. Voulez-vous le résumé du matin ?", meta: "list_emails · triage" },
      { role: "user", text: "Oui, montre-moi les brouillons" },
      { role: "agent", text: "Brouillon 1 : *Madame, nous confirmons la livraison demain…* — validez l’envoi via **gmail_send** ? Échéance détectée : facture Acme 30/09.", meta: "gmail_send (sur validation)" },
    ],
  },
  "finance-manager": {
    it: [
      { role: "user", text: "Riconcilia gli incassi di settembre e avvisa i ritardi" },
      { role: "agent", text: "Riconciliazione: **€12.430 incassati / €8.210 usciti**. 3 fatture aperte > 7gg. Preparo solleciti gentili — approvi l'invio?", meta: "finance_get_cashflow · finance_send_reminder" },
      { role: "user", text: "Sì, invia" },
      { role: "agent", text: "Solleciti inviati a 3 clienti. Report cassa generato: *cash_report_settembre.pdf* pronto al download.", meta: "write_file · report" },
    ],
    en: [
      { role: "user", text: "Reconcile September payments and nudge late payers" },
      { role: "agent", text: "Reconciled: **€12,430 in / €8,210 out**. 3 invoices >7d overdue. Drafted gentle reminders — approve?", meta: "finance_get_cashflow" },
      { role: "user", text: "Yes" },
      { role: "agent", text: "Reminders sent. Cash report generated: *cash_report_september.pdf* ready.", meta: "write_file" },
    ],
    es: [
      { role: "user", text: "Concilia los cobros de septiembre y avisa a los morosos" },
      { role: "agent", text: "Conciliado: **12.430 € cobrados / 8.210 € pagados**. 3 facturas vencidas hace más de 7 días. He redactado recordatorios amables — ¿apruebas el envío?", meta: "finance_get_cashflow · finance_send_reminder" },
      { role: "user", text: "Sí, envía" },
      { role: "agent", text: "Recordatorios enviados. Informe de caja generado: *cash_report_septiembre.pdf* listo para descargar.", meta: "write_file · report" },
    ],
    de: [
      { role: "user", text: "Gleiche die Zahlungen für September ab und erinnere an Zahlungsziele" },
      { role: "agent", text: "Abgeglichen: **12.430 € eingegangen / 8.210 € ausgegangen**. 3 Rechnungen überfällig (>7 Tage). Ich habe freundliche Erinnerungen entworfen — freigeben?", meta: "finance_get_cashflow · finance_send_reminder" },
      { role: "user", text: "Ja, sende sie" },
      { role: "agent", text: "Erinnerungen versendet. Liquiditätsbericht erstellt: *cash_report_september.pdf* steht zum Download bereit.", meta: "write_file · report" },
    ],
    fr: [
      { role: "user", text: "Rapproche les encaissements de septembre et relance les retards de paiement" },
      { role: "agent", text: "Rapproché : **12 430 € encaissés / 8 210 € décaissés**. 3 factures en retard de plus de 7 jours. J’ai rédigé des relances courtoises — vous validez l’envoi ?", meta: "finance_get_cashflow · finance_send_reminder" },
      { role: "user", text: "Oui, envoie" },
      { role: "agent", text: "Relances envoyées. Rapport de trésorerie généré : *cash_report_septembre.pdf* prêt à télécharger.", meta: "write_file · report" },
    ],
  },
};

function transcriptFor(agent: Agent, locale: Locale): TranscriptTurn[] {
  const bySlug = TRANSCRIPTS[agent.slug];
  if (bySlug) return bySlug[locale] ?? bySlug.en ?? [];
  // fallback generico basato su tasks
  const g = GENERIC_TRANSCRIPT[locale];
  const t1 = (agent.tasks[0] ?? "").toLowerCase();
  const t2 = (agent.tasks[1] ?? "").toLowerCase();
  const meta = agent.integrations.slice(0, 2).join(" + ");
  return [
    { role: "user", text: fill(g.ask, { t1 }) },
    { role: "agent", text: fill(g.handle, { t1, t2 }), meta },
    { role: "user", text: g.proceed },
    { role: "agent", text: fill(g.done, { t2, workflow: agent.workflow[0] ?? "" }), meta: "write_file · tool run" },
  ];
}


/**
 * Tool associati ai task, indicizzati per slug + posizione.
 *
 * Prima chiavevano sul testo inglese del task, ma `getDetailEnrichment()`
 * riceve l'agente già localizzato (`localizeAgent`), quindi in it/es/de/fr la
 * ricerca falliva sempre e le capability mostravano tool generici. Indicizzare
 * per posizione rende la mappa immune alla lingua.
 */
const TOOLS_BY_SLUG: Record<string, (string[] | null)[]> = {
  "shopify-agent": [
    ["shopify_search_products"],
    ["shopify_build_cart_url"],
    ["shopify_get_order_status"],
    ["shopify_create_discount"],
  ],
  "lead-capture": [
    ["lead_capture_submit"],
    ["lead_capture_enrich"],
    ["lead_capture_notify_sales"],
  ],
};

/** Descrizione delle capability per posizione del task, per locale. */
const CAPABILITY_DESCS: Record<Locale, [string, string, string]> =
  fillLocales<[string, string, string]>({
  it: [
    "Cerca nel catalogo Shopify con filtri reali e suggerisce i prodotti giusti.",
    "Genera link carrello con checkout rapido, condivisibile ovunque.",
    "Verifica stato ordine con numero + email, risponde in secondi.",
  ],
  en: [
    "Searches the real Shopify catalog and suggests the right products.",
    "Generates cart links with fast checkout, shareable anywhere.",
    "Checks order status with number + email, answers in seconds.",
  ],
  es: [
    "Busca en el catálogo real de Shopify y sugiere los productos adecuados.",
    "Genera enlaces de carrito con pago rápido, compartibles donde quieras.",
    "Comprueba el estado del pedido con número + email y responde en segundos.",
  ],
  de: [
    "Durchsucht den echten Shopify-Katalog und schlägt die passenden Produkte vor.",
    "Erstellt Warenkorb-Links mit schnellem Checkout, überall teilbar.",
    "Prüft den Bestellstatus mit Nummer + E-Mail und antwortet in Sekunden.",
  ],
  fr: [
    "Recherche dans le vrai catalogue Shopify et suggère les bons produits.",
    "Génère des liens de panier avec paiement rapide, partageables partout.",
    "Vérifie le statut de la commande avec numéro + e-mail, répond en quelques secondes.",
  ],
});

const GENERIC_CAPABILITY: Record<Locale, string> =
  fillLocales<string>({
  it: 'Automatizza “{task}” con i tuoi strumenti collegati e output pronti da condividere.',
  en: 'Automates “{task}” with your connected tools and shareable output.',
  es: 'Automatiza “{task}” con tus herramientas conectadas y resultados listos para compartir.',
  de: 'Automatisiert „{task}“ mit deinen verbundenen Tools und teilfertigen Ergebnissen.',
  fr: 'Automatise « {task} » avec vos outils connectés et des résultats prêts à partager.',
});

function capabilitiesFor(agent: Agent, locale: Locale): Capability[] {
  // Mappa tasks → capability cards con tool e descrizione breve localizzata.
  // Se l'agente ha workflow/tools specifici, li mostriamo come badge.
  const perSlug = TOOLS_BY_SLUG[agent.slug];
  const descs = CAPABILITY_DESCS[locale];
  return agent.tasks.map((t, i) => {
    const mapped = perSlug?.[i];
    const tools = mapped ?? agent.integrations.slice(0, 2);
    const desc = mapped
      ? fill(descs[i] ?? GENERIC_CAPABILITY[locale], { task: t })
      : fill(GENERIC_CAPABILITY[locale], { task: t });
    return { title: t, desc, tools: Array.isArray(tools) ? tools : [tools] };
  });
}

const SECURITY: Record<Locale, string[]> = fillLocales<string[]>({
  it: [
    "Token cifrati AES-256-GCM, RLS per tenant, nessuna chiave nel client.",
    "Connessioni OAuth 2.0 con richiesta di consenso; revoca 1-click dal dashboard.",
    "Log delle esecuzioni + notifiche; dati non usati per training.",
    "Conformità GDPR: export/cancellazione su richiesta, DPA disponibile.",
  ],
  en: [
    "AES-256-GCM encrypted tokens, per-tenant RLS, no secrets in the client.",
    "OAuth 2.0 with consent; 1-click revoke from dashboard.",
    "Run logs + notifications; data never used for training.",
    "GDPR: export/delete on request, DPA available.",
  ],
  es: [
    "Tokens cifrados con AES-256-GCM, RLS por tenant, sin claves en el cliente.",
    "Conexiones OAuth 2.0 con solicitud de consentimiento; revocación en 1 clic desde el panel.",
    "Registros de ejecuciones + notificaciones; los datos no se usan para entrenamiento.",
    "Cumplimiento del RGPD: exportación/borrado bajo petición, DPA disponible.",
  ],
  de: [
    "AES-256-GCM-verschlüsselte Tokens, RLS pro Tenant, keine Schlüssel im Client.",
    "OAuth-2.0-Verbindungen mit Einwilligung; Widerruf per Klick im Dashboard.",
    "Ausführungsprotokolle + Benachrichtigungen; Daten werden nicht zum Training genutzt.",
    "DSGVO-Konformität: Export/Löschung auf Anfrage, DPA verfügbar.",
  ],
  fr: [
    "Jetons chiffrés en AES-256-GCM, RLS par tenant, aucune clé côté client.",
    "Connexions OAuth 2.0 avec consentement ; révocation en un clic depuis le tableau de bord.",
    "Journaux d’exécution + notifications ; les données ne servent jamais à l’entraînement.",
    "Conformité RGPD : export/suppression sur demande, DPA disponible.",
  ],
});

function securityFor(locale: Locale): string[] {
  return SECURITY[locale];
}

export function getDetailEnrichment(agent: Agent, locale: Locale): Enrichment {
  return {
    transcript: transcriptFor(agent, locale),
    capabilities: capabilitiesFor(agent, locale),
    security: securityFor(locale),
  };
}

type PricingNotes = {
  perMonth: string;
  billedMonthly: string;
  includes: string;
  setupLabel: string;
  support: string;
  overage: string;
  bundleSave: string;
};

const PRICING_NOTES: Record<Locale, PricingNotes> =
  fillLocales<PricingNotes>({
  it: {
    perMonth: "/mese",
    billedMonthly: "Fatturazione mensile, disdici quando vuoi.",
    includes: "Cosa include",
    setupLabel: "Setup tipico",
    support: "Supporto dedicato all'avvio",
    overage: "Raggiunta l'allowance l'agente si ferma fino al rinnovo: nessun addebito extra.",
    bundleSave: "Risparmia con i bundle (sconto 12–35%)",
  },
  en: {
    perMonth: "/mo",
    billedMonthly: "Monthly billing, cancel anytime.",
    includes: "What's included",
    setupLabel: "Typical setup",
    support: "Dedicated onboarding support",
    overage: "Once the allowance is used up the agent pauses until renewal: no extra charges.",
    bundleSave: "Save with bundles (12–35% off)",
  },
  es: {
    perMonth: "/mes",
    billedMonthly: "Facturación mensual, cancela cuando quieras.",
    includes: "Qué incluye",
    setupLabel: "Configuración habitual",
    support: "Soporte dedicado durante la puesta en marcha",
    overage: "Al agotar el límite el agente se pausa hasta la renovación: sin cargos extra.",
    bundleSave: "Ahorra con los packs (12–35% de descuento)",
  },
  de: {
    perMonth: "/Mon.",
    billedMonthly: "Monatliche Abrechnung, jederzeit kündbar.",
    includes: "Enthalten ist",
    setupLabel: "Typische Einrichtung",
    support: "Persönliche Unterstützung bei der Einrichtung",
    overage: "Ist das Kontingent aufgebraucht, pausiert der Agent bis zur Verlängerung: keine Zusatzkosten.",
    bundleSave: "Mit Bundles sparen (12–35 % Rabatt)",
  },
  fr: {
    perMonth: "/mois",
    billedMonthly: "Facturation mensuelle, résiliable à tout moment.",
    includes: "Ce qui est inclus",
    setupLabel: "Configuration habituelle",
    support: "Accompagnement dédié au démarrage",
    overage: "Une fois le quota épuisé, l’agent se met en pause jusqu’au renouvellement : aucun frais supplémentaire.",
    bundleSave: "Économisez avec les packs (12–35 % de remise)",
  },
});

export function getPricingNotes(locale: Locale): PricingNotes {
  return PRICING_NOTES[locale];
}
