import 'package:material_ui/material_ui.dart';

import '../models/agent.dart';
import '../theme/theme.dart';
import 'primary_3d_button.dart';

/// Card agente allineata alla card web (`src/components/AgentCard.tsx`):
/// icona, categoria, tempo di setup, descrizione, benefici con spunte e
/// prezzo, con la CTA 3D azzurra in fondo.
class AgentCard extends StatelessWidget {
  final Agent agent;
  final bool inCart;
  final bool owned;
  final VoidCallback? onAddToCart;
  final VoidCallback? onOpenChat;

  const AgentCard({
    super.key,
    required this.agent,
    this.inCart = false,
    this.owned = false,
    this.onAddToCart,
    this.onOpenChat,
  });

  @override
  Widget build(BuildContext context) {
    final available = agent.active;
    final benefits = agent.capabilities.take(3).toList();

    return Opacity(
      opacity: available ? 1 : 0.6,
      child: Container(
        decoration: BoxDecoration(
          color: AgentCloudTheme.surfaceCard,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AgentCloudTheme.surfaceBorder),
        ),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: agent.accent.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(agent.icon, color: agent.accent, size: 22),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        agent.name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          color: AgentCloudTheme.textPrimary,
                          fontWeight: FontWeight.w700,
                          fontSize: 16,
                          letterSpacing: -0.3,
                        ),
                      ),
                      const SizedBox(height: 5),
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
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          const Icon(Icons.schedule_rounded,
                              size: 11, color: AgentCloudTheme.textMuted),
                          const SizedBox(width: 3),
                          Text(
                            agent.setupTime,
                            style: const TextStyle(
                              color: AgentCloudTheme.textMuted,
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                if (!available)
                  Container(
                    margin: const EdgeInsets.only(left: 8),
                    padding: const EdgeInsets.symmetric(
                        horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: const Color(0x0DFFFFFF),
                      borderRadius: BorderRadius.circular(999),
                    ),
                    child: const Text(
                      'Presto',
                      style: TextStyle(
                        color: AgentCloudTheme.textMuted,
                        fontSize: 10,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            Text(
              agent.description,
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                color: AgentCloudTheme.textSecondary,
                fontSize: 13,
                height: 1.45,
              ),
            ),
            if (benefits.isNotEmpty) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AgentCloudTheme.surfaceSunken.withValues(alpha: 0.45),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AgentCloudTheme.surfaceBorder),
                ),
                child: Column(
                  children: [
                    for (final task in benefits)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 3),
                        child: Row(
                          children: [
                            const Icon(Icons.check_circle,
                                size: 14, color: AgentCloudTheme.success),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                task,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  color: AgentCloudTheme.textSecondary,
                                  fontSize: 12,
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
            ],
            const SizedBox(height: 14),
            const Divider(height: 1, color: AgentCloudTheme.surfaceBorder),
            const SizedBox(height: 12),
            Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  agent.displayPrice,
                  style: const TextStyle(
                    color: AgentCloudTheme.textPrimary,
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                    letterSpacing: -0.5,
                  ),
                ),
                const Spacer(),
                const Text(
                  'Nessun vincolo',
                  style: TextStyle(
                    color: AgentCloudTheme.textMuted,
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            if (owned)
              Primary3DButton(
                label: 'Apri in chat',
                icon: Icons.chat_bubble_outline_rounded,
                expand: true,
                onPressed: onOpenChat,
              )
            else if (inCart)
              const Primary3DButton(
                label: 'Nel carrello',
                icon: Icons.check_rounded,
                expand: true,
                onPressed: null,
              )
            else
              Primary3DButton(
                label: 'Aggiungi al carrello',
                icon: Icons.shopping_cart_outlined,
                expand: true,
                onPressed: available ? onAddToCart : null,
              ),
          ],
        ),
      ),
    );
  }
}
