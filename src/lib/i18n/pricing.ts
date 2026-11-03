/**
 * Testi della sezione prezzi (PricingSection: sezione #prezzi della landing
 * e pagina /pricing).
 *
 * Perché esiste: PRICING_TIERS porta i dati (prezzi, token, limiti, id) e
 * resta italiano perché è la fonte usata anche da checkout, docs e limiti;
 * i TESTI visibili vivono qui, tradotti in tutte le lingue, così la sezione
 * segue la lingua attiva come il resto del sito. I numeri derivano ancora
 * dai tiers (prezzi, token) con Intl + DATE_LOCALES: cambia un prezzo in
 * billing/pricing.ts e la tabella si aggiorna da sola.
 */
import type { Locale } from "./constants";

export type PricingTierCopy = {
  name: string;
  badge?: string;
  billingPeriod: string;
  agentLimitDisplay: string;
  description: string;
  cta: string;
  features: string[];
};

export type PricingCopy = {
  /** Badge della sezione */
  badge: string;
  /** Titolo in due parti: titleB va nel gradiente */
  titleA: string;
  titleB: string;
  subtitle: string;
  pills: {
    free: string;
    platforms: string;
    setup: string;
  };
  includes: string;
  tiers: Record<"trial" | "starter" | "pro", PricingTierCopy>;
  /** Nota sotto il pulsante di ogni tier */
  ctaNotes: {
    trial: string;
    starter: string;
    pro: string;
  };
  table: {
    heading: string;
    sub: string;
    th: {
      features: string;
      trial: string;
      starter: string;
      pro: string;
    };
    rows: {
      monthlyPrice: string;
      agents: string;
      tokens: string;
      supportAgent: string;
      orders: string;
      reports: string;
      inventory: string;
      marketing: string;
      integration: string;
      channels: string;
      support: string;
    };
    cells: {
      trialAgents: string;
      starterAgents: string;
      included: string;
      /** Femminile (in it/es/fr "integrazione" è femminile) */
      includedF: string;
      optionIn3: string;
      advanced: string;
      withAlert: string;
      emailWhats: string;
      supportTrial: string;
      supportStarter: string;
      supportPro: string;
    };
  };
  bottom: {
    title: string;
    sub: string;
    primary: string;
    secondary: string;
  };
  /** Metadata della pagina /pricing (title/description) */
  meta: {
    title: string;
    description: string;
  };
};

