import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

/// Catalogo agenti dell'app, specchio di `src/lib/agents.ts` (fonte web).
///
/// SYNC WITH web: slugs, ordine, prezzi/pricesCents e stato `active` devono
/// restare identici al catalogo canonico (18 attivi + 9 "prossimamente").
/// I testi sono quelli dell'overlay italiano `src/lib/i18n/agentCatalog.it.ts`,
/// così l'app parla come la pagina web in italiano; `capabilities` è la lista
/// `tasks` del web e `setupTime` è `setupTime` tradotto ("5 minutes" →
/// "5 minuti"). Le voci con `active: false` non
/// sono acquistabili e compaiono nella sezione "Prossimamente".
class Agent {
  final String slug;
  final String name;
  final String shortName;
  final String category;
  final String description;
  final IconData icon;
  final String brand;
  final int priceCents;
  final String displayPrice;
  final bool active;
  final String setupTime;
  final List<String> capabilities;
  final Color accent;

  const Agent({
    required this.slug,
    required this.name,
    required this.shortName,
    required this.category,
    required this.description,
    required this.icon,
    required this.brand,
    required this.priceCents,
    required this.displayPrice,
    this.active = true,
    this.setupTime = '5 minuti',
    this.capabilities = const [],
    required this.accent,
  });

  double get priceEuro => priceCents / 100;

