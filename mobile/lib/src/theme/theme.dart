import 'package:flutter/material.dart';

class AgentCloudTheme {
  static const Color background = Color(0xFF0A0A0F);
  static const Color surface = Color(0xFF13131A);
  static const Color surfaceCard = Color(0xFF1A1A24);
  static const Color surfaceBorder = Color(0xFF262635);
  static const Color primary = Color(0xFF6366F1); // Indigo
  static const Color primaryLight = Color(0xFF818CF8);
  static const Color accentCyan = Color(0xFF06B6D4);
  static const Color textPrimary = Color(0xFFF9FAFB);
  static const Color textSecondary = Color(0xFF9CA3AF);
  static const Color textMuted = Color(0xFF6B7280);

  // ─── Materiale 3D (stesso costrutto del badge web) ─────────────
  // Stessa grammatica di profondità usata sul web: la luce arriva
  // dall'alto (filo chiaro sul bordo superiore), sotto la faccia c'è
  // una parete estrusa dello spessore di `depth3d` e infine l'ombra a
  // contatto. Sul web i token vivono in `src/app/globals.css`
  // (`:root` → `--o3d-*`); qui la copia per il campo della chat.
  static const double depth3d = 6;

  /// Tono della faccia sul bordo superiore: la luce dall'alto.
  static const Color faceTop3d = Color(0xFF232330);

  /// Tono della faccia sul bordo inferiore: il lato in ombra.
  static const Color faceBottom3d = Color(0xFF14141C);

  /// Parete estrusa sotto la faccia (il "corpo" dell'oggetto).
  static const Color wall3d = Color(0xFF02406F);

  /// Ombra a contatto: separa l'oggetto dal piano su cui appoggia.
  static const Color contact3d = Color(0x8C011428);

  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: background,
      colorScheme: const ColorScheme.dark(
        primary: primary,
        secondary: accentCyan,
        surface: surface,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: background,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          color: textPrimary,
          fontSize: 20,
          fontWeight: FontWeight.w600,
          letterSpacing: -0.5,
        ),
      ),
      cardTheme: CardThemeData(
        color: surfaceCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: surfaceBorder, width: 1),
        ),
      ),
    );
  }
}
