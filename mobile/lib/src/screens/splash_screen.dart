import 'package:material_ui/material_ui.dart';

import '../services/auth_service.dart';
import '../theme/theme.dart';
import 'auth/login_screen.dart';
import '../widgets/app_shell.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});
  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    _decide();
  }

  Future<void> _decide() async {
    await Future.delayed(const Duration(milliseconds: 800));
    final auth = AuthService();
    final token = await auth.getStoredToken();
    // Mobile: niente waitlist. Stesso DB del web (Supabase). Se la sessione
    // Supabase è ancora valida (persistita dal pacchetto) o c'è un token
    // salvato → AppShell, altrimenti Login.
    final signedIn = auth.isSignedIn || token != null;
    if (!mounted) return;
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
          builder: (_) => signedIn ? const AppShell() : const LoginScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AgentCloudTheme.bannerBorder),
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(16),
                child: Image.asset('assets/images/agentcloud.png',
                    width: 72, height: 72),
              ),
            ),
            const SizedBox(height: 18),
            const Text(
              'AgentCloud',
              style: TextStyle(
                color: AgentCloudTheme.textPrimary,
                fontSize: 28,
                fontWeight: FontWeight.w800,
                letterSpacing: -0.8,
              ),
            ),
            const SizedBox(height: 6),
            const Text(
              'Agenti AI autonomi',
              style: TextStyle(color: AgentCloudTheme.textSecondary),
            ),
            const SizedBox(height: 24),
            const SizedBox(
              width: 22,
              height: 22,
              child: CircularProgressIndicator(
                color: AgentCloudTheme.primary,
                strokeWidth: 2.5,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
