import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../theme/theme.dart';
import '../auth/login_screen.dart';
import '../../providers/auth_provider.dart';
import '../../config/app_config.dart';
import '../../widgets/primary_3d_button.dart';

class AccountScreen extends StatelessWidget {
  const AccountScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final user = auth.user;

    void open(String path) => launchUrl(
          Uri.parse('${AppConfig.siteUrl}$path'),
          mode: LaunchMode.externalApplication,
        );

    return Scaffold(
      appBar: AppBar(title: const Text('Account')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AgentCloudTheme.surfaceCard,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AgentCloudTheme.surfaceBorder),
            ),
            child: Row(
              children: [
                CircleAvatar(
                  backgroundColor:
                      AgentCloudTheme.primary.withValues(alpha: 0.18),
                  radius: 24,
                  child: Text(
                    (user?.email ?? '?').substring(0, 1).toUpperCase(),
                    style: const TextStyle(
                        color: AgentCloudTheme.textPrimary,
                        fontWeight: FontWeight.w700),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        user?.email ?? 'Ospite',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                            color: AgentCloudTheme.textPrimary,
                            fontWeight: FontWeight.w700),
                      ),
                      Text(
                        user != null ? 'Accesso effettuato' : 'Non connesso',
                        style: const TextStyle(
                            color: AgentCloudTheme.textMuted, fontSize: 12),
                      ),
                    ],
                  ),
                ),
                if (user != null)
                  IconButton(
                    icon: const Icon(Icons.logout,
                        color: Color(0xFFFF6B6B)),
                    tooltip: 'Esci',
                    onPressed: () async {
                      await auth.signOut();
                    },
                  ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          // Stesse destinazioni del sito: la surface di gestione resta il web.
          _tile(Icons.settings_outlined, 'Impostazioni',
              'Lingua, tema, notifiche',
              onTap: () => open('/settings')),
          _tile(Icons.shopping_bag_outlined, 'I miei abbonamenti',
              'Gestisci fatturazione e rinnovi',
              onTap: () => open('/dashboard/subscriptions')),
          _tile(Icons.hub_outlined, 'Integrazioni',
              'Collega GitHub, Notion, Slack...',
              onTap: () => open('/dashboard/integrations')),
          _tile(Icons.auto_awesome_outlined, 'Skills',
              'Estendi gli agenti con nuove competenze',
              onTap: () => open('/skills')),
          _tile(Icons.extension_outlined, 'Plugin',
              'Aggiungi strumenti agli agenti',
              onTap: () => open('/plugins')),
          _tile(Icons.inventory_2_outlined, 'Bundle',
              'Più agenti a prezzo ridotto',
              onTap: () => open('/bundles')),
          _tile(Icons.privacy_tip_outlined, 'Privacy',
              'Informativa e GDPR',
              onTap: () => open('/privacy')),
          _tile(Icons.description_outlined, 'Termini',
              'Termini di servizio',
              onTap: () => open('/terms')),
          _tile(Icons.support_agent, 'Supporto', AppConfig.supportEmail,
              onTap: () => launchUrl(
                  Uri.parse('mailto:${AppConfig.supportEmail}'))),
          const SizedBox(height: 20),
          if (user == null)
            Primary3DButton(
              label: 'Accedi',
              icon: Icons.login_rounded,
              expand: true,
              onPressed: () => Navigator.push(context,
                  MaterialPageRoute(builder: (_) => const LoginScreen())),
            ),
          const SizedBox(height: 12),
          const Center(
            child: Text(
              'AgentCloud Mobile v1.0.0 • Flutter',
              style: TextStyle(
                  color: AgentCloudTheme.textMuted, fontSize: 11),
            ),
          ),
        ],
      ),
    );
  }

  Widget _tile(IconData icon, String title, String subtitle,
      {VoidCallback? onTap}) {
    return Card(
      child: ListTile(
        leading: Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
              color: AgentCloudTheme.surfaceSunken,
              borderRadius: BorderRadius.circular(10)),
          child: Icon(icon, color: AgentCloudTheme.primaryLight, size: 18),
        ),
        title: Text(
          title,
          style: const TextStyle(
              color: AgentCloudTheme.textPrimary,
              fontWeight: FontWeight.w600,
              fontSize: 14),
        ),
        subtitle: Text(
          subtitle,
          style: const TextStyle(
              color: AgentCloudTheme.textMuted, fontSize: 12),
        ),
        trailing: const Icon(Icons.chevron_right,
            color: AgentCloudTheme.textMuted, size: 18),
        onTap: onTap,
      ),
    );
  }
}