  static const List<Agent> all = [
    // ─── Disponibili (stesso ordine di src/lib/agents.ts) ───
    Agent(
      slug: 'shopify-agent',
      name: 'Agente Shopify',
      shortName: 'Agente Shopify',
      category: 'E-commerce e finanza',
      description: 'Cerca i prodotti, crea link al carrello e controlla gli ordini del tuo store.',
      icon: Icons.shopping_cart_rounded,
      brand: 'shopify',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF22C55E),
      capabilities: [
        'Ricerca prodotti',
        'Link carrello',
        'Stato ordini',
        'Sicurezza dati',
      ],
    ),
    Agent(
      slug: 'lead-capture',
      name: 'Agente Acquisizione Contatti',
      shortName: 'Agente Acquisizione Contatti',
      category: 'Marketing e vendite',
      description: 'Cattura ogni lead, arricchiscilo e avvisa le vendite in pochi secondi.',
      icon: Icons.mail_rounded,
      brand: 'slack',
      priceCents: 499,
      displayPrice: '€4.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFFF97316),
      capabilities: [
        'Cattura lead',
        'Arricchimento contatti',
        'Notifica al team vendite',
        'Riepilogo lead',
      ],
    ),
    Agent(
      slug: 'support-agent',
      name: 'Agente Supporto Clienti',
      shortName: 'Agente Supporto Clienti',
      category: 'Assistenza clienti',
      description: 'Rispondi a ogni ticket 24/7 e passa a te solo ciò che richiede una persona.',
      icon: Icons.headphones_rounded,
      brand: 'zendesk',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFFA855F7),
      capabilities: [
        'Risposte 24/7',
        'Classificazione ticket',
        'Bozze di risposta',
        'Escalation casi complessi',
      ],
    ),
    Agent(
      slug: 'calendar-booking',
      name: 'Agente Prenotazioni',
      shortName: 'Agente Prenotazioni',
      category: 'Business e operazioni',
      description: 'Trova gli orari liberi, prenota le riunioni e invia gli inviti in automatico.',
      icon: Icons.calendar_month_rounded,
      brand: 'googlecalendar',
      priceCents: 499,
      displayPrice: '€4.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF06B6D4),
      capabilities: [
        'Cerca disponibilità',
        'Proposta slot',
        'Prenotazione eventi',
        'Link video automatici',
      ],
    ),
    Agent(
      slug: 'quote-agent',
      name: 'Agente Preventivi',
      shortName: 'Agente Preventivi',
      category: 'E-commerce e finanza',
      description: 'Raccoglie requisiti in chat, calcola subtotale, IVA e sconti e invia preventivi formali via email.',
      icon: Icons.receipt_long_rounded,
      brand: 'stripe',
      priceCents: 799,
      displayPrice: '€7.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF059669),
      capabilities: [
        'Raccolta specifiche del progetto',
        'Calcolo dettagliato subtotale e IVA',
        'Applicazione sconti personalizzati',
        'Invio preventivo formale via email',
      ],
    ),
    Agent(
      slug: 'reviews-agent',
      name: 'Agente Recensioni e Reputazione',
      shortName: 'Agente Recensioni',
      category: 'Assistenza clienti',
      description: 'Legge le recensioni che incolli o carichi, ne capisce il tono e prepara risposte personalizzate ed empatiche.',
      icon: Icons.rate_review_rounded,
      brand: 'google',
      priceCents: 499,
      displayPrice: '€4.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFFF59E0B),
      capabilities: [
        'Analisi delle recensioni',
        'Analisi del sentiment clienti',
        'Bozze di risposta personalizzate',
        'Gestione tempestiva feedback critici',
      ],
    ),
    Agent(
      slug: 'seo-agent',
      name: 'Agente Contenuti SEO',
      shortName: 'Agente Contenuti SEO',
      category: 'Marketing e vendite',
      description: 'Scrivi articoli strutturati e orientati alle keyword che si posizionano davvero.',
      icon: Icons.search_rounded,
      brand: 'google',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFFF97316),
      capabilities: [
        'Ricerca keyword',
        'Analisi competitor',
        'Scrittura articoli',
        'Ottimizzazione meta',
      ],
    ),
    Agent(
      slug: 'email-manager',
      name: 'Agente Gestione Email',
      shortName: 'Agente Gestione Email',
      category: 'Business e operazioni',
      description: 'Metti in ordine la casella, non perdere mai un impegno importante e ricevi un riepilogo quotidiano.',
      icon: Icons.mail_rounded,
      brand: 'gmail',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF10B981),
      capabilities: [
        'Smistamento casella',
        'Bozze di risposta',
        'Monitoraggio impegni',
        'Riepilogo email quotidiano',
      ],
    ),
    Agent(
      slug: 'copywriter',
      name: 'Agente Copywriter',
      shortName: 'Agente Copywriter',
      category: 'Design e contenuti',
      description: 'Scrivi copy che convertono su landing, annunci ed email.',
      icon: Icons.edit_note_rounded,
      brand: 'mailchimp',
      priceCents: 799,
      displayPrice: '€7.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFFEC4899),
      capabilities: [
        'Copy landing',
        'Copy annunci',
        'Copy email',
        'Microcopy UI',
      ],
    ),
    Agent(
      slug: 'business-manager',
      name: 'Agente Gestione Aziendale',
      shortName: 'Agente Gestione Aziendale',
      category: 'Business e operazioni',
      description: 'Un COO in chat: report, pianificazione e supporto alle decisioni.',
      icon: Icons.bar_chart_rounded,
      brand: 'googlesheets',
      priceCents: 899,
      displayPrice: '€8.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF6366F1),
      capabilities: [
        'Report dirigenziali',
        'Analisi dati operativi',
        'Coordinamento trasversale',
        'Raccomandazioni strategiche',
      ],
    ),
    Agent(
      slug: 'finance-manager',
      name: 'Agente Finanze',
      shortName: 'Agente Finanze',
      category: 'E-commerce e finanza',
      description: 'Tieni sotto controllo fatture, spese e cash flow - senza il caos dei fogli di calcolo.',
      icon: Icons.receipt_long_rounded,
      brand: 'stripe',
      priceCents: 899,
      displayPrice: '€8.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF2e9bf7),
      capabilities: [
        'Fatture e pagamenti',
        'Tracciamento spese',
        'Report cash flow',
        'Solleciti di pagamento',
      ],
    ),
    Agent(
      slug: 'personal-assistant',
      name: 'Agente Organizzazione Personale',
      shortName: 'Agente Organizzazione Personale',
      category: 'Business e operazioni',
      description: 'Pianifica la giornata, svuota la lista attività e recupera ore ogni settimana.',
      icon: Icons.person_rounded,
      brand: 'googlecalendar',
      priceCents: 799,
      displayPrice: '€7.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF3B9DFF),
      capabilities: [
        'Pianificazione giornata',
        'Gestione attività',
        'Ricerca e sintesi',
        'Bozze e documenti',
      ],
    ),
    Agent(
      slug: 'hr-recruiter',
      name: 'Agente Selezione del Personale',
      shortName: 'Agente Selezione Personale',
      category: 'Business e operazioni',
      description: 'Automatizza la selezione del personale: screening CV, prequalifica candidati e organizzazione colloqui.',
      icon: Icons.groups_rounded,
      brand: 'gmail',
      priceCents: 899,
      displayPrice: '€8.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF3B82F6),
      capabilities: [
        'Screening automatico dei CV',
        'Confronto competenze e job description',
        'Comunicazioni e feedback candidati',
        'Pianificazione interviste e colloqui',
      ],
    ),
    Agent(
      slug: 'social-media-agent',
      name: 'Agente Social Media',
      shortName: 'Agente Social Media',
      category: 'Design e contenuti',
      description: 'Pianifica il calendario editoriale social, crea caption ingaggianti, suggerisce hashtag e analizza i trend.',
      icon: Icons.campaign_rounded,
      brand: 'instagram',
      priceCents: 799,
      displayPrice: '€7.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFFF43F5E),
      capabilities: [
        'Piani editoriali settimanali',
        'Copy per post Instagram e LinkedIn',
        'Ricerca hashtag e trend di settore',
        'Adattamento formati per canale',
      ],
    ),
    Agent(
      slug: 'inventory-logistics',
      name: 'Agente Magazzino e Logistica',
      shortName: 'Agente Magazzino',
      category: 'E-commerce e finanza',
      description: 'Monitora le scorte in magazzino, allerta sui prodotti sottoscorta e traccia le spedizioni dei fornitori.',
      icon: Icons.inventory_2_rounded,
      brand: 'shopify',
      priceCents: 899,
      displayPrice: '€8.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFFD97706),
      capabilities: [
        'Controllo livelli scorte magazzino',
        'Avvisi automatici di sottoscorta',
        'Previsione volumi di riordino',
        'Tracciamento stato spedizioni merci',
      ],
    ),
    Agent(
      slug: 'order-shipping-manager',
      name: 'Agente Ordini e Spedizioni',
      shortName: 'Agente Ordini e Spedizioni',
      category: 'E-commerce e finanza',
      description: 'Segue ordini e spedizioni del tuo store, segnala i ritardi e prepara gli aggiornamenti di tracking per i clienti.',
      icon: Icons.local_shipping_rounded,
      brand: 'shopify',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF2E9BF7),
      capabilities: [
        'Stato di ordini ed evasione a colpo d\'occhio',
        'Numeri e link di tracking presi dal tuo store',
        'Avvisi sugli ordini in ritardo o non evasi',
        'Email di aggiornamento ai clienti, inviate su tua approvazione',
      ],
    ),
    Agent(
      slug: 'cart-recovery-agent',
      name: 'Agente Marketing e Recupero Carrelli',
      shortName: 'Agente Marketing',
      category: 'Marketing e vendite',
      description: 'Trova i checkout abbandonati del tuo store, crea codici sconto e link al carrello personali e invia le email di recupero dopo la tua approvazione.',
      icon: Icons.remove_shopping_cart_rounded,
      brand: 'shopify',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFF059669),
      capabilities: [
        'Checkout abbandonati letti dal tuo store Shopify',
        'Codici sconto e link al carrello personali',
        'Email di recupero dal tuo Gmail, approvate con un clic',
        'Conteggio dei carrelli recuperati con i suoi codici sconto',
      ],
    ),

    // ─── Prossimamente (stesso ordine di src/lib/agents.ts) ───
    Agent(
      slug: 'network-marketing',
      name: 'Agente Network Marketing',
      shortName: 'Agente Network Marketing',
      category: 'Marketing e vendite',
      description: 'Il tuo assistente per lista contatti, follow-up, presentazioni e team: più conversazioni vere, zero spam, tutto in regola.',
      icon: Icons.diversity_3_rounded,
      brand: 'hubspot',
      priceCents: 1499,
      displayPrice: '€14.99/mo',
      setupTime: '5 minuti',
      accent: Color(0xFFC026D3),
      capabilities: [
        'Lista contatti e pipeline con promemoria follow-up',
        'Messaggi di approccio e follow-up personalizzati (su tua approvazione)',
        'Inviti e prenotazione presentazioni',
        'Onboarding e coaching per i nuovi incaricati',
      ],
    ),

    Agent(
      slug: 'webdev-agent',
      name: 'Agente Sviluppo Web',
      shortName: 'Agente Sviluppo Web',
      category: 'Sviluppo',
      description: 'Esplora il tuo codice, pianifica, modifica i file e consegna le modifiche con una pull request su GitHub.',
      icon: Icons.code_rounded,
      brand: 'github',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFF64748B),
      capabilities: [
        'Esplorazione del codice e piani di implementazione brevi',
        'Modifiche mirate su un branch dedicato',
        'Lint, type-check, build e test prima della consegna',
        'Pull request con cosa, perché, come testare e rischi',
      ],
    ),
    Agent(
      slug: 'web-store-architect',
      name: 'Agente Web & Store',
      shortName: 'Agente Web & Store',
      category: 'Design e contenuti',
      description: 'Costruisce la tua landing page o il tuo store dal brief: layout moderno, testi scritti per i tuoi clienti, checkout e raccolta contatti già collegati.',
      icon: Icons.language_rounded,
      brand: '',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFF0EA5E9),
      capabilities: [
        'Landing page e store costruiti dal tuo brief',
        'Testi per hero, benefici, schede prodotto e FAQ',
        'Checkout e raccolta contatti collegati al progetto',
        'Modifiche in chat, con tutte le versioni salvate',
      ],
    ),
    Agent(
      slug: 'email-agent',
      name: 'Agente Email',
      shortName: 'Agente Email',
      category: 'Business e operazioni',
      description: 'Legge, classifica e gestisce le email operative: risposte AI, bozze e inoltro a te di ciò che conta.',
      icon: Icons.email_rounded,
      brand: 'gmail',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFF0EA5E9),
      capabilities: [
        'Classificazione automatica email',
        'Risposte generate dall\'AI',
        'Estrazione richieste e task',
        'Bozze e inoltro a te dei casi importanti',
      ],
    ),
    Agent(
      slug: 'whatsapp-agent',
      name: 'Agente WhatsApp',
      shortName: 'Agente WhatsApp',
      category: 'Assistenza clienti',
      description: 'Gestisce in automatico le conversazioni WhatsApp: risponde, qualifica lead e prenota appuntamenti.',
      icon: Icons.chat_rounded,
      brand: 'whatsapp',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFF16A34A),
      capabilities: [
        'Risposte immediate ai clienti',
        'Qualifica lead in chat',
        'Prenotazione appuntamenti',
        'Passaggio a operatori umani',
      ],
    ),
    Agent(
      slug: 'invoice-agent',
      name: 'Agente Fatture',
      shortName: 'Agente Fatture',
      category: 'E-commerce e finanza',
      description: 'Automatizza l\'intero ciclo fatture: generazione, estrazione dati, invio e solleciti.',
      icon: Icons.receipt_rounded,
      brand: 'stripe',
      priceCents: 799,
      displayPrice: '€7.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFF14B8A6),
      capabilities: [
        'Generazione fatture',
        'Estrazione dati dai documenti',
        'Invio e monitoraggio clienti',
        'Solleciti per scaduti',
      ],
    ),
    Agent(
      slug: 'analytics-agent',
      name: 'Agente Analisi Dati',
      shortName: 'Agente Analisi Dati',
      category: 'AI e dati',
      description: 'Trasforma i dati aziendali in decisioni: report KPI, anomalie e raccomandazioni in chiaro.',
      icon: Icons.analytics_rounded,
      brand: 'google',
      priceCents: 899,
      displayPrice: '€8.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFF8B5CF6),
      capabilities: [
        'Report KPI giornalieri e settimanali',
        'Rilevazione anomalie e trend',
        'Confronto col periodo precedente',
        'Raccomandazioni in linguaggio chiaro',
      ],
    ),
    Agent(
      slug: 'crm-agent',
      name: 'Agente CRM',
      shortName: 'Agente CRM',
      category: 'Marketing e vendite',
      description: 'Tiene aggiornato il CRM da solo: lead, contatti, deal e suggerimenti di follow-up.',
      icon: Icons.contacts_rounded,
      brand: 'hubspot',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFFEF4444),
      capabilities: [
        'Creazione e instradamento lead',
        'Aggiornamento contatti e deal',
        'Registrazione attività',
        'Follow-up su lead dormienti',
      ],
    ),
    Agent(
      slug: 'document-agent',
      name: 'Agente Documenti',
      shortName: 'Agente Documenti',
      category: 'AI e dati',
      description: 'Capisce ogni documento: legge PDF, estrae dati, riassume e risponde alle domande.',
      icon: Icons.description_rounded,
      brand: 'googledrive',
      priceCents: 799,
      displayPrice: '€7.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFF78716C),
      capabilities: [
        'Lettura e riassunto PDF',
        'Estrazione dati strutturati',
        'Confronto documenti',
        'Domande e risposte sui file',
      ],
    ),
    Agent(
      slug: 'research-agent',
      name: 'Agente Ricerche',
      shortName: 'Agente Ricerche',
      category: 'AI e dati',
      description: 'Ricerca qualsiasi cosa, in automatico: cerca, confronta e verifica con report citati.',
      icon: Icons.science_rounded,
      brand: 'google',
      priceCents: 999,
      displayPrice: '€9.99/mo',
      setupTime: '5 minuti',
      active: false,
      accent: Color(0xFF84CC16),
      capabilities: [
        'Ricerca competitor sul web',
        'Confronto prezzi e recensioni',
        'Verifica delle fonti',
        'Report strutturati con citazioni',
      ],
    ),
  ];

  static Agent? bySlug(String slug) {
    try {
      return all.firstWhere((a) => a.slug == slug);
    } catch (_) {
      return null;
    }
  }
}

