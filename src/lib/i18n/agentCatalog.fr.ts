/**
 * Overlay français du catalogue d'agents (slug → champs d'affichage localisés).
 *
 * Le contenu canonique vit dans `src/lib/agents.ts` en anglais ; ces données le
 * remplacent via `localizeAgent()` lorsque la langue active est le français.
 * Le badge n'est volontairement PAS ici : c'est une propriété canonique de
 * l'agent, traduite par `localizeBadge()` dans `./agentCatalog.ts`.
 */
import type { AgentLocalization } from "./agentCatalog";

export const AGENT_LOCALIZATIONS_FR: Record<string, AgentLocalization> = {
  "email-manager": {
    name: "Agent Gestion des E-mails",
    shortName: "Agent Gestion des E-mails",
    category: "Business et opérations",
    description:
      "Range ta boîte mail, ne rate jamais un engagement important et reçois un résumé quotidien.",
    longDescription:
      "L'agent Gestionnaire d'emails met de l'ordre dans ta boîte de réception et garde chaque engagement sous contrôle. Il trie les messages entrants, étiquette et archive ce qui compte, rédige des réponses claires à approuver et repère échéances, réunions et relances cachées dans les conversations, en les transformant en tâches suivies avec rappels. Il résume la journée dans un bref digest, signale ce qui demande une décision et suit chaque relance jusqu'à son terme. Connecté à Gmail, Google Agenda, Outlook et Slack, il te fait gagner des heures de gestion d'emails chaque semaine : réponds à ce qui compte et aucun rendez-vous important ne t'échappe.",
    industry: "Fondateurs, dirigeants et professionnels",
    tasks: [
      "Tri de la boîte mail",
      "Brouillons de réponse",
      "Suivi des engagements",
      "Résumé quotidien des emails",
    ],
    workflow: [
      "Analyse la boîte mail",
      "Trie et archive",
      "Suit les engagements",
      "Remet le résumé quotidien",
    ],
  },
  "business-manager": {
    name: "Agent Gestion d'Activité",
    shortName: "Agent Gestion d'Activité",
    category: "Business et opérations",
    description:
      "Un COO dans le chat : rapports, planification et aide à la décision.",
    longDescription:
      "Le Gestionnaire d'Activité agit comme un chef de cabinet pour entrepreneurs et fondateurs. Il lit tes données opérationnelles, rédige des rapports de direction, coordonne le travail entre équipes et soutient la planification et la décision. Connecté à Google Agenda, Gmail, Sheets et Slack, il transforme des feuilles dispersées et des mises à jour de statut en une vision claire de l'activité – pour que les dirigeants aient les chiffres et le récit nécessaires pour décider plus vite et faire grandir l'entreprise sans rien laisser de côté.",
    industry: "PME et fondateurs",
    tasks: [
      "Rapports de direction",
      "Analyse des données opérationnelles",
      "Coordination transversale",
      "Recommandations stratégiques",
    ],
    workflow: [
      "Synchronise Sheets + Agenda",
      "Analyse les KPI",
      "Crée le rapport de direction",
      "Propose des actions prioritaires",
    ],
  },
  "seo-agent": {
    name: "Agent Contenu SEO",
    shortName: "Agent SEO",
    category: "Marketing et ventes",
    description:
      "Rédige des articles structurés et optimisés pour les mots-clés qui se positionnent vraiment.",
    longDescription:
      "L'agent Contenu SEO recherche les sujets, analyse sur quoi se positionnent les concurrents et produit des articles complets et optimisés pour les mots-clés. Il planifie l'architecture H1/H2, intègre les mots-clés cibles naturellement et ajoute automatiquement les méta-descriptions et liens internes. Connecté à Google Analytics, Google Docs et Notion, il aide l'équipe contenu à publier plus, se positionner plus vite et mieux convertir – chaque article étant ciblé sur une intention de recherche réelle.",
    industry: "Équipes de marketing de contenu",
    tasks: [
      "Recherche de mots-clés",
      "Analyse des concurrents",
      "Rédaction d'articles",
      "Optimisation des méta-données",
    ],
    workflow: [
      "Trouve les mots-clés",
      "Étudie les concurrents",
      "Rédige l'article",
      "Optimise les méta-données",
    ],
  },
  "personal-assistant": {
    name: "Agent Organisation Personnelle",
    shortName: "Agent Organisation",
    category: "Business et opérations",
    description:
      "Planifie ta journée, vide ta liste de tâches et récupère des heures chaque semaine.",
    longDescription:
      "L'Assistant Personnel organise ta journée comme le ferait une excellente assistante. Il planifie le calendrier, gère les listes de tâches, résume notes et documents, bloque du temps pour le travail profond et suggère de manière proactive par où commencer. Connecté à Google Agenda, Gmail, Notion et Slack, il garde sur la bonne voie les professionnels et solopreneurs très occupés – en te faisant gagner plusieurs heures par semaine grâce à la gestion des petites logistiques du quotidien.",
    industry: "Professionnels et solopreneurs",
    tasks: [
      "Planification de la journée",
      "Gestion des tâches",
      "Recherche et synthèse",
      "Brouillons et documents",
    ],
    workflow: [
      "Écoute la demande",
      "Organise les tâches",
      "Exécute avec les outils",
      "Propose les prochaines étapes",
    ],
  },
  "calendar-booking": {
    name: "Agent de Réservation",
    shortName: "Agent de Réservation",
    category: "Business et opérations",
    description:
      "Trouve les créneaux libres, réserve les réunions et envoie les invitations automatiquement.",
    longDescription:
      "L'agent de Réservation gère la planification de bout en bout. Il cherche la disponibilité dans les agendas des participants, propose les meilleurs créneaux, réserve la réunion, confirme les présences et ajoute le lien de visioconférence. Connecté à Google Agenda, Outlook et Slack, il met fin à l'éternel échange « quand es-tu dispo ? » – un vrai gain de temps pour la vente conseil, les services et toute équipe qui vit de rendez-vous.",
    industry: "Équipes de planification et réunions",
    tasks: [
      "Recherche de disponibilité",
      "Proposition de créneaux",
      "Réservation d'événements",
      "Liens vidéo automatiques",
    ],
    workflow: [
      "Vérifie la disponibilité",
      "Propose les créneaux",
      "Confirme les détails",
      "Réserve et confirme",
    ],
  },
  "lead-capture": {
    name: "Agent de Capture de Leads",
    shortName: "Agent Leads",
    category: "Marketing et ventes",
    description:
      "Capture chaque lead, enrichis-le et préviens les ventes en quelques secondes.",
    longDescription:
      "L'agent de Capture de Leads ne laisse jamais filer un prospect. Il collecte les coordonnées depuis formulaires, chat et site web, enrichit les contacts avec des données firmographiques et contextuelles et alerte l'équipe commerciale via Slack avec l'étape suivante recommandée. Connecté à Slack, HubSpot, Google Sheets et Google Forms, il transforme tes sources de leads en un pipeline toujours actif – pour que les ventes réagissent immédiatement et qu'aucune demande entrante ne reste sans réponse.",
    industry: "Ventes et génération de leads",
    tasks: [
      "Capture des leads",
      "Enrichissement des contacts",
      "Alerte de l'équipe commerciale",
      "Résumé du lead",
    ],
    workflow: [
      "Identifie le lead",
      "Valide les données",
      "Enrichit le contact",
      "Prévient les ventes",
    ],
  },
  "support-agent": {
    name: "Agent de Support",
    shortName: "Agent de Support",
    category: "Service client",
    description:
      "Répond à chaque ticket 24h/24 et ne fait remonter que ce qui exige un humain.",
    longDescription:
      "L'agent de Support résout les problèmes de tes clients 24 heures sur 24. Entraîné sur ta base de connaissances, il répond aux tickets en quelques secondes, rédige des réponses précises, classe chaque problème et ne fait remonter à ton équipe humaine que les cas qui le nécessitent vraiment. Connecté à Gmail, Shopify et Slack, il réduit nettement le temps de première réponse et le backlog de tickets – un support rapide et constant sans augmenter les effectifs.",
    industry: "Équipes de service client",
    tasks: [
      "Réponses 24h/24",
      "Classification des tickets",
      "Brouillons de réponse",
      "Remontée des cas complexes",
    ],
    workflow: [
      "Lit le ticket",
      "Cherche dans la base de connaissances",
      "Rédige la réponse",
      "Fait remonter si nécessaire",
    ],
  },
  copywriter: {
    name: "Agent Rédacteur",
    shortName: "Agent Rédacteur",
    category: "Design et contenu",
    description:
      "Rédige des textes qui convertissent sur landing pages, annonces et emails.",
    longDescription:
      "L'agent Rédacteur écrit les mots qui transforment les visiteurs en clients. Il produit des textes adaptés à chaque plateforme pour les landing pages, annonces, emails et UI produit, avec plusieurs variantes prêtes pour les tests A/B. Intégré à Google Docs, Mailchimp et Notion, il supprime l'attente du freelance et des briefs : l'équipe marketing a des textes alignés sur la marque en quelques minutes et la variété de variantes nécessaire pour vraiment optimiser la conversion.",
    industry: "Équipes marketing et produit",
    tasks: [
      "Textes pour landing pages",
      "Textes pour annonces",
      "Textes pour emails",
      "Microcopie UI",
    ],
    workflow: [
      "Analyse la marque",
      "Définit le ton",
      "Rédige les variantes",
      "Remet pour les tests",
    ],
  },
  "finance-manager": {
    name: "Agent Finances",
    shortName: "Agent Finances",
    category: "E-commerce et finance",
    description:
      "Garde un œil sur factures, dépenses et trésorerie – sans le chaos des feuilles de calcul.",
    longDescription:
      "L'agent Gestionnaire Financier garde les chiffres de ton entreprise en ordre. Il rapproche entrées et sorties, prépare des factures claires et des relances de paiement à approuver, et transforme des données éparses en un briefing de trésorerie en langage simple : ce qui est entré, ce qui est sorti, ce qui arrive à échéance et ce qu'il faut prioriser. Il signale les anomalies au lieu de les cacher, se connecte à Google Drive, Excel et Slack, et n'invente jamais de chiffres – pour que fondateurs et petites équipes aient une vision financière fiable en quelques minutes plutôt que le chaos des feuilles de calcul.",
    industry: "PME et fondateurs",
    tasks: [
      "Factures et paiements",
      "Suivi des dépenses",
      "Rapport de trésorerie",
      "Relances de paiement",
    ],
    workflow: [
      "Rapproche les données",
      "Suit les dépenses",
      "Prépare les factures",
      "Rapporte la trésorerie",
    ],
  },
  "shopify-agent": {
    name: "Agent Shopify",
    shortName: "Agent Shopify",
    category: "E-commerce et finance",
    description:
      "Recherche des produits, crée des liens de panier et consulte les commandes de ta boutique.",
    longDescription:
      "L'agent Shopify gère le commerce conversationnel de ta boutique. Il recherche dans le catalogue, génère des liens directs de panier pour des variantes précises, consulte le statut des commandes en toute sécurité avec numéro de commande et email, et indique la disponibilité en quelques secondes. Connecté à ta boutique Shopify, à Slack et à l'email, il donne à l'acheteur la réponse et l'étape suivante instantanément – transformant une question produit en véritable lien d'achat plutôt qu'en conversation sans issue.",
    industry: "Boutiques Shopify",
    tasks: [
      "Recherche de produits",
      "Liens de panier",
      "Statut des commandes",
      "Sécurité des données",
    ],
    workflow: [
      "Analyse les meilleures ventes",
      "Suggère les produits",
      "Génère un checkout rapide",
      "Envoie la confirmation au client",
    ],
  },
  // ─── Nouveaux agents du catalogue étendu (10 disponibles + 5 bientôt) ───────
  "quote-agent": {
    name: "Agent de Devis",
    shortName: "Agent de Devis",
    category: "E-commerce et finance",
    description:
      "Recueille les besoins en chat, calcule sous-total, TVA et remises et envoie des devis formels par email.",
    longDescription:
      "L'agent de Devis guide les clients potentiels dans la définition des prestations demandées, génère instantanément une estimation transparente avec calcul des taxes et, à la demande de l'utilisateur, envoie une proposition formelle par email avec un récapitulatif en pièce jointe.",
    industry: "PME, artisans, ateliers et agences",
    tasks: [
      "Collecte des spécifications du projet",
      "Calcul détaillé du sous-total et de la TVA",
      "Application de remises personnalisées",
      "Envoi du devis formel par email",
    ],
    workflow: [
      "Collecte les lignes de dépenses",
      "Calcule le total et les taxes",
      "Montre l'aperçu au client",
      "Envoie la proposition par email",
    ],
  },
  "reviews-agent": {
    name: "Agent d'Avis",
    shortName: "Agent d'Avis",
    category: "Service client",
    description:
      "Lit les avis que tu colles ou importes, détecte le sentiment et prépare des réponses personnalisées et empathiques.",
    longDescription:
      "L'agent d'Avis protège et valorise la réputation de ton établissement ou de ton activité. Il analyse les avis que tu lui donnes, repère les critiques récurrentes et propose des réponses aimables et précises, que tu publies toi-même. La connexion directe à Google Business Profile arrive bientôt.",
    industry: "Restaurants, hôtels, commerces et commerces locaux",
    tasks: [
      "Analyse des avis",
      "Analyse du sentiment client",
      "Brouillons de réponse personnalisés",
      "Traitement rapide des critiques",
    ],
    workflow: [
      "Lit les avis partagés",
      "Analyse le ton et la note",
      "Rédige une réponse professionnelle",
      "Te remet la réponse à publier",
    ],
  },
  "hr-recruiter": {
    name: "Agent RH & Recrutement",
    shortName: "Agent RH",
    category: "Business et opérations",
    description:
      "Automatise le recrutement : screening des CV, préqualification des candidats et planification des entretiens.",
    longDescription:
      "L'agent RH & Recrutement accélère le processus d'embauche de ton entreprise. Il analyse les CV reçus en les comparant aux exigences du poste, formule des questions de préqualification et planifie les premiers entretiens dans l'Agenda.",
    industry: "PME en croissance, agences et services RH",
    tasks: [
      "Screening automatique des CV",
      "Comparaison compétences / fiche de poste",
      "Communication et retours aux candidats",
      "Planification des entretiens",
    ],
    workflow: [
      "Reçoit les candidatures",
      "Extrait les compétences clés",
      "Évalue l'adéquation",
      "Planifie le premier entretien",
    ],
  },
  "social-media-agent": {
    name: "Agent Réseaux Sociaux",
    shortName: "Agent Réseaux Sociaux",
    category: "Design et contenu",
    description:
      "Planifie le calendrier éditorial, crée des légendes engageantes, suggère des hashtags et analyse les tendances.",
    longDescription:
      "L'agent Réseaux Sociaux est ton rédacteur et planner dédié pour Instagram, LinkedIn, TikTok et Facebook. Il propose des idées de posts basées sur les tendances du moment, écrit des textes engageants avec des hashtags ciblés et organise le plan éditorial hebdomadaire.",
    industry: "Marques, boutiques, agences et créateurs de contenu",
    tasks: [
      "Plans éditoriaux hebdomadaires",
      "Textes pour posts Instagram et LinkedIn",
      "Recherche de hashtags et tendances du secteur",
      "Adaptation des formats par canal",
    ],
    workflow: [
      "Repère les sujets tendance",
      "Rédige des textes avec appel à l'action",
      "Sélectionne les meilleurs hashtags",
      "Planifie dans le calendrier social",
    ],
  },
  "inventory-logistics": {
    name: "Agent Stocks & Logistique",
    shortName: "Agent Logistique",
    category: "E-commerce et finance",
    description:
      "Surveille les stocks en entrepôt, alerte sur les produits en rupture imminente et suit les expéditions fournisseurs.",
    longDescription:
      "L'agent Stocks & Logistique évite les ruptures de stock et les retards de livraison. Il vérifie les niveaux d'entrepôt en temps réel, calcule le meilleur moment de réapprovisionnement et suit les expéditions en transit, en signalant les problèmes à l'avance.",
    industry: "E-commerce, revendeurs et entrepôts physiques",
    tasks: [
      "Contrôle des niveaux de stock",
      "Alertes automatiques de stock bas",
      "Prévision des volumes de réapprovisionnement",
      "Suivi du statut des expéditions",
    ],
    workflow: [
      "Vérifie le stock actuel",
      "Calcule la vitesse de vente",
      "Alerte sur les articles critiques",
      "Rédige la commande fournisseur",
    ],
  },
  "webdev-agent": {
    name: "Agent Développement Web",
    shortName: "Agent Développement Web",
    category: "Développement",
    description:
      "Explore votre code, planifie, modifie les fichiers et livre les changements en pull request sur GitHub.",
    longDescription:
      "L'Agent Développement Web est un binôme de développement pour votre projet web. Liez un dépôt GitHub depuis le chat : il lit le README et le vrai code source, propose un plan court, fait des modifications ciblées sur une branche dédiée, exécute le lint, le build et les tests du projet, puis ouvre une pull request avec une description claire. Vous validez chaque écriture avant qu'elle ne touche votre code : rien n'atteint la branche principale sans revue. Pas de dépôt lié ? Il relit quand même le code, explique les erreurs et rédige fonctions, extraits et plans de refactoring dans le chat.",
    industry: "Founders solos, makers indépendants et petites équipes sans développeurs dédiés",
    tasks: [
      "Exploration du code et plans d'implémentation courts",
      "Modifications ciblées sur une branche dédiée",
      "Lint, type-check, build et tests avant la livraison",
      "Pull request avec quoi, pourquoi, comment tester et risques",
    ],
    workflow: [
      "Liez le dépôt et décrivez le changement",
      "L'agent explore le code et propose un plan",
      "Les modifications arrivent sur une branche de feature, validation par validation",
      "L'agent vérifie et ouvre la pull request",
    ],
  },
  "order-shipping-manager": {
    name: "Agent Commandes et Livraisons",
    shortName: "Agent Commandes et Livraisons",
    category: "E-commerce et finance",
    industry: "Boutiques en ligne, marques e-commerce et marketplaces",
    description:
      "Suit les commandes et livraisons de votre boutique, signale les retards et prépare les mises à jour de suivi pour vos clients.",
    longDescription:
      "Le Suivi des Commandes et Livraisons accompagne chaque achat du checkout à la livraison. Il lit dans Shopify ou WooCommerce le statut des commandes, l'expédition et les numéros de suivi, repère les commandes en retard ou bloquées et prépare pour vos clients des mises à jour claires, envoyées seulement après votre validation.",
    tasks: [
      "Statut des commandes et de l'expédition en un coup d'œil",
      "Numéros et liens de suivi de votre boutique",
      "Alertes sur les commandes en retard ou non expédiées",
      "E-mails de mise à jour aux clients, envoyés après votre validation",
    ],
    workflow: [
      "Lit les commandes de la boutique",
      "Vérifie expédition et suivi",
      "Signale les commandes en retard ou bloquées",
      "Prépare les mises à jour pour votre validation",
    ],
  },
  "cart-recovery-agent": {
    name: "Agent Marketing & Récupération de Paniers",
    shortName: "Agent Marketing",
    category: "Marketing et ventes",
    industry: "Marques e-commerce, boutiques DTC et commerçants en ligne",
    description:
      "Trouve les checkouts abandonnés de votre boutique, crée des codes de réduction et liens panier personnels et envoie les e-mails de relance après votre validation.",
    longDescription:
      "L'Assistant Marketing transforme les checkouts abandonnés en ventes. Il lit dans Shopify les checkouts non finalisés, crée pour chaque client un code de réduction et un lien panier personnels et prépare les e-mails de relance, envoyés depuis votre Gmail. Vous validez tout le groupe en un clic, et le tableau de bord compte les paniers récupérés avec ses codes.",
    tasks: [
      "Checkouts abandonnés lus dans votre boutique Shopify",
      "Codes de réduction et liens panier personnels",
      "E-mails de relance depuis votre Gmail, validés en un clic",
      "Décompte des paniers récupérés avec ses codes de réduction",
    ],
    workflow: [
      "Lit les checkouts abandonnés",
      "Crée un code de réduction et un lien panier par client",
      "Envoie les e-mails de relance après validation",
      "Compte les paniers récupérés",
    ],
  },
  "network-marketing": {
    name: "Agent Network Marketing",
    shortName: "Agent Network Marketing",
    category: "Marketing et ventes",
    industry: "Vendeurs à domicile, network marketers et chefs d'équipe",
    description: "Ton assistant pour les contacts, les relances, les présentations et l'équipe : plus de vraies conversations, zéro spam, toujours conforme.",
    longDescription: "L'Agent Network Marketing est le coach et l'assistant opérationnel des vendeurs indépendants et des chefs d'équipe. Il organise la liste de contacts avec des rappels de relance, rédige des messages personnalisés (toujours avec ton accord), planifie les présentations, gère les clients et les réassorts, accompagne les nouveaux distributeurs avec des plans à 30/60/90 jours et vérifie chaque brouillon : aucune promesse de revenus, aucune allégation santé, aucun spam.",
    tasks: [
      "Liste de contacts et pipeline avec rappels",
      "Brouillons de prise de contact et de relance (avec accord)",
      "Invitations et réservation de présentations",
      "Intégration et coaching des nouveaux distributeurs",
    ],
    workflow: [
      "Construis la liste de contacts",
      "Rédige des messages conformes",
      "Réserve la présentation",
      "Relance et développe l'équipe",
    ],
  },
  "email-agent": {
    name: "Agent E-mail",
    shortName: "Agent E-mail",
    category: "Business et opérations",
    industry: "Toute entreprise submergée par les e-mails",
    description: "Lit, classe et gère les e-mails opérationnels : réponses IA, brouillons et escalade de l'essentiel.",
    longDescription: "L'Agent E-mail vide ta boîte de réception sans travail répétitif. Il classe chaque message entrant, répond aux demandes courantes, extrait les demandes et les tâches, prépare des brouillons prêts à envoyer et ne fait remonter que les e-mails importants qui demandent une décision humaine. Connecté à Gmail et Outlook, il apprend ton ton et tes priorités semaine après semaine.",
    tasks: [
      "Classement automatique des e-mails",
      "Réponses générées par IA",
      "Extraction des demandes et des tâches",
      "Brouillons et escalade intelligente",
    ],
    workflow: [
      "Lit le courrier entrant",
      "Classe par intention",
      "Rédige ou répond automatiquement",
      "Fait remonter l'essentiel",
    ],
  },
  "whatsapp-agent": {
    name: "Agent WhatsApp",
    shortName: "Agent WhatsApp",
    category: "Service client",
    industry: "Commerces de proximité, cabinets, boutiques et services",
    description: "Gère automatiquement les conversations WhatsApp : répond, qualifie les prospects et réserve les rendez-vous.",
    longDescription: "L'Agent WhatsApp rejoint tes clients là où ils sont déjà. Il répond tout de suite aux questions fréquentes, qualifie les nouveaux prospects avec des relances naturelles, recueille les informations dont ton équipe a besoin, réserve les rendez-vous dans ton agenda et passe la main à une personne quand c'est nécessaire, en enregistrant chaque prospect dans ton CRM.",
    tasks: [
      "Réponses immédiates aux clients",
      "Qualification des prospects dans le chat",
      "Prise de rendez-vous",
      "Passage de relais à un opérateur humain",
    ],
    workflow: [
      "Répond au premier message",
      "Comprend le besoin",
      "Réserve ou recueille les informations",
      "Passe le relais ou enregistre dans le CRM",
    ],
  },
  "invoice-agent": {
    name: "Agent Factures",
    shortName: "Agent Factures",
    category: "E-commerce et finance",
    industry: "Indépendants, PME et agences",
    description: "Automatise tout le cycle de facturation : création, extraction des données, envoi et relances d'impayés.",
    longDescription: "L'Agent Factures boucle le cycle du travail terminé à l'argent encaissé. Il crée des factures claires à partir de tes documents, vérifie les totaux et les données fiscales, les envoie aux clients, suit l'état des paiements et relance les factures en retard avec des rappels automatiques courtois, pour que rien ne passe à la trappe et que ta trésorerie reste saine.",
    tasks: [
      "Création des factures",
      "Extraction des données des documents",
      "Envoi et suivi client",
      "Relances de paiements en retard",
    ],
    workflow: [
      "Extrait les données de facturation",
      "Crée la facture",
      "L'envoie au client",
      "Suit et relance",
    ],
  },
  "analytics-agent": {
    name: "Agent Analyse de Données",
    shortName: "Agent Analyse de Données",
    category: "IA et données",
    industry: "E-commerce, équipes marketing et fondateurs",
    description: "Transforme les données de l'entreprise en décisions : rapports de KPI, anomalies et recommandations claires.",
    longDescription: "L'Agent Analyse de Données surveille tes chiffres à ta place. Connecté à Google Analytics, Sheets, Shopify et ton CRM, il produit des rapports quotidiens et hebdomadaires avec les KPI, les changements de tendance et les anomalies, expliqués simplement avec des actions concrètes. Ton point du lundi s'écrit tout seul.",
    tasks: [
      "Rapports de KPI quotidiens et hebdomadaires",
      "Détection d'anomalies et de tendances",
      "Comparaison entre périodes",
      "Recommandations en langage clair",
    ],
    workflow: [
      "Synchronise les sources de données",
      "Calcule les KPI et les écarts",
      "Signale les anomalies",
      "Rédige le point",
    ],
  },
  "crm-agent": {
    name: "Agent CRM",
    shortName: "Agent CRM",
    category: "Marketing et ventes",
    industry: "Équipes commerciales et agences",
    description: "Tient ton CRM à jour tout seul : prospects, contacts, opportunités et suggestions de relance.",
    longDescription: "L'Agent CRM met fin aux pipelines à l'arrêt. Il crée des prospects depuis chaque canal, met à jour contacts et opportunités au fil de l'eau, note et attribue les prospects aux bons commerciaux, enregistre chaque activité et te signale les prospects endormis avec des relances suggérées. Associé à l'Agent de Capture de Leads, le pipeline tourne tout seul.",
    tasks: [
      "Création et attribution des prospects",
      "Mise à jour des contacts et opportunités",
      "Historique des activités",
      "Suggestions pour les prospects inactifs",
    ],
    workflow: [
      "Capte chaque signal",
      "Met à jour les fiches",
      "Note et attribue",
      "Suggère la prochaine action",
    ],
  },
  "document-agent": {
    name: "Agent Documents",
    shortName: "Agent Documents",
    category: "IA et données",
    industry: "Agences, cabinets et PME qui travaillent avec des contrats",
    description: "Comprend chaque document : lit les PDF, extrait les données, résume et répond aux questions.",
    longDescription: "L'Agent Documents lit pour toi devis, contrats, factures et manuels. Importe n'importe quel PDF et obtiens des données structurées, des comparaisons côte à côte, des résumés clairs et des réponses fondées sur le document, puis transforme le résultat en un nouveau document prêt à envoyer.",
    tasks: [
      "Lecture et résumé de PDF",
      "Extraction de données structurées",
      "Comparaison de documents",
      "Questions-réponses sur tes fichiers",
    ],
    workflow: [
      "Importe le document",
      "Extrait les données clés",
      "Résume et compare",
      "Génère le résultat",
    ],
  },
  "research-agent": {
    name: "Agent Recherche",
    shortName: "Agent Recherche",
    category: "IA et données",
    industry: "Fondateurs, marketeurs et analystes",
    description: "Recherche tout automatiquement : cherche, compare et vérifie, avec des rapports sourcés.",
    longDescription: "L'Agent Recherche fait le travail de fond pour toi. Demande-lui les principaux concurrents d'un marché : il cherche sur le web, ouvre et lit les sources, relève prix, services et avis, compare le tout, vérifie les affirmations et livre un rapport structuré avec ses sources, prêt pour ta prochaine décision.",
    tasks: [
      "Veille concurrentielle sur le web",
      "Comparaison des prix et des avis",
      "Vérification des sources",
      "Rapports structurés avec citations",
    ],
    workflow: [
      "Cherche sur le web",
      "Ouvre et lit les sources",
      "Compare et vérifie",
      "Livre le rapport",
    ],
  },
  "web-store-architect": {
    name: "Agent Web & Boutique",
    shortName: "Agent Web & Boutique",
    category: "Design et contenu",
    description:
      "Construit votre landing page ou votre boutique à partir de votre brief : mise en page moderne, textes écrits pour vos clients, paiement et collecte de contacts déjà branchés.",
    longDescription:
      "L'Architecte Web & Boutique transforme le brief du projet et votre kit de marque en un site qui convertit. Il compose les pages à partir d'une bibliothèque de sections soignées (hero, bénéfices, avis, produits, FAQ, collecte de contacts), rédige les textes pour votre client cible et applique votre palette et votre ton. Le paiement passe par Shopify, WooCommerce ou un lien de paiement, et les nouveaux contacts arrivent directement aux autres agents du projet. Demandez des modifications dans le chat et exportez le site quand vous voulez.",
    industry: "Marques, boutiques et entreprises de services qui ont besoin d'un site qui vend",
    tasks: ["Landing pages et boutiques créées depuis votre brief", "Textes pour le hero, les bénéfices, les fiches produit et la FAQ", "Paiement et collecte de contacts reliés au projet", "Modifications dans le chat, chaque version conservée"],
    workflow: ["Décrivez le projet ou partez de votre brief", "L'agent propose structure, textes et style", "Demandez des modifications et comparez les versions", "Exportez ou publiez le site"],
  },
};