const PRICING_COPY: Record<Locale, PricingCopy> = {
  it: {
    badge: "Piani e prezzi trasparenti",
    titleA: "Prezzi chiari,",
    titleB: "piani che crescono con te.",
    subtitle:
      "Inizia subito con la prova completa di 14 giorni: zero vincoli, nessuna carta di credito. Passa a Starter per automatizzare i flussi chiave o attiva Pro per l'intera squadra.",
    pills: {
      free: "14 giorni gratis senza carta",
      platforms: "Shopify & WooCommerce compatibili",
      setup: "Configurazione in 2 minuti",
    },
    includes: "Cosa include:",
    tiers: {
      trial: {
        name: "Trial 14 Giorni",
        badge: "Prova gratuita",
        billingPeriod: "per 14 giorni",
        agentLimitDisplay: "Tutti i 5 agenti inclusi",
        description:
          "Metti alla prova l'intera squadra di agenti e-commerce sul tuo negozio, senza alcun vincolo o carta di credito.",
        cta: "Inizia la prova gratuita",
        features: [
          "14 giorni di prova gratuita completa",
          "Tutti i 5 agenti e-commerce operativi",
          "Integrazione rapida con Shopify e WooCommerce",
          "Customer care e tracking spedizioni attivi",
          "Nessuna carta di credito richiesta",
          "Cancellazione automatica senza costi",
        ],
      },
      starter: {
        name: "Starter",
        badge: "Più popolare",
        billingPeriod: "/mese",
        agentLimitDisplay: "Fino a 3 agenti attivi",
        description:
          "Perfetto per store in crescita che vogliono delegare customer care, tracking ordini e prime analisi.",
        cta: "Attiva Starter",
        features: [
          "3 agenti e-commerce a tua scelta",
          "Assistente Clienti h24 su email e chat",
          "Controllo Ordini e Spedizioni in tempo reale",
          "Report e Insight di base su vendite e margini",
          "Integrazioni Shopify, WooCommerce, Gmail",
          "300.000 token/mese inclusi",
          "Supporto prioritario via email",
        ],
      },
      pro: {
        name: "Pro",
        badge: "Automazione totale",
        billingPeriod: "/mese",
        agentLimitDisplay: "Tutti i 5 agenti attivi",
        description:
          "Per store e brand e-commerce che desiderano automazione end-to-end, da magazzino a recupero carrelli.",
        cta: "Passa a Pro",
        features: [
          "Tutti i 5 agenti e-commerce operativi",
          "Marketing Assistant (recupero carrelli abbandonati)",
          "Gestione Magazzino con alert scorte e riordino",
          "Report e Insight avanzati con previsioni",
          "Canali multipli: WhatsApp, Instagram, Email",
          "1.500.000 token/mese inclusi",
          "Supporto dedicato 7/7 con SLA prioritario",
        ],
      },
    },
    ctaNotes: {
      trial: "Nessuna carta richiesta • 14 giorni pieni",
      starter: "Disdici online in 1 click in ogni momento",
      pro: "Fatturazione aziendale con SLA incluso",
    },
    table: {
      heading: "Confronta i dettagli dei piani",
      sub: "Tutto ciò che serve per scegliere la configurazione giusta per il tuo volume di vendite.",
      th: {
        features: "Funzionalità e Agenti",
        trial: "Trial (14 giorni)",
        starter: "Starter",
        pro: "Pro",
      },
      rows: {
        monthlyPrice: "Prezzo mensile",
        agents: "Numero agenti contemporanei",
        tokens: "Token inclusi al mese",
        supportAgent: "Assistente Clienti",
        orders: "Controllo Ordini e Spedizioni",
        reports: "Report e Insight Vendite",
        inventory: "Gestione Magazzino e Scorte",
        marketing: "Marketing Assistant e Carrelli",
        integration: "Integrazione Shopify & WooCommerce",
        channels: "Canali di messaggistica",
        support: "Supporto e assistenza",
      },
      cells: {
        trialAgents: "5 (in prova)",
        starterAgents: "3 agenti a scelta",
        included: "Incluso",
        includedF: "Inclusa",
        optionIn3: "Opzione nei 3 agenti",
        advanced: "Avanzato + Predittivo",
        withAlert: "Incluso con alert",
        emailWhats: "Incluso (Email & WhatsApp)",
        supportTrial: "Email standard",
        supportStarter: "Email prioritaria entro 24h",
        supportPro: "Dedicato 7/7 con SLA",
      },
    },
    bottom: {
      title: "Pronto a moltiplicare l'efficienza del tuo e-commerce?",
      sub: "Collega il tuo store in 2 minuti e lascia che i tuoi agenti AI gestiscano clienti, tracking e magazzino.",
      primary: "Inizia la prova gratuita di 14 giorni",
      secondary: "Parla con un esperto",
    },
    meta: {
      title: "Prezzi e Piani · AgentCloud",
      description:
        "Piani semplici e trasparenti per il tuo e-commerce. Prova gratuita di 14 giorni senza carta di credito. Starter da €9,99/mese e Pro da €99/mese.",
    },
  },
  en: {
    badge: "Simple, transparent plans",
    titleA: "Clear pricing,",
    titleB: "plans that grow with you.",
    subtitle:
      "Start with the full 14-day trial: no strings, no credit card. Move to Starter to automate key flows or go Pro for your whole team.",
    pills: {
      free: "14 days free, no card",
      platforms: "Shopify & WooCommerce compatible",
      setup: "2-minute setup",
    },
    includes: "What's included:",
    tiers: {
      trial: {
        name: "14-Day Trial",
        badge: "Free trial",
        billingPeriod: "for 14 days",
        agentLimitDisplay: "All 5 agents included",
        description:
          "Put the whole e-commerce agent team to the test on your store, with no strings and no credit card.",
        cta: "Start free trial",
        features: [
          "Full 14-day free trial",
          "All 5 e-commerce agents running",
          "Fast Shopify and WooCommerce setup",
          "Customer care and shipping tracking active",
          "No credit card required",
          "Automatic cancellation, no cost",
        ],
      },
      starter: {
        name: "Starter",
        badge: "Most popular",
        billingPeriod: "/month",
        agentLimitDisplay: "Up to 3 active agents",
        description:
          "Perfect for growing stores that want to delegate customer care, order tracking and first insights.",
        cta: "Get Starter",
        features: [
          "3 e-commerce agents of your choice",
          "24/7 customer support agent on email and chat",
          "Real-time orders and shipping tracking",
          "Basic sales and margin reports and insights",
          "Shopify, WooCommerce and Gmail integrations",
          "300,000 tokens/month included",
          "Priority email support",
        ],
      },
      pro: {
        name: "Pro",
        badge: "Full automation",
        billingPeriod: "/month",
        agentLimitDisplay: "All 5 agents active",
        description:
          "For e-commerce stores and brands that want end-to-end automation, from inventory to cart recovery.",
        cta: "Upgrade to Pro",
        features: [
          "All 5 e-commerce agents running",
          "Marketing Assistant (abandoned cart recovery)",
          "Inventory management with stock alerts and reordering",
          "Advanced reports and insights with forecasts",
          "Multiple channels: WhatsApp, Instagram, Email",
          "1,500,000 tokens/month included",
          "Dedicated 7/7 support with priority SLA",
        ],
      },
    },
    ctaNotes: {
      trial: "No card required • Full 14 days",
      starter: "Cancel online in 1 click anytime",
      pro: "Business billing with included SLA",
    },
    table: {
      heading: "Compare plan details",
      sub: "Everything you need to pick the right setup for your sales volume.",
      th: {
        features: "Features & Agents",
        trial: "Trial (14 days)",
        starter: "Starter",
        pro: "Pro",
      },
      rows: {
        monthlyPrice: "Monthly price",
        agents: "Concurrent agents",
        tokens: "Tokens included per month",
        supportAgent: "Customer Support Agent",
        orders: "Orders & Shipping Manager",
        reports: "Sales Reports & Insights",
        inventory: "Inventory & Stock Manager",
        marketing: "Marketing & Cart Assistant",
        integration: "Shopify & WooCommerce integration",
        channels: "Messaging channels",
        support: "Support",
      },
      cells: {
        trialAgents: "5 (trial)",
        starterAgents: "3 agents of your choice",
        included: "Included",
        includedF: "Included",
        optionIn3: "Option in your 3 agents",
        advanced: "Advanced + Predictive",
        withAlert: "Included with alerts",
        emailWhats: "Included (Email & WhatsApp)",
        supportTrial: "Standard email",
        supportStarter: "Priority email within 24h",
        supportPro: "Dedicated 7/7 with SLA",
      },
    },
    bottom: {
      title: "Ready to multiply your store's efficiency?",
      sub: "Connect your store in 2 minutes and let your AI agents handle customers, tracking and inventory.",
      primary: "Start your free 14-day trial",
      secondary: "Talk to an expert",
    },
    meta: {
      title: "Pricing & Plans · AgentCloud",
      description:
        "Simple, transparent plans for your e-commerce. 14-day free trial, no credit card. Starter from €9.99/month and Pro from €99/month.",
    },
  },
  es: {
    badge: "Planes y precios transparentes",
    titleA: "Precios claros,",
    titleB: "planes que crecen contigo.",
    subtitle:
      "Empieza con la prueba completa de 14 días: sin compromisos y sin tarjeta de crédito. Pasa a Starter para automatizar los flujos clave o activa Pro para todo el equipo.",
    pills: {
      free: "14 días gratis sin tarjeta",
      platforms: "Shopify y WooCommerce compatibles",
      setup: "Configuración en 2 minutos",
    },
    includes: "Qué incluye:",
    tiers: {
      trial: {
        name: "Prueba de 14 días",
        badge: "Prueba gratuita",
        billingPeriod: "por 14 días",
        agentLimitDisplay: "Los 5 agentes incluidos",
        description:
          "Pon a prueba todo el equipo de agentes de e-commerce en tu tienda, sin compromisos ni tarjeta de crédito.",
        cta: "Empieza la prueba gratuita",
        features: [
          "Prueba gratuita completa de 14 días",
          "Los 5 agentes de e-commerce en funcionamiento",
          "Integración rápida con Shopify y WooCommerce",
          "Atención al cliente y seguimiento de envíos activos",
          "Sin tarjeta de crédito",
          "Cancelación automática sin costos",
        ],
      },
      starter: {
        name: "Starter",
        badge: "Más popular",
        billingPeriod: "/mes",
        agentLimitDisplay: "Hasta 3 agentes activos",
        description:
          "Perfecto para tiendas en crecimiento que quieren delegar atención al cliente, seguimiento de pedidos y primeros análisis.",
        cta: "Activar Starter",
        features: [
          "3 agentes de e-commerce a tu elección",
          "Agente de atención al cliente 24/7 por email y chat",
          "Control de pedidos y envíos en tiempo real",
          "Informes e insights básicos de ventas y márgenes",
          "Integraciones con Shopify, WooCommerce y Gmail",
          "300.000 tokens/mes incluidos",
          "Soporte prioritario por email",
        ],
      },
      pro: {
        name: "Pro",
        badge: "Automatización total",
        billingPeriod: "/mes",
        agentLimitDisplay: "Los 5 agentes activos",
        description:
          "Para tiendas y marcas de e-commerce que quieren automatización integral, del inventario a la recuperación de carritos.",
        cta: "Pasar a Pro",
        features: [
          "Los 5 agentes de e-commerce en funcionamiento",
          "Asistente de marketing (recuperación de carritos abandonados)",
          "Gestión de inventario con alertas de stock y reposición",
          "Informes e insights avanzados con previsiones",
          "Canales múltiples: WhatsApp, Instagram, Email",
          "1.500.000 tokens/mes incluidos",
          "Soporte dedicado 7/7 con SLA prioritario",
        ],
      },
    },
    ctaNotes: {
      trial: "Sin tarjeta • 14 días completos",
      starter: "Cancela online en 1 clic cuando quieras",
      pro: "Facturación empresarial con SLA incluido",
    },
    table: {
      heading: "Compara los detalles de los planes",
      sub: "Todo lo que necesitas para elegir la configuración adecuada para tu volumen de ventas.",
      th: {
        features: "Funciones y agentes",
        trial: "Prueba (14 días)",
        starter: "Starter",
        pro: "Pro",
      },
      rows: {
        monthlyPrice: "Precio mensil",
        agents: "Agentes simultáneos",
        tokens: "Tokens incluidos al mes",
        supportAgent: "Agente de atención al cliente",
        orders: "Control de pedidos y envíos",
        reports: "Informes y análisis de ventas",
        inventory: "Gestión de inventario y stock",
        marketing: "Asistente de marketing y carritos",
        integration: "Integración con Shopify y WooCommerce",
        channels: "Canales de mensajería",
        support: "Soporte y asistencia",
      },
      cells: {
        trialAgents: "5 (en prueba)",
        starterAgents: "3 agentes a elegir",
        included: "Incluido",
        includedF: "Incluida",
        optionIn3: "Opción en tus 3 agentes",
        advanced: "Avanzado + predictivo",
        withAlert: "Incluido con alertas",
        emailWhats: "Incluido (Email y WhatsApp)",
        supportTrial: "Email estándar",
        supportStarter: "Email prioritario en 24h",
        supportPro: "Dedicado 7/7 con SLA",
      },
    },
    bottom: {
      title: "¿Listo para multiplicar la eficiencia de tu tienda?",
      sub: "Conecta tu tienda en 2 minutos y deja que tus agentes AI gestionen clientes, seguimiento e inventario.",
      primary: "Empieza tu prueba gratuita de 14 días",
      secondary: "Habla con un experto",
    },
    meta: {
      title: "Precios y planes · AgentCloud",
      description:
        "Planes simples y transparentes para tu e-commerce. Prueba gratuita de 14 días sin tarjeta de crédito. Starter desde 9,99 €/mes y Pro desde 99 €/mes.",
    },
  },
  de: {
    badge: "Transparente Pläne & Preise",
    titleA: "Klare Preise,",
    titleB: "Pläne, die mit dir wachsen.",
    subtitle:
      "Starte mit der vollen 14-Tage-Testphase: keine Bindung, keine Kreditkarte. Wechsle zu Starter, um wichtige Abläufe zu automatisieren, oder aktiviere Pro für dein ganzes Team.",
    pills: {
      free: "14 Tage kostenlos, ohne Karte",
      platforms: "Shopify & WooCommerce kompatibel",
      setup: "Einrichtung in 2 Minuten",
    },
    includes: "Was enthalten ist:",
    tiers: {
      trial: {
        name: "14-Tage-Test",
        badge: "Kostenlos testen",
        billingPeriod: "für 14 Tage",
        agentLimitDisplay: "Alle 5 Agenten inklusive",
        description:
          "Teste das komplette E-Commerce-Agenten-Team in deinem Shop – ohne Bindung und ohne Kreditkarte.",
        cta: "Kostenlos starten",
        features: [
          "Vollständige 14-Tage-Testphase",
          "Alle 5 E-Commerce-Agenten aktiv",
          "Schnelle Einrichtung mit Shopify & WooCommerce",
          "Kundenservice und Versand-Tracking aktiv",
          "Keine Kreditkarte nötig",
          "Automatische Kündigung, kostenlos",
        ],
      },
      starter: {
        name: "Starter",
        badge: "Am beliebtesten",
        billingPeriod: "/Monat",
        agentLimitDisplay: "Bis zu 3 aktive Agenten",
        description:
          "Perfekt für wachsende Shops, die Kundenservice, Bestell-Tracking und erste Auswertungen abgeben möchten.",
        cta: "Starter aktivieren",
        features: [
          "3 E-Commerce-Agenten nach Wahl",
          "24/7-Kundenservice per E-Mail und Chat",
          "Echtzeit-Bestell- und Versandverfolgung",
          "Einfache Verkaufs- und Margen-Reports",
          "Shopify-, WooCommerce- und Gmail-Integrationen",
          "300.000 Token pro Monat inklusive",
          "Prioritäts-Support per E-Mail",
        ],
      },
      pro: {
        name: "Pro",
        badge: "Volle Automatisierung",
        billingPeriod: "/Monat",
        agentLimitDisplay: "Alle 5 Agenten aktiv",
        description:
          "Für E-Commerce-Shops und Marken mit Automatisierung von A bis Z – vom Lager bis zum Warenkorb-Recovery.",
        cta: "Auf Pro upgraden",
        features: [
          "Alle 5 E-Commerce-Agenten aktiv",
          "Marketing-Assistant (Recoverierung verlassener Warenkörbe)",
          "Lagerverwaltung mit Bestandsalarm und Nachbestellung",
          "Erweiterte Reports und Insights mit Prognosen",
          "Mehrere Kanäle: WhatsApp, Instagram, E-Mail",
          "1.500.000 Token pro Monat inklusive",
          "Dedizierter 7/7-Support mit priorisiertem SLA",
        ],
      },
    },
    ctaNotes: {
      trial: "Keine Karte nötig • Volle 14 Tage",
      starter: "Jederzeit online in 1 Klick kündbar",
      pro: "Firmenabrechnung mit inklusivem SLA",
    },
    table: {
      heading: "Vergleiche die Plantdetails",
      sub: "Alles, was du brauchst, um die richtige Konfiguration für dein Verkaufsvolumen zu wählen.",
      th: {
        features: "Funktionen & Agenten",
        trial: "Test (14 Tage)",
        starter: "Starter",
        pro: "Pro",
      },
      rows: {
        monthlyPrice: "Monatlicher Preis",
        agents: "Gleichzeitige Agenten",
        tokens: "Enthaltene Token pro Monat",
        supportAgent: "Kundenservice-Agent",
        orders: "Bestell- & Versandmanagement",
        reports: "Verkaufsberichte & Insights",
        inventory: "Lager- & Bestandsverwaltung",
        marketing: "Marketing- & Warenkorb-Assistent",
        integration: "Shopify- & WooCommerce-Integration",
        channels: "Nachrichtenkanäle",
        support: "Support",
      },
      cells: {
        trialAgents: "5 (Testphase)",
        starterAgents: "3 Agenten nach Wahl",
        included: "Inklusive",
        includedF: "Inklusive",
        optionIn3: "Option in deinen 3 Agenten",
        advanced: "Erweitert + Vorhersage",
        withAlert: "Inklusive mit Alerts",
        emailWhats: "Inklusive (E-Mail & WhatsApp)",
        supportTrial: "Standard-E-Mail",
        supportStarter: "Prioritäts-E-Mail in 24h",
        supportPro: "Dediziert 7/7 mit SLA",
      },
    },
    bottom: {
      title: "Bereit, die Effizienz deines Shops zu steigern?",
      sub: "Verbinde deinen Shop in 2 Minuten und lass deine KI-Agenten Kunden, Tracking und Lager übernehmen.",
      primary: "Starte deine kostenlose 14-Tage-Testphase",
      secondary: "Sprich mit einem Experten",
    },
    meta: {
      title: "Preise & Pläne · AgentCloud",
      description:
        "Einfache, transparente Pläne für dein E-Commerce. 14 Tage kostenlos testen, ohne Kreditkarte. Starter ab 9,99 €/Monat und Pro ab 99 €/Monat.",
    },
  },
  fr: {
    badge: "Des offres et des prix transparents",
    titleA: "Des prix clairs,",
    titleB: "des offres qui évoluent avec vous.",
    subtitle:
      "Commence avec l'essai complet de 14 jours : sans engagement et sans carte bancaire. Passe à Starter pour automatiser les flux clés ou active Pro pour toute l'équipe.",
    pills: {
      free: "14 jours gratuits sans carte",
      platforms: "Shopify et WooCommerce compatibles",
      setup: "Installation en 2 minutes",
    },
    includes: "Ce qui est inclus :",
    tiers: {
      trial: {
        name: "Essai de 14 jours",
        badge: "Essai gratuit",
        billingPeriod: "pour 14 jours",
        agentLimitDisplay: "Les 5 agents inclus",
        description:
          "Testez toute l'équipe d'agents e-commerce sur votre boutique, sans engagement ni carte bancaire.",
        cta: "Commencer l'essai gratuit",
        features: [
          "Essai gratuit complet de 14 jours",
          "Les 5 agents e-commerce opérationnels",
          "Intégration rapide avec Shopify et WooCommerce",
          "Service client et suivi des expéditions actifs",
          "Aucune carte bancaire requise",
          "Annulation automatique, sans frais",
        ],
      },
      starter: {
        name: "Starter",
        badge: "Le plus populaire",
        billingPeriod: "/mois",
        agentLimitDisplay: "Jusqu'à 3 agents actifs",
        description:
          "Parfait pour les boutiques en croissance qui veulent déléguer le service client, le suivi des commandes et les premières analyses.",
        cta: "Activer Starter",
        features: [
          "3 agents e-commerce au choix",
          "Support client 24/7 par email et chat",
          "Suivi des commandes et expéditions en temps réel",
          "Rapports et insights de base sur ventes et marges",
          "Intégrations Shopify, WooCommerce et Gmail",
          "300 000 tokens/mois inclus",
          "Assistance prioritaire par email",
        ],
      },
      pro: {
        name: "Pro",
        badge: "Automatisation totale",
        billingPeriod: "/mois",
        agentLimitDisplay: "Les 5 agents actifs",
        description:
          "Pour les boutiques et marques e-commerce qui veulent une automatisation de bout en bout, du stock à la récupération de paniers.",
        cta: "Passer à Pro",
        features: [
          "Les 5 agents e-commerce opérationnels",
          "Assistant marketing (récupération de paniers abandonnés)",
          "Gestion des stocks avec alertes et réapprovisionnement",
          "Rapports et insights avancés avec prévisions",
          "Canaux multiples : WhatsApp, Instagram, Email",
          "1 500 000 tokens/mois inclus",
          "Support dédié 7/7 avec SLA prioritaire",
        ],
      },
    },
    ctaNotes: {
      trial: "Sans carte • 14 jours complets",
      starter: "Résiliable en ligne en 1 clic à tout moment",
      pro: "Facturation entreprise avec SLA inclus",
    },
    table: {
      heading: "Comparez les détails des offres",
      sub: "Tout ce qu'il faut pour choisir la bonne configuration selon votre volume de ventes.",
      th: {
        features: "Fonctionnalités et agents",
        trial: "Essai (14 jours)",
        starter: "Starter",
        pro: "Pro",
      },
      rows: {
        monthlyPrice: "Prix mensuel",
        agents: "Agents simultanés",
        tokens: "Tokens inclus par mois",
        supportAgent: "Agent du support client",
        orders: "Gestion des commandes et expéditions",
        reports: "Rapports et insights des ventes",
        inventory: "Gestion des stocks",
        marketing: "Assistant marketing et paniers",
        integration: "Intégration Shopify et WooCommerce",
        channels: "Canaux de messagerie",
        support: "Assistance",
      },
      cells: {
        trialAgents: "5 (essai)",
        starterAgents: "3 agents au choix",
        included: "Inclus",
        includedF: "Incluse",
        optionIn3: "Option dans vos 3 agents",
        advanced: "Avancé + prédictif",
        withAlert: "Inclus avec alertes",
        emailWhats: "Inclus (email et WhatsApp)",
        supportTrial: "Email standard",
        supportStarter: "Email prioritaire sous 24h",
        supportPro: "Dédié 7/7 avec SLA",
      },
    },
    bottom: {
      title: "Prêt à multiplier l'efficacité de votre boutique ?",
      sub: "Connectez votre boutique en 2 minutes et laissez vos agents IA gérer clients, suivi et stock.",
      primary: "Commencez votre essai gratuit de 14 jours",
      secondary: "Parlez à un expert",
    },
    meta: {
      title: "Tarifs et offres · AgentCloud",
      description:
        "Des offres simples et transparentes pour votre e-commerce. Essai gratuit de 14 jours sans carte bancaire. Starter à partir de 9,99 €/mois et Pro à partir de 99 €/mois.",
    },
  },
};

/** Copie della sezione prezzi per la lingua attiva (fallback inglese). */
export function getPricingCopy(locale: Locale): PricingCopy {
  return PRICING_COPY[locale] ?? PRICING_COPY.en;
}