/// Punteggio di pertinenza di un agente per una ricerca (0 = escluso).
///
/// Specchio di `scoreSuggestion` della ricerca web (SearchWithSuggestions):
/// ogni parola della query deve trovare casa da qualche parte, e il match
/// a inizio parola pesa più di uno a metà testo — così "shopify" batte un
/// agente che lo cita solo nella descrizione lunga. Pubblica perché la
/// barra marketplace la usa per l'autocompletamento e i test la verificano.
int agentMatchScore(Agent agent, String rawQuery) {
  final tokens =
      rawQuery.toLowerCase().split(RegExp(r'\s+')).where((t) => t.isNotEmpty).toList();
  if (tokens.isEmpty) return 0;
  final name = agent.name.toLowerCase();
  final shortName = agent.shortName.toLowerCase();
  final category = agent.category.toLowerCase();
  final description = agent.description.toLowerCase();
  final capabilities = agent.capabilities.map((c) => c.toLowerCase()).join(' ');

  int inField(String field, String token, int weight) {
    if (field.startsWith(token)) return weight * 3;
    if (field.contains(' $token')) return weight * 2;
    if (field.contains(token)) return weight;
    return 0;
  }

  int total = 0;
  for (final token in tokens) {
    final best = math.max(
      inField(name, token, 10),
      math.max(
        inField(shortName, token, 5),
        math.max(
          inField(category, token, 3),
          math.max(inField(capabilities, token, 3), inField(description, token, 2)),
        ),
      ),
    );
    if (best == 0) return 0;
    total += best;
  }
  return total;
}
