import 'package:flutter/material.dart';
import '../../theme/theme.dart';
import '../../services/auth_service.dart';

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
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 12),
            const Text('Bentornato', style: TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w800)),
            const Text('Accedi per gestire i tuoi agenti.', style: TextStyle(color: AgentCloudTheme.textSecondary)),
            const SizedBox(height: 24),
            if (_error != null) Padding(padding: const EdgeInsets.only(bottom: 12), child: Text(_error!, style: const TextStyle(color: Colors.redAccent))),
            OutlinedButton.icon(
              onPressed: () async {
                try { await _auth.signInWithGoogle(); } catch (e) { setState(() => _error = e.toString()); }
              },
              icon: const Icon(Icons.login, size: 18),
              label: const Text('Continua con Google'),
              style: OutlinedButton.styleFrom(foregroundColor: Colors.white, side: const BorderSide(color: AgentCloudTheme.surfaceBorder), padding: const EdgeInsets.symmetric(vertical: 14), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
            ),
            const SizedBox(height: 12),
            OutlinedButton.icon(
              onPressed: () async {
                try { await _auth.signInWithApple(); } catch (e) { setState(() => _error = e.toString()); }
              },
              icon: const Icon(Icons.apple, size: 18),
              label: const Text('Continua con Apple'),
              style: OutlinedButton.styleFrom(foregroundColor: Colors.white, side: const BorderSide(color: AgentCloudTheme.surfaceBorder), padding: const EdgeInsets.symmetric(vertical: 14), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
            ),
          ],
        ),
      ),
    );
  }
}
