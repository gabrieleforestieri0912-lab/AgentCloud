import 'agent.dart';

/// Specchio di `BUNDLES` in `src/lib/bundles.ts`: slug, agenti, prezzi al mese
/// (mensile, trimestrale, annuale) e badge identici al web.
class Bundle {
  final String slug;
  final String name;
  final String description;
  final List<String> agentSlugs;
  final int monthlyCents;
  final int quarterlyCents;
  final int yearlyCents;
  final String badge;

  const Bundle({
    required this.slug,
    required this.name,
    required this.description,
    required this.agentSlugs,
    required this.monthlyCents,
    required this.quarterlyCents,
    required this.yearlyCents,
    this.badge = 'Risparmia 22%',
  });

  List<Agent> get agents => agentSlugs.map((s) => Agent.bySlug(s)).whereType<Agent>().toList();

  int get singleTotal => agents.fold(0, (sum, a) => sum + a.priceCents);
  double get quarterlySaving => (1 - quarterlyCents / singleTotal) * 100;
  double get yearlySaving => (1 - yearlyCents / singleTotal) * 100;

  static const List<Bundle> all = [
    Bundle(
      slug: 'ecommerce-starter',
      name: 'E-commerce Starter',
      description: 'Gestisci store, prodotti, ordini e reputazione con 4 agenti pensati per il tuo e-commerce.',
      agentSlugs: ['shopify-agent', 'inventory-logistics', 'reviews-agent', 'finance-manager'],
      monthlyCents: 2900,
      quarterlyCents: 2571,
      yearlyCents: 2142,
      badge: 'Most popular',
    ),
    Bundle(
      slug: 'marketing-power',
      name: 'Marketing Power',
      description: 'Cattura lead, crea contenuti SEO, gestisci social e scrivi copy ad alta conversione.',
      agentSlugs: ['lead-capture', 'seo-agent', 'social-media-agent', 'copywriter'],
      monthlyCents: 2724,
      quarterlyCents: 2415,
      yearlyCents: 2012,
      badge: 'Best value',
    ),
    Bundle(
      slug: 'operations-hub',
      name: 'Operations Hub',
      description: 'Supporto clienti, prenotazioni, email e assistente personale: automatizza le operazioni quotidiane.',
      agentSlugs: ['support-agent', 'calendar-booking', 'email-manager', 'personal-assistant'],
      monthlyCents: 2900,
      quarterlyCents: 2571,
      yearlyCents: 2142,
      badge: 'Save more',
    ),
    Bundle(
      slug: 'all-in-one',
      name: 'All-in-One Bundle',
      description: 'Tutti gli 11 agenti disponibili: la massima automazione per la tua azienda.',
      agentSlugs: ['shopify-agent', 'inventory-logistics', 'reviews-agent', 'finance-manager', 'lead-capture', 'seo-agent', 'social-media-agent', 'copywriter', 'support-agent', 'calendar-booking', 'email-manager', 'personal-assistant'],
      monthlyCents: 8525,
      quarterlyCents: 7557,
      yearlyCents: 6297,
      badge: 'Best value',
    ),
    Bundle(
      slug: 'network-marketing-pro',
      name: 'Network Marketing Pro',
      description: 'Lista contatti, follow-up, presentazioni e team: 4 agenti per vendere in modo etico e conforme.',
      agentSlugs: ['network-marketing', 'lead-capture', 'social-media-agent', 'calendar-booking'],
      monthlyCents: 2900,
      quarterlyCents: 2571,
      yearlyCents: 2142,
      badge: 'Most popular',
    ),
  ];
}
