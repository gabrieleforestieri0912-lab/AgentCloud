import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../models/agent.dart';
import '../../services/cart_service.dart';
import '../../theme/theme.dart';
import '../../widgets/primary_3d_button.dart';
import '../chat/chat_screen.dart';

class AgentDetailScreen extends StatelessWidget {
  final Agent agent;
  const AgentDetailScreen({super.key, required this.agent});

  @override
  Widget build(BuildContext context) {
    final cart = context.watch<CartService>();
    final inCart = cart.contains(agent.slug);
    final available = agent.active;

    return Scaffold(
      appBar: AppBar(title: Text(agent.name)),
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
                Container(
                  width: 56,
                  height: 56,
                  decoration: BoxDecoration(
                    color: agent.accent.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Icon(agent.icon, color: agent.accent, size: 28),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        agent.name,
                        style: const TextStyle(
                          color: AgentCloudTheme.textPrimary,
                          fontSize: 20,
                          fontWeight: FontWeight.w800,
                          letterSpacing: -0.5,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          Flexible(
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 9, vertical: 3),
                              decoration: BoxDecoration(
                                color: const Color(0x0DFFFFFF),
                                borderRadius: BorderRadius.circular(999),
                                border: Border.all(
                                    color: AgentCloudTheme.surfaceBorder),
                              ),
                              child: Text(
                                agent.category,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  color: AgentCloudTheme.textMuted,
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          const Icon(Icons.schedule_rounded,
                              size: 12, color: AgentCloudTheme.textMuted),
                          const SizedBox(width: 3),
                          Text(
                            agent.setupTime,
                            style: const TextStyle(
                              color: AgentCloudTheme.textMuted,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Text(
            agent.description,
            style: const TextStyle(
              color: AgentCloudTheme.textSecondary,
              fontSize: 14,
              height: 1.5,
            ),
          ),
          if (!available) ...[
            const SizedBox(height: 12),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 12),
              decoration: BoxDecoration(
                color: const Color(0x0DFFFFFF),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AgentCloudTheme.surfaceBorder),
              ),
              child: const Text(
                'Presto — ti avvisiamo al lancio',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: AgentCloudTheme.textMuted,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ],
          const SizedBox(height: 20),
          const Text(
            'Cosa automatizza',
            style: TextStyle(
              color: AgentCloudTheme.textPrimary,
              fontWeight: FontWeight.w700,
              fontSize: 15,
            ),
          ),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AgentCloudTheme.surfaceSunken.withValues(alpha: 0.45),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AgentCloudTheme.surfaceBorder),
            ),
            child: Column(
              children: [
                for (final task in agent.capabilities)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: Row(
                      children: [
                        const Icon(Icons.check_circle,
                            size: 15, color: AgentCloudTheme.success),
                        const SizedBox(width: 9),
                        Expanded(
                          child: Text(
                            task,
                            style: const TextStyle(
                              color: AgentCloudTheme.textSecondary,
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Primary3DButton(
            label: !available
                ? 'Prossimamente'
                : inCart
                    ? 'Nel carrello'
                    : 'Aggiungi al carrello — ${agent.displayPrice}',
            icon: inCart ? Icons.check_rounded : Icons.shopping_cart_outlined,
            expand: true,
            onPressed: !available || inCart
                ? null
                : () {
                    context.read<CartService>().add(agent.slug);
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Aggiunto al carrello')),
                    );
                  },
          ),
          const SizedBox(height: 10),
          Primary3DButton(
            label: 'Prova in chat',
            icon: Icons.chat_bubble_outline_rounded,
            light: true,
            expand: true,
            onPressed: !available
                ? null
                : () => Navigator.push(
                      context,
                      MaterialPageRoute(
                          builder: (_) => ChatScreen(agentSlug: agent.slug)),
                    ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Setup in 2 minuti • GDPR-ready • Token cifrati',
            style: TextStyle(
                color: AgentCloudTheme.textMuted,
                fontSize: 11,
                fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),
          TextButton.icon(
            onPressed: () => launchUrl(
              Uri.parse(
                  'https://www.agentcloud.agency/agents/${agent.slug}'),
              mode: LaunchMode.externalApplication,
            ),
            icon: const Icon(Icons.open_in_new, size: 14),
            label: const Text('Vedi sul web'),
            style: TextButton.styleFrom(
              foregroundColor: AgentCloudTheme.primaryLight,
            ),
          ),
        ],
      ),
    );
  }
}
