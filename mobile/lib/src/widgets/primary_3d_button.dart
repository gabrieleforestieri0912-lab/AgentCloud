import 'package:material_ui/material_ui.dart';

import '../theme/theme.dart';
import 'surface_3d.dart';

/// CTA con lo stesso materiale dei bottoni pieni del web (`.o3d-button`):
/// faccia a gradiente azzurro, parete estrusa di 2px, ombra a contatto.
///
/// [light] è la variante bianca (`o3d-button--white`) usata per le azioni
/// secondarie sul fondo nero. [expand] porta il bottone a tutta larghezza.
class Primary3DButton extends StatelessWidget {
  final String label;
  final IconData? icon;
  final VoidCallback? onPressed;
  final bool expand;
  final bool light;

  const Primary3DButton({
    super.key,
    required this.label,
    this.icon,
    this.onPressed,
    this.expand = false,
    this.light = false,
  });

  @override
  Widget build(BuildContext context) {
    const radius = 12.0;
    final enabled = onPressed != null;

    final face = light ? const Color(0xFFEEF3F9) : AgentCloudTheme.primary;
    final faceTop =
        light ? const Color(0xFFFFFFFF) : AgentCloudTheme.primaryLight;
    final faceBottom =
        light ? const Color(0xFFDCE6F2) : AgentCloudTheme.primaryDark;
    final wall = light ? const Color(0xFFB9C7D8) : AgentCloudTheme.primaryDark;
    final foreground = light ? const Color(0xFF16202C) : Colors.white;

    return Opacity(
      opacity: enabled ? 1 : 0.45,
      child: Surface3D(
        face: face,
        faceTop: faceTop,
        faceBottom: faceBottom,
        wall: wall,
        border: light ? const Color(0xFFD8E1EC) : null,
        radius: radius,
        depth: 2,
        contact: const Color(0x33000000),
        child: Material(
          color: Colors.transparent,
          borderRadius: BorderRadius.circular(radius),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onPressed,
            child: SizedBox(
              width: expand ? double.infinity : null,
              height: 48,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 18),
                child: Row(
                  mainAxisSize: expand ? MainAxisSize.max : MainAxisSize.min,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (icon != null) ...[
                      Icon(icon, size: 18, color: foreground),
                      const SizedBox(width: 8),
                    ],
                    Flexible(
                      child: Text(
                        label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: foreground,
                          fontWeight: FontWeight.w700,
                          fontSize: 14,
                          letterSpacing: -0.1,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
