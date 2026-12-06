import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../api/agentcloud_client.dart';
import '../../config/app_config.dart';
import '../../services/cart_service.dart';
import '../../theme/theme.dart';
import '../../widgets/primary_3d_button.dart';

class CartScreen extends StatelessWidget {
  const CartScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final cart = context.watch<CartService>();
    return Scaffold(
      appBar: AppBar(title: const Text('Carrello')),
      body: cart.isEmpty
          ? const Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.shopping_cart_outlined,
                      size: 48, color: AgentCloudTheme.textMuted),
                  SizedBox(height: 12),
                  Text('Carrello vuoto',
                      style: TextStyle(
                          color: AgentCloudTheme.textPrimary,
                          fontWeight: FontWeight.w700)),
                  Text('Aggiungi agenti dal marketplace',
                      style: TextStyle(color: AgentCloudTheme.textMuted)),
                ],
              ),
            )
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                ...cart.items.map((it) => Card(
                      child: ListTile(
                        leading: Icon(it.agent?.icon ?? Icons.smart_toy,
                            color: it.agent?.accent),
                        title: Text(
                          it.agent?.name ?? it.agentSlug,
                          style: const TextStyle(
                              color: AgentCloudTheme.textPrimary,
                              fontWeight: FontWeight.w600),
                        ),
                        subtitle: Text(
                          it.agent?.displayPrice ?? '',
                          style: const TextStyle(
                              color: AgentCloudTheme.textMuted),
                        ),
                        trailing: IconButton(
                          icon: const Icon(Icons.delete_outline,
                              color: Color(0xFFFF6B6B)),
                          tooltip: 'Rimuovi',
                          onPressed: () => cart.remove(it.agentSlug),
                        ),
                      ),
                    )),
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                      color: AgentCloudTheme.surfaceCard,
                      borderRadius: BorderRadius.circular(16),
                      border:
                          Border.all(color: AgentCloudTheme.surfaceBorder)),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Totale',
                        style: TextStyle(
                            color: AgentCloudTheme.textPrimary,
                            fontWeight: FontWeight.w700,
                            fontSize: 16),
                      ),
                      Text(
                        cart.totalDisplay,
                        style: const TextStyle(
                            color: AgentCloudTheme.primaryLight,
                            fontWeight: FontWeight.w800,
                            fontSize: 16),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                Primary3DButton(
                  label: 'Checkout sul web',
                  icon: Icons.lock_outline_rounded,
                  expand: true,
                  onPressed: () async {
                    final client = AgentCloudClient();
                    final token = await client.getToken();
                    if (token == null || token.isEmpty) {
                      if (!context.mounted) return;
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text(
                              'Accedi per completare il checkout: il carrello si sincronizza con il sito.'),
                        ),
                      );
                      return;
                    }
                    // Rete di sicurezza: riallinea gli slug al carrello server
                    // prima di aprire la pagina /cart (una sola fonte: il web).
                    for (final it in cart.items) {
                      await client.addToCart(it.agentSlug);
                    }
                    final url = Uri.parse('${AppConfig.siteUrl}/cart');
                    if (await canLaunchUrl(url)) {
                      await launchUrl(url,
                          mode: LaunchMode.externalApplication);
                    }
                  },
                ),
                const SizedBox(height: 8),
                TextButton(
                  onPressed: cart.clear,
                  child: const Text(
                    'Svuota carrello',
                    style: TextStyle(color: Color(0xFFFF6B6B)),
                  ),
                ),
              ],
            ),
    );
  }
}
