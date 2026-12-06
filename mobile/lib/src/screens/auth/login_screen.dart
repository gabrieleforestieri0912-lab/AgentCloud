import 'package:material_ui/material_ui.dart';

import '../../theme/theme.dart';
import '../../services/auth_service.dart';
import '../../widgets/primary_3d_button.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  String? _error;
  final _auth = AuthService();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Accedi')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 12),
            Align(
              alignment: Alignment.centerLeft,
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: AgentCloudTheme.bannerBorder),
                ),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(14),
                  child: Image.asset('assets/images/agentcloud.png',
                      width: 56, height: 56),
                ),
              ),
            ),
            const SizedBox(height: 20),
            const Text(
              'Bentornato',
              style: TextStyle(
                color: AgentCloudTheme.textPrimary,
                fontSize: 28,
                fontWeight: FontWeight.w800,
                letterSpacing: -0.8,
              ),
            ),
            const SizedBox(height: 6),
            const Text(
              'Accedi per gestire i tuoi agenti.',
              style: TextStyle(color: AgentCloudTheme.textSecondary),
            ),
            const SizedBox(height: 24),
            if (_error != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Text(_error!,
                    style: const TextStyle(color: Color(0xFFFF6B6B))),
              ),
            Primary3DButton(
              label: 'Continua con Google',
              icon: Icons.login_rounded,
              light: true,
              expand: true,
              onPressed: () async {
                try {
                  await _auth.signInWithGoogle();
                } catch (e) {
                  setState(() => _error = e.toString());
                }
              },
            ),
            const SizedBox(height: 16),
            const Text(
              'Usa lo stesso account del sito agentcloud.agency: agenti, abbonamenti e cronologia restano sincronizzati.',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: AgentCloudTheme.textMuted,
                fontSize: 12,
                height: 1.45,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
