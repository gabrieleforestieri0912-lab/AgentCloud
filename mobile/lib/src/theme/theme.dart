import 'package:material_ui/material_ui.dart';

/// Token dell'app allineati al sito (`src/app/globals.css`): nero pieno,
/// superfici neutre, un solo accento azzurro `#2e9bf7`. La palette del web
/// vive in `:root`; qui ci sono gli stessi valori in Dart, cos� l'app e il
/// sito leggono come lo stesso prodotto.
class AgentCloudTheme {
  // ─── Superfici e testo (mirror dei token web) ──────────────────
  static const Color background = Color(0xFF000000);
  static const Color surface = Color(0xFF0E0E0E);
  static const Color surfaceCard = Color(0xFF0E0E0E);
  static const Color surfaceSunken = Color(0xFF1F1F1F);
  static const Color surfaceBorder = Color(0x1AFFFFFF);

  // ─── Accento unico: azzurro brand del web ──────────────────────
  static const Color primary = Color(0xFF2E9BF7); // brand-500
  static const Color primaryLight = Color(0xFF4FB0FA); // brand-400
  static const Color primaryDark = Color(0xFF1C86E0); // brand-600
  static const Color accentCyan = Color(0xFF06B6D4);

  static const Color success = Color(0xFF34D399);
  static const Color successSurface = Color(0x2634D399);
  static const Color warning = Color(0xFFF5B544);

  static const Color textPrimary = Color(0xFFFFFFFF);
  static const Color textSecondary = Color(0xFFBDBDBD);
  static const Color textMuted = Color(0xFFA0A0A0);

  // ─── Banner: vetro azzurro su nero, niente viola ───────────────
  static const LinearGradient bannerGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF0B1A26), Color(0xFF0E0E0E)],
  );
  static const Color bannerBorder = Color(0x332E9BF7);
  static const Color bannerText = Color(0xFFA9BDCB);

  // ─── Materiale 3D (stesso costrutto del badge web) ─────────────
  // Stessa grammatica di profondità usata sul web: la luce arriva
  // dall'alto (filo chiaro sul bordo superiore), sotto la faccia c'è
  // una parete estrusa dello spessore di `depth3d` e infine l'ombra a
  // contatto. Sul web i token vivono in `src/app/globals.css`
  // (`:root` → `--o3d-*`); qui la copia per il campo della chat.
  static const double depth3d = 6;

  /// Tono della faccia sul bordo superiore: la luce dall'alto.
  static const Color faceTop3d = Color(0xFF232323);

  /// Tono della faccia sul bordo inferiore: il lato in ombra.
  static const Color faceBottom3d = Color(0xFF141414);

  /// Parete estrusa sotto la faccia (il "corpo" dell'oggetto).
  static const Color wall3d = primaryDark;

  /// Ombra a contatto: separa l'oggetto dal piano su cui appoggia.
  static const Color contact3d = Color(0x8C000000);

  static ThemeData get darkTheme {
    const scheme = ColorScheme.dark(
      primary: primary,
      onPrimary: Colors.white,
      secondary: accentCyan,
      onSecondary: Colors.white,
      surface: surface,
      onSurface: textPrimary,
      error: Color(0xFFFF6B6B),
    );

    const border = OutlineInputBorder(
      borderRadius: BorderRadius.all(Radius.circular(12)),
      borderSide: BorderSide(color: surfaceBorder),
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: background,
      colorScheme: scheme,
      dividerColor: surfaceBorder,
      appBarTheme: const AppBarTheme(
        backgroundColor: background,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          color: textPrimary,
          fontSize: 20,
          fontWeight: FontWeight.w700,
          letterSpacing: -0.5,
        ),
      ),
      textTheme: const TextTheme(
        headlineLarge: TextStyle(
            color: textPrimary,
            fontWeight: FontWeight.w800,
            letterSpacing: -1,
            height: 1.1),
        headlineMedium: TextStyle(
            color: textPrimary,
            fontWeight: FontWeight.w800,
            letterSpacing: -0.7,
            height: 1.15),
        titleLarge: TextStyle(
            color: textPrimary,
            fontWeight: FontWeight.w700,
            letterSpacing: -0.4),
        titleMedium: TextStyle(
            color: textPrimary, fontWeight: FontWeight.w600),
        bodyLarge: TextStyle(color: textPrimary, height: 1.45),
        bodyMedium: TextStyle(color: textSecondary, height: 1.45),
        labelLarge: TextStyle(fontWeight: FontWeight.w700),
      ),
      inputDecorationTheme: const InputDecorationTheme(
        filled: true,
        fillColor: surface,
        hintStyle: TextStyle(color: textMuted),
        contentPadding:
            EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        border: border,
        enabledBorder: border,
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: BorderSide(color: primary),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
          borderSide: BorderSide(color: Color(0xFFFF6B6B)),
        ),
      ),
      cardTheme: CardThemeData(
        color: surfaceCard,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: surfaceBorder, width: 1),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surface,
        surfaceTintColor: Colors.transparent,
        indicatorColor: primary.withValues(alpha: 0.18),
        labelTextStyle: WidgetStateProperty.resolveWith((states) => TextStyle(
              fontSize: 11,
              fontWeight: states.contains(WidgetState.selected)
                  ? FontWeight.w700
                  : FontWeight.w500,
              color: states.contains(WidgetState.selected)
                  ? primaryLight
                  : textMuted,
            )),
        iconTheme: WidgetStateProperty.resolveWith((states) => IconThemeData(
              color: states.contains(WidgetState.selected)
                  ? primaryLight
                  : textMuted,
            )),
      ),
      progressIndicatorTheme:
          const ProgressIndicatorThemeData(color: primary),
      chipTheme: ChipThemeData(
        backgroundColor: surfaceSunken,
        side: const BorderSide(color: surfaceBorder),
        labelStyle: const TextStyle(color: textSecondary, fontSize: 12),
        shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(999)),
      ),
      snackBarTheme: const SnackBarThemeData(
        backgroundColor: surfaceSunken,
        contentTextStyle: TextStyle(color: textPrimary),
        behavior: SnackBarBehavior.floating,
      ),
    );
  }
}
