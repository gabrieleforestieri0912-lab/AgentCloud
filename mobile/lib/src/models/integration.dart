import 'package:material_ui/material_ui.dart';

/// Catalogo statico delle integrazioni mostrate nella schermata Integrazioni.
///
/// SYNC WITH `src/lib/integrations.ts` (CONNECTABLE_INTEGRATIONS, la lista
/// della griglia web: una voce per brand): nome, categoria, stato `available`
/// e ORDINE devono restare identici alla fonte di verità web, voce per voce
/// nella stessa sequenza (93 voci al 2026-12-08).
///
/// `provider` è l'id del provider OAuth (tabella `tenant_integrations`): le
/// quattro app Microsoft condividono UNA sola connessione (`microsoft`),
/// Outlook ne ha una separata (`microsoft_outlook`), e le app Google senza
/// flusso `/api/integrations/*` (Gmail, Calendar) si collegano via
/// `/api/auth/google/connect`. Corrisponde a `BRAND_TO_PROVIDER` di
/// `src/lib/integrations.ts` (più le due app del flusso Google dedicato).
class Integration {
  final String slug;
  final String name;
  final String brand;
  final String category;
  final bool available;
  final String? agentSlug;
  /// Id provider OAuth quando l'app è collegabile (`null` per "Prossimamente").
  final String? provider;
  final IconData icon;

  const Integration({
    required this.slug,
    required this.name,
    required this.brand,
    required this.category,
    this.available = false,
    this.agentSlug,
    this.provider,
    required this.icon,
  });

