import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "Si Google affiche « application non validée » : cliquez sur Paramètres avancés → Accéder à AgentCloud (Advanced → Go to AgentCloud) pour continuer en toute sécurité.";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Connectez votre boutique : l'agent lit les produits, crée des paniers et vérifie les commandes.",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Gardez l'adresse de votre boutique sous la main : ex. votre-boutique.myshopify.com. Vous devez être administrateur de la boutique." },
      { title: "Connecter", desc: "Cliquez sur Connecter → saisissez le domaine → autorisez sur Shopify (un clic)." },
      { title: "Essayer", desc: "Revenez ici : vous verrez Connecté. Demandez à l'agent : trouve un produit ou crée un panier." },
    ],
    needHelp: "En cas d'erreur, vérifiez le domaine et que l'application AgentCloud est bien approuvée.",
  },
  github: {
    provider: "github",
    whatItDoes: "Connectez GitHub : l'agent lit les dépôts, les PR et les issues.",
    time: "1 min",
    steps: [
      { title: "Préparer", desc: "Il vous faut un compte GitHub. Connectez-vous à github.com avant de commencer." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez AgentCloud sur GitHub → revenez ici." },
      { title: "Essayer", desc: "Connecté. Demandez : liste mes dépôts ou crée une issue." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Connectez ClickUp : l'agent crée des tâches et organise vos projets.",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Il vous faut un compte ClickUp : le forfait Free convient aussi. Connectez-vous d'abord à clickup.com." },
      { title: "Connecter", desc: "Cliquez sur Connecter → choisissez le Workspace à autoriser → revenez ici." },
      { title: "Essayer", desc: "Connecté. Demandez : crée une tâche de test dans mon espace." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Connectez Asana : l'agent crée des tâches et met à jour les projets.",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Il vous faut un compte Asana. Connectez-vous d'abord à app.asana.com." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez AgentCloud sur Asana → revenez ici." },
      { title: "Essayer", desc: "Connecté. Demandez : crée une tâche de test dans mon projet." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Connectez votre messagerie : l'agent lit, trie et rédige des brouillons de réponse.",
    time: "1 min",
    steps: [
      { title: "Préparer", desc: "Utilisez votre compte Google. Aucun mot de passe à copier." },
      { title: "Connecter", desc: "Cliquez sur Connecter Google → autorisez Gmail et Calendar (écran Google)." },
      { title: "Essayer", desc: "Vous verrez l'adresse connectée. Demandez : trie les e-mails du jour." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Connectez votre agenda : l'agent planifie des rendez-vous et vérifie les disponibilités.",
    time: "1 min",
    steps: [
      { title: "Préparer", desc: "Le même compte Google que pour Gmail. Un seul compte suffit." },
      { title: "Connecter", desc: "Cliquez sur Connecter Google → autorisez l'accès à l'agenda." },
      { title: "Essayer", desc: "Connecté. Essayez : ajoute un événement demain à 15 h." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Connectez votre CRM : l'agent lit et crée des contacts.",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Il vous faut un compte HubSpot (le gratuit convient). Connectez-vous d'abord." },
      { title: "Connecter", desc: "Cliquez sur Connecter → choisissez le compte HubSpot → autorisez." },
      { title: "Essayer", desc: "Connecté. Demandez à Lead Capture : crée un contact de test." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Connectez vos pages Notion : l'agent lit, crée et met à jour des documents.",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Ouvrez Notion et préparez votre espace de travail." },
      { title: "Connecter", desc: "Cliquez sur Connecter → sélectionnez les pages à partager → autorisez." },
      { title: "Essayer", desc: "Connecté. Demandez : crée une note dans Notion avec le résumé du jour." },
    ],
    needHelp: "Si vous ne voyez aucune page, partagez-les avec l'intégration AgentCloud dans Notion.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Connectez Google Sheets : l'agent lit, écrit et crée des rapports.",
    time: "1 min",
    steps: [
      { title: "Préparer", desc: "Un compte Google. Aucun fichier à importer." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez Sheets (feuilles de calcul) sur Google." },
      { title: "Essayer", desc: "Connecté. Essayez : lis la dernière ligne de ma feuille de ventes." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Connectez Slack : l'agent envoie des notifications à votre équipe.",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Vous devez être administrateur ou avoir le droit d'ajouter des applications sur Slack." },
      { title: "Connecter", desc: "Cliquez sur Connecter → choisissez l'espace de travail → autorisez le bot." },
      { title: "Essayer", desc: "Connecté. Demandez : préviens l'équipe sur Slack du nouveau lead." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Connectez Google Drive : l'agent trouve vos fichiers et lit leur contenu.",
    time: "1 min",
    steps: [
      { title: "Préparer", desc: "Un compte Google. Aucun fichier à importer." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez Google Drive. Vous verrez deux éléments : lecture des fichiers et création de fichiers." },
      { title: "Essayer", desc: "Connecté. Demandez : trouve mon document de budget et résume-le." },
    ],
    needHelp: "Si un fichier n'apparaît pas, vérifiez qu'il n'est pas dans la corbeille et que l'agent a l'autorisation de lecture.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Connectez Airtable : l'agent lit vos bases, tables et enregistrements.",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Un compte Airtable. Au moins une base doit être partagée avec l'intégration." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez sur Airtable → choisissez les bases à partager." },
      { title: "Essayer", desc: "Connecté. Demandez : combien de tables contient ma base CRM ? Puis : liste les enregistrements avec Statut : Ouvert." },
    ],
    needHelp: "Si une base n'apparaît pas, n'oubliez pas qu'elle doit être partagée avec l'intégration : ouvrez la base → Partager (Share) → ajoutez l'intégration.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Connectez Trello : l'agent lit vos tableaux et vos cartes, avec leurs échéances.",
    time: "1 min",
    steps: [
      { title: "Préparer", desc: "Un compte Trello. Rien à préparer : il suffit d'autoriser." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez sur Trello → Autoriser (Allow). La connexion dure 30 jours." },
      { title: "Essayer", desc: "Connecté. Demandez : quels tableaux ai-je ? Puis : liste les cartes à échéance cette semaine." },
    ],
    needHelp: "Le jeton Trello expire après 30 jours et ne se renouvelle pas tout seul : quand l'agent vous signale que la connexion a expiré, cliquez de nouveau sur Connecter.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Connectez WooCommerce : l'agent lit les produits, les commandes et les clients de votre boutique.",
    time: "3 min",
    steps: [
      {
        title: "Préparer",
        desc: "Deux vérifications, sinon rien ne démarre. 1) Réglages → Permaliens (Settings → Permalinks) : choisissez tout sauf « Simple » (Plain), sinon l'adresse d'autorisation n'existe pas et WooCommerce répond 404. 2) Approuvez en tant qu'Administrateur ou Gestionnaire de boutique : avec un rôle inférieur, WooCommerce indique que vous n'avez pas l'autorisation et n'affiche rien.",
      },
      {
        title: "Connecter",
        desc: "Collez UNIQUEMENT le domaine de votre boutique ci-dessous (https://votre-boutique.com, sans /wp-admin) et appuyez sur le bouton. Vous arriverez sur WooCommerce, qui vous indiquera qu'AgentCloud souhaite se connecter à votre boutique, avec des autorisations en lecture seule : vérifiez que le domaine www.agentcloud.agency apparaît en dessous et appuyez sur Approuver (Approve). Vous ne saisissez aucune clé ici : WooCommerce génère les identifiants et nous les envoie après l'approbation.",
      },
      { title: "Essayer", desc: "Connecté. Demandez : quelles commandes sont en cours ? Puis : liste les produits en rupture de stock. Si la carte reste sur « Approbation reçue », rechargez la page : les identifiants arrivent par une requête séparée." },
    ],
    needHelp: "Si l'écran d'autorisation n'apparaît pas : vérifiez les permaliens (Réglages → Permaliens (Settings → Permalinks), pas « Simple » (Plain)) et le rôle de la personne qui approuve (Administrateur ou Gestionnaire de boutique requis). Si l'approbation passe mais que la carte reste en attente, les identifiants ne sont pas encore arrivés : rechargez la page.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Connectez Mailchimp : l'agent lit vos audiences, vos statistiques et vos campagnes.",
    time: "2 min",
    steps: [
      {
        title: "Préparer",
        desc: "Dans Mailchimp, ouvrez Account → Extras → OAuth2 → enregistrez une intégration. Copiez l'API Key et le Client Secret.",
      },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez sur Mailchimp. Aucun forfait payant requis." },
      { title: "Essayer", desc: "Connecté. Demandez : combien de personnes compte mon audience ? Puis : quels sont les résultats de la dernière campagne ?" },
    ],
    needHelp: "Si une audience n'apparaît pas, l'intégration OAuth2 a besoin des autorisations de lecture et d'écriture (Read-Write). Contacts uniquement avec consentement explicite ; la planification et l'envoi de campagnes demandent toujours votre approbation dans le chat et sont bloqués si le contrôle de conformité est au rouge.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Connectez Google Docs : l'agent crée des documents et ajoute du contenu et des tableaux.",
    time: "1 min",
    steps: [
      { title: "Préparer", desc: "Il vous faut un compte Google. Aucun fichier à importer." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez Docs (uniquement les fichiers créés par l'application et ceux que vous ouvrez). Aucun accès à l'ensemble de votre Drive." },
      { title: "Essayer", desc: "Connecté. Demandez : crée un document avec le rapport du jour. Depuis le chat, vous pouvez aussi enregistrer un fichier avec « Enregistrer sur Google Docs »." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Connectez Google Forms : l'agent crée des formulaires de contact, ajoute des questions et lit les réponses.",
    time: "1 min",
    steps: [
      { title: "Préparer", desc: "Il vous faut un compte Google. Réfléchissez au titre et aux questions du formulaire." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez Forms et les réponses (lecture seule pour les réponses)." },
      { title: "Essayer", desc: "Connecté. Demandez : crée un formulaire de contact avec nom, e-mail et message. Chaque formulaire inclut la mention de confidentialité." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Connectez Google Analytics : l'agent lit le trafic, les pages les plus vues et les conversions (lecture seule).",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Il vous faut un compte Google ayant accès à une propriété GA4. Ouvrez analytics.google.com pour vérifier." },
      { title: "Connecter", desc: "Cliquez sur Connecter → autorisez la lecture des données Analytics (lecture seule, aucune modification)." },
      { title: "Essayer", desc: "Connecté. Demandez : quelles propriétés vois-tu ? Puis : comment a évolué le trafic sur les 28 derniers jours ?" },
    ],
    needHelp: "Si vous ne voyez aucune propriété, le compte Google connecté doit avoir accès à la propriété dans GA4 (Administration → Gestion des accès (Admin → Access management)). Seules des données agrégées sont affichées.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Connectez Outlook : l'agent lit vos e-mails, rédige des brouillons de réponse et gère votre calendrier Microsoft.",
    time: "2 min",
    steps: [
      { title: "Préparer", desc: "Il vous faut un compte Microsoft (un compte outlook.com gratuit convient aussi). Connectez-vous à outlook.com avant de commencer." },
      { title: "Connecter", desc: "Cliquez sur Connecter → connectez-vous avec Microsoft → autorisez la messagerie et le calendrier (uniquement ceux-ci, aucun fichier). Vous pouvez le connecter même si vous utilisez déjà Microsoft 365 pour les documents : ce sont deux consentements distincts." },
      { title: "Essayer", desc: "Connecté. Demandez : ai-je des e-mails non lus ? Puis : crée un événement demain à 15 h. L'envoi d'e-mails demande toujours votre approbation dans le chat." },
    ],
    needHelp: "Si vous voyez une erreur d'autorisation, connectez Microsoft Outlook depuis cette page (Microsoft 365 pour les fichiers ne suffit pas). Si Microsoft demande le consentement d'un administrateur, votre organisation l'exige : adressez-vous à votre administrateur informatique.",
  },
};

export default copy;
