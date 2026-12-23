import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "Centre d'aide et documentation",
  title: "Comment pouvons-nous vous aider aujourd'hui ?",
  subtitle:
    "Trouvez des guides rapides, des réponses aux questions courantes ou contactez directement notre équipe.",
  searchPlaceholder: "Cherchez un sujet, une intégration, les crédits...",
  clear: "Effacer",
  faqTitle: "Questions fréquentes",
  faqSubtitle: "Les réponses aux questions les plus courantes",
  filteredBy: "Filtré par : {category}",
  showAll: "Tout afficher",
  noResults: "Aucun résultat trouvé",
  noResultsHint: "Essayez un autre terme de recherche ou parcourez les catégories ci-dessus.",
  contactTitle: "Vous n'avez pas trouvé ce que vous cherchiez ?",
  contactText:
    "Écrivez-nous : nous répondons sous un jour ouvré pour la configuration, les problèmes techniques ou les questions commerciales.",
  contactCta: "Contacter le support",
  plansCta: "Voir les forfaits",
  categories: {
    "getting-started": {
      title: "Premiers pas",
      desc: "Un guide rapide pour commencer à utiliser AgentCloud et configurer votre espace de travail.",
    },
    agents: {
      title: "Agents IA",
      desc: "Personnalisation, instructions, autonomie et gestion des agents.",
    },
    integrations: {
      title: "Intégrations",
      desc: "Connectez Shopify, Google, Slack, HubSpot et les autres outils pris en charge.",
    },
    credits: {
      title: "Forfaits et crédits",
      desc: "Facturation, changement de forfait, consommation des crédits et gestion de l'abonnement.",
    },
    api: {
      title: "API et développeurs",
      desc: "Ce qui est disponible aujourd'hui et comment demander des intégrations sur mesure.",
    },
    security: {
      title: "Sécurité et confidentialité",
      desc: "Protection des données, GDPR, gestion des accès et chiffrement.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Qu'est-ce qu'AgentCloud et comment ça marche ?",
      a: "AgentCloud est une plateforme d'agents IA prêts à l'emploi pour les ventes, le support client, le marketing et les opérations. Chaque agent est spécialisé dans des tâches précises et se connecte aux outils que vous utilisez déjà, comme Shopify, Gmail, Google Calendar, Slack et HubSpot.",
    },
    {
      category: "getting-started",
      q: "Comment activer mon premier agent ?",
      a: "Créez un compte, choisissez un agent dans le catalogue, connectez les intégrations dont vous avez besoin et suivez la configuration guidée. Aucun code n'est nécessaire : vous connectez votre boutique en 5 minutes environ et l'agent est aussitôt opérationnel.",
    },
    {
      category: "agents",
      q: "Comment personnaliser les instructions et l'autonomie ?",
      a: "Depuis la page de l'agent et les paramètres, vous pouvez définir les instructions, le ton et le niveau d'autonomie. Les actions qui modifient des données peuvent nécessiter votre approbation avant d'être exécutées.",
    },
    {
      category: "agents",
      q: "Peut-il analyser mes concurrents et me trouver de nouveaux clients ?",
      a: "Oui. L'Agent Recherche étudie sur le web les concurrents de votre niche : prix, services et avis, avec la source de chaque donnée. Il peut aussi chercher des clients potentiels et de petites entreprises de la même niche avec qui collaborer, et vous remet la liste avec les sources. C'est vous qui décidez qui contacter et qui envoyez le message.",
    },
    {
      category: "integrations",
      q: "Comment connecter Shopify ou mon compte Google ?",
      a: "Allez dans Intégrations, choisissez le fournisseur et autorisez l'accès avec OAuth. Chaque connexion est chiffrée et peut être révoquée en un clic. La liste à jour et l'état des connexions se trouvent sur la page Intégrations.",
    },
    {
      category: "credits",
      q: "Comment fonctionnent les crédits ?",
      a: "Les forfaits payants comprennent un quota mensuel de crédits ; le forfait Free est un essai de 7 jours avec 1 000 crédits partagés entre tous les agents. Après l'essai, vous restez sur le forfait Free avec l'assistant, 5 messages par jour. Depuis le menu du compte, vous pouvez voir les crédits restants, passer à un forfait supérieur ou acheter un pack.",
    },
    {
      category: "security",
      q: "Mes données et mes conversations sont-elles protégées ?",
      a: "Oui : le trafic est chiffré, chaque compte ne voit que ses propres données et les connexions peuvent être révoquées. Les données ne servent pas à entraîner des modèles publics. Les détails figurent dans la Politique de confidentialité et les Conditions.",
    },
    {
      category: "api",
      q: "Puis-je intégrer AgentCloud via des API ou des webhooks ?",
      a: "L'accès aux API et les webhooks ne sont pas encore ouverts à tous. Si vous avez besoin d'une intégration sur mesure, contactez-nous via le formulaire : nous l'étudierons avec vous.",
    },
  ],
};

export default copy;
