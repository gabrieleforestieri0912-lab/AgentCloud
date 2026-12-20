import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../config/app_config.dart';
import '../../models/integration.dart';
import '../../services/integrations_service.dart';
import '../../theme/theme.dart';
import '../../widgets/primary_3d_button.dart';

class IntegrationsScreen extends StatefulWidget {
  const IntegrationsScreen({super.key});

  @override
  State<IntegrationsScreen> createState() => _IntegrationsScreenState();
}

class _IntegrationsScreenState extends State<IntegrationsScreen> {
  @override
  void initState() {
    super.initState();
    // Stato reale a ogni apertura: le connessioni si fanno sul web.
    context.read<IntegrationsService>().load();
  }

  @override
  Widget build(BuildContext context) {
    final status = context.watch<IntegrationsService>();
    final available = Integration.all.where((i) => i.available).toList();
    final soon = Integration.all.where((i) => !i.available).toList();
    return Scaffold(
      appBar: AppBar(title: const Text('Integrazioni')),
      body: RefreshIndicator(
        onRefresh: status.load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            const Text(
              'Collega i tuoi strumenti — token cifrati, disconnessione 1 clic.',
              style:
                  TextStyle(color: AgentCloudTheme.textSecondary, height: 1.45),
            ),
            const SizedBox(height: 16),
            const Text(
              'Disponibili ora',
              style: TextStyle(
                  color: AgentCloudTheme.textPrimary,
                  fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 8),
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 3,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                  childAspectRatio: 1.1),
              itemCount: available.length,
              itemBuilder: (_, i) {
                final it = available[i];
                final connected = status.isConnected(it.provider);
                return Container(
                  decoration: BoxDecoration(
                      color: AgentCloudTheme.surfaceCard,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: AgentCloudTheme.surfaceBorder)),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(it.icon, color: AgentCloudTheme.primaryLight),
                      const SizedBox(height: 6),
                      Text(
                        it.name,
                        style: const TextStyle(
                            color: AgentCloudTheme.textPrimary,
                            fontSize: 12,
                            fontWeight: FontWeight.w600),
                        textAlign: TextAlign.center,
                      ),
                      Container(
                        margin: const EdgeInsets.only(top: 4),
                        padding: const EdgeInsets.symmetric(
                            horizontal: 7, vertical: 2),
                        decoration: BoxDecoration(
                            color: connected
                                ? AgentCloudTheme.successSurface
                                : AgentCloudTheme.surfaceSunken,
                            borderRadius: BorderRadius.circular(999)),
                        child: Text(
                          connected ? 'Collegato' : 'Da collegare',
                          style: TextStyle(
                              color: connected
                                  ? AgentCloudTheme.success
                                  : AgentCloudTheme.textMuted,
                              fontSize: 9,
                              fontWeight: FontWeight.w700),
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
            const SizedBox(height: 20),
            const Text(
              'Prossimamente',
              style: TextStyle(
                  color: AgentCloudTheme.textPrimary,
                  fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: soon
                  .map((it) => Chip(
                        label:
                            Text(it.name, style: const TextStyle(fontSize: 12)),
                        backgroundColor: AgentCloudTheme.surfaceCard,
                        side: const BorderSide(
                            color: AgentCloudTheme.surfaceBorder),
                        avatar: Icon(it.icon,
                            size: 14, color: AgentCloudTheme.textMuted),
                      ))
                  .toList(),
            ),
            const SizedBox(height: 20),
            Primary3DButton(
              label: 'Gestisci su web',
              icon: Icons.open_in_new,
              expand: true,
              onPressed: () => launchUrl(
                Uri.parse('${AppConfig.siteUrl}/integrations'),
                mode: LaunchMode.externalApplication,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