  static const List<Integration> all = [
    // Ordine di `CONNECTABLE_INTEGRATIONS` in src/lib/integrations.ts (una voce
    // per brand, la versione collegabile se il brand compare due volte).
    Integration(slug: 'shopify', name: 'Shopify', brand: 'shopify', category: 'E-commerce', available: true, agentSlug: 'shopify-agent', provider: 'shopify', icon: Icons.shopping_bag),
    Integration(slug: 'gmail', name: 'Gmail', brand: 'gmail', category: 'Email Service', available: true, agentSlug: 'email-manager', provider: 'gmail', icon: Icons.mail),
    Integration(slug: 'googlecalendar', name: 'Google Calendar', brand: 'googlecalendar', category: 'Calendar', available: true, agentSlug: 'calendar-booking', provider: 'google_calendar', icon: Icons.calendar_today),
    Integration(slug: 'googlebusinessprofile', name: 'Google Business Profile', brand: 'googlebusinessprofile', category: 'Reviews', agentSlug: 'reviews-agent', icon: Icons.star_outline),
    Integration(slug: 'instagram', name: 'Instagram', brand: 'instagram', category: 'Social', agentSlug: 'social-media-agent', icon: Icons.camera_alt),
    Integration(slug: 'facebook', name: 'Facebook Pages', brand: 'facebook', category: 'Social', agentSlug: 'social-media-agent', icon: Icons.facebook),
    Integration(slug: 'telegram', name: 'Telegram', brand: 'telegram', category: 'Messaging', agentSlug: 'support-agent', icon: Icons.chat_bubble_outline),
    Integration(slug: 'discord', name: 'Discord', brand: 'discord', category: 'Messaging', agentSlug: 'support-agent', icon: Icons.chat_bubble_outline),
    Integration(slug: 'prestashop', name: 'PrestaShop', brand: 'prestashop', category: 'E-commerce', agentSlug: 'shopify-agent', icon: Icons.storefront),
    Integration(slug: 'eventbrite', name: 'Eventbrite', brand: 'eventbrite', category: 'Events', agentSlug: 'social-media-agent', icon: Icons.event),
    Integration(slug: 'resend', name: 'Resend', brand: 'resend', category: 'Email', agentSlug: 'email-manager', icon: Icons.alternate_email),
    Integration(slug: 'brevo', name: 'Brevo', brand: 'brevo', category: 'Email', agentSlug: 'email-manager', icon: Icons.alternate_email),
    Integration(slug: 'mailchimp', name: 'Mailchimp', brand: 'mailchimp', category: 'Email Marketing', available: true, agentSlug: 'email-manager', provider: 'mailchimp', icon: Icons.campaign),
    Integration(slug: 'typeform', name: 'Typeform', brand: 'typeform', category: 'Forms', agentSlug: 'lead-capture', icon: Icons.assignment),
    Integration(slug: 'freshdesk', name: 'Freshdesk', brand: 'freshdesk', category: 'Support', agentSlug: 'support-agent', icon: Icons.support_agent),
    Integration(slug: 'crisp', name: 'Crisp', brand: 'crisp', category: 'Support', agentSlug: 'support-agent', icon: Icons.support_agent),
    Integration(slug: 'tidio', name: 'Tidio', brand: 'tidio', category: 'Support', agentSlug: 'support-agent', icon: Icons.support_agent),
    Integration(slug: 'zohocrm', name: 'Zoho CRM', brand: 'zohocrm', category: 'CRM', agentSlug: 'lead-capture', icon: Icons.contacts),
    Integration(slug: 'linkedin', name: 'LinkedIn', brand: 'linkedin', category: 'Social', agentSlug: 'social-media-agent', icon: Icons.public),
    Integration(slug: 'whatsapp', name: 'WhatsApp Business', brand: 'whatsapp', category: 'Messaging', agentSlug: 'support-agent', icon: Icons.chat),
    Integration(slug: 'youtube', name: 'YouTube', brand: 'youtube', category: 'Video', agentSlug: 'social-media-agent', icon: Icons.smart_display),
    Integration(slug: 'hubspot', name: 'HubSpot', brand: 'hubspot', category: 'CRM', available: true, agentSlug: 'lead-capture', provider: 'hubspot', icon: Icons.hub),
    Integration(slug: 'notion', name: 'Notion', brand: 'notion', category: 'Productivity', available: true, agentSlug: 'personal-assistant', provider: 'notion', icon: Icons.description),
    Integration(slug: 'googlesheets', name: 'Google Sheets', brand: 'googlesheets', category: 'Productivity', available: true, agentSlug: 'business-manager', provider: 'google_sheets', icon: Icons.table_chart),
    Integration(slug: 'slack', name: 'Slack', brand: 'slack', category: 'Messaging', available: true, agentSlug: 'support-agent', provider: 'slack', icon: Icons.chat_bubble),
    Integration(slug: 'woocommerce', name: 'WooCommerce', brand: 'woocommerce', category: 'E-commerce', available: true, provider: 'woocommerce', icon: Icons.store),
    Integration(slug: 'paypal', name: 'PayPal', brand: 'paypal', category: 'Payments', icon: Icons.payment),
    Integration(slug: 'tiktok', name: 'TikTok', brand: 'tiktok', category: 'Social & Ads', icon: Icons.music_note),
    Integration(slug: 'googleads', name: 'Google Ads', brand: 'googleads', category: 'Advertising', icon: Icons.ads_click),
    Integration(slug: 'googleanalytics', name: 'Google Analytics', brand: 'googleanalytics', category: 'Analytics', available: true, agentSlug: 'business-manager', provider: 'google_analytics', icon: Icons.insights),
    Integration(slug: 'googlemeet', name: 'Google Meet', brand: 'googlemeet', category: 'Meetings', icon: Icons.video_call),
    Integration(slug: 'calendly', name: 'Calendly', brand: 'calendly', category: 'Scheduling', icon: Icons.event_available),
    Integration(slug: 'zendesk', name: 'Zendesk', brand: 'zendesk', category: 'Support', icon: Icons.support_agent),
    Integration(slug: 'trello', name: 'Trello', brand: 'trello', category: 'Project Management', available: true, provider: 'trello', icon: Icons.view_kanban),
    Integration(slug: 'asana', name: 'Asana', brand: 'asana', category: 'Productivity', available: true, provider: 'asana', icon: Icons.check_circle_outline),
    Integration(slug: 'airtable', name: 'Airtable', brand: 'airtable', category: 'Database', available: true, provider: 'airtable', icon: Icons.grid_on),
    Integration(slug: 'clickup', name: 'ClickUp', brand: 'clickup', category: 'Productivity', available: true, provider: 'clickup', icon: Icons.checklist),
    Integration(slug: 'jira', name: 'Jira', brand: 'jira', category: 'Productivity', icon: Icons.bug_report),
    Integration(slug: 'figma', name: 'Figma', brand: 'figma', category: 'Design', icon: Icons.design_services),
    Integration(slug: 'github', name: 'GitHub', brand: 'github', category: 'Developer', available: true, provider: 'github', icon: Icons.code),
    Integration(slug: 'googledrive', name: 'Google Drive', brand: 'googledrive', category: 'Storage', available: true, provider: 'google_drive', icon: Icons.folder),
    Integration(slug: 'dropbox', name: 'Dropbox', brand: 'dropbox', category: 'Storage', icon: Icons.cloud),
    Integration(slug: 'googledocs', name: 'Google Docs', brand: 'googledocs', category: 'Productivity', available: true, agentSlug: 'seo-agent', provider: 'google_docs', icon: Icons.article_outlined),
    Integration(slug: 'googleslides', name: 'Google Slides', brand: 'googleslides', category: 'Productivity', icon: Icons.slideshow_outlined),
    Integration(slug: 'googleforms', name: 'Google Forms', brand: 'googleforms', category: 'Productivity', available: true, agentSlug: 'lead-capture', provider: 'google_forms', icon: Icons.ballot),
    Integration(slug: 'googlekeep', name: 'Google Keep', brand: 'googlekeep', category: 'Productivity', icon: Icons.sticky_note_2),
    Integration(slug: 'googletasks', name: 'Google Tasks', brand: 'googletasks', category: 'Productivity', icon: Icons.task_alt),
    Integration(slug: 'googlechat', name: 'Google Chat', brand: 'googlechat', category: 'Messaging', icon: Icons.forum),
    Integration(slug: 'googlecloud', name: 'Google Cloud', brand: 'googlecloud', category: 'Cloud', icon: Icons.cloud_queue),
    Integration(slug: 'microsoftteams', name: 'Microsoft Teams', brand: 'microsoftteams', category: 'Messaging', icon: Icons.groups),
    Integration(slug: 'microsoftoutlook', name: 'Microsoft Outlook', brand: 'microsoftoutlook', category: 'Email Service', available: true, agentSlug: 'email-manager', provider: 'microsoft_outlook', icon: Icons.mark_email_unread),
    Integration(slug: 'microsoftonedrive', name: 'OneDrive', brand: 'microsoftonedrive', category: 'Storage', icon: Icons.cloud_upload),
    Integration(slug: 'microsoftsharepoint', name: 'SharePoint', brand: 'microsoftsharepoint', category: 'Storage', icon: Icons.business),
    Integration(slug: 'microsoftword', name: 'Microsoft Word', brand: 'microsoftword', category: 'Productivity', available: true, provider: 'microsoft', icon: Icons.article),
    Integration(slug: 'microsoftexcel', name: 'Microsoft Excel', brand: 'microsoftexcel', category: 'Productivity', available: true, provider: 'microsoft', icon: Icons.grid_on),
    Integration(slug: 'microsoftpowerpoint', name: 'Microsoft PowerPoint', brand: 'microsoftpowerpoint', category: 'Productivity', available: true, provider: 'microsoft', icon: Icons.slideshow),
    Integration(slug: 'microsoftonenote', name: 'Microsoft OneNote', brand: 'microsoftonenote', category: 'Productivity', available: true, provider: 'microsoft', icon: Icons.note),
    Integration(slug: 'vercel', name: 'Vercel', brand: 'vercel', category: 'Cloud', icon: Icons.cloud_outlined),
    Integration(slug: 'googleclassroom', name: 'Google Classroom', brand: 'googleclassroom', category: 'Education', icon: Icons.school),
    Integration(slug: 'cloudflare', name: 'Cloudflare', brand: 'cloudflare', category: 'Cloud', icon: Icons.cloud_outlined),
    Integration(slug: 'canva', name: 'Canva', brand: 'canva', category: 'Design', icon: Icons.palette_outlined),
    Integration(slug: 'wisprflow', name: 'Wispr Flow', brand: 'wisprflow', category: 'Productivity', icon: Icons.task_alt),
    Integration(slug: 'openrouter', name: 'OpenRouter', brand: 'openrouter', category: 'AI', icon: Icons.auto_awesome),
    Integration(slug: 'agentio', name: 'Agentio', brand: 'agentio', category: 'Advertising', icon: Icons.ads_click),
    Integration(slug: 'framer', name: 'Framer', brand: 'framer', category: 'Web', icon: Icons.web),
    Integration(slug: 'zillow', name: 'Zillow', brand: 'zillow', category: 'Real Estate', icon: Icons.home_work_outlined),
    Integration(slug: 'netzero', name: 'NetZero', brand: 'netzero', category: 'Energy', icon: Icons.bolt),
    Integration(slug: 'watchanyvideo', name: 'Watch Any Video', brand: 'watchanyvideo', category: 'AI', icon: Icons.auto_awesome),
    Integration(slug: 'atlassian', name: 'Atlassian MCP', brand: 'atlassian', category: 'Productivity', icon: Icons.task_alt),
    Integration(slug: 'granola', name: 'Granola', brand: 'granola', category: 'Meetings', icon: Icons.videocam_outlined),
    Integration(slug: 'strava', name: 'Strava', brand: 'strava', category: 'Health', icon: Icons.directions_run),
    Integration(slug: 'elevenlabs', name: 'ElevenLabs', brand: 'elevenlabs', category: 'AI Audio', icon: Icons.graphic_eq),
    Integration(slug: 'spotify', name: 'Spotify', brand: 'spotify', category: 'Music', icon: Icons.music_note),
    Integration(slug: 'zoom', name: 'Zoom', brand: 'zoom', category: 'Meetings', icon: Icons.videocam_outlined),
    Integration(slug: 'lovable', name: 'Lovable', brand: 'lovable', category: 'Developer', icon: Icons.code),
    Integration(slug: 'netlify', name: 'Netlify', brand: 'netlify', category: 'Cloud', icon: Icons.cloud_outlined),
    Integration(slug: 'posthog', name: 'PostHog', brand: 'posthog', category: 'Analytics', icon: Icons.insights),
    Integration(slug: 'bookingcom', name: 'Booking.com', brand: 'bookingcom', category: 'Travel', icon: Icons.flight),
    Integration(slug: 'mobbin', name: 'Mobbin', brand: 'mobbin', category: 'Design', icon: Icons.palette_outlined),
    Integration(slug: 'awsmcp', name: 'AWS MCP', brand: 'awsmcp', category: 'Cloud', icon: Icons.cloud_outlined),
    Integration(slug: 'base44', name: 'Base44', brand: 'base44', category: 'Developer', icon: Icons.code),
    Integration(slug: 'replit', name: 'Replit', brand: 'replit', category: 'Developer', icon: Icons.code),
    Integration(slug: 'postman', name: 'Postman', brand: 'postman', category: 'Developer', icon: Icons.code),
    Integration(slug: 'expo', name: 'Expo', brand: 'expo', category: 'Developer', icon: Icons.code),
    Integration(slug: 'cryptocom', name: 'Crypto.com', brand: 'cryptocom', category: 'Payments', icon: Icons.payments_outlined),
    Integration(slug: 'tactiq', name: 'Tactiq', brand: 'tactiq', category: 'Meetings', icon: Icons.videocam_outlined),
    Integration(slug: 'evernote', name: 'Evernote', brand: 'evernote', category: 'Productivity', icon: Icons.task_alt),
    Integration(slug: 'kahoot', name: 'Kahoot!', brand: 'kahoot', category: 'Education', icon: Icons.school),
    Integration(slug: 'mongodb', name: 'MongoDB Atlas', brand: 'mongodb', category: 'Database', icon: Icons.storage),
    Integration(slug: 'deepl', name: 'DeepL', brand: 'deepl', category: 'Productivity', icon: Icons.task_alt),
    Integration(slug: 'uber', name: 'Uber', brand: 'uber', category: 'Travel', icon: Icons.flight),
    Integration(slug: 'rampdata', name: 'Ramp Data', brand: 'rampdata', category: 'Finance', icon: Icons.account_balance),
    Integration(slug: 'googlemaps', name: 'Google Maps', brand: 'googlemaps', category: 'Maps', icon: Icons.map_outlined),
  ];
}
