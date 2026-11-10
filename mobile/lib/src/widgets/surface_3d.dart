import 'package:flutter/material.dart';

/// Superficie 3D: lo stesso costrutto del badge azzurro del sito web
/// (`src/app/globals.css` → `--o3d-*`).
///
/// La grammatica di profondità è sempre la stessa:
///   - la luce arriva dall'alto: la faccia sfuma da un tono più chiaro
///     in alto a uno più scuro in basso;
///   - sotto la faccia c'è una PARETE estrusa, dello spessore di
///     [depth], disegnata come una copia solida della forma spostata
///     in basso (in Flutter una `BoxShadow` con `blurRadius: 0` fa
///     esattamente questo: riempie il tracciato spostato);
///   - infine l'ombra a contatto stacca l'oggetto dal piano su cui
///     appoggia.
///
/// Sul web la stessa costruzione è in `.o3d-badge` / `.o3d-input`.
/// Qui i colori sono quelli dell'app (indigo), non quelli del web
/// (azzurro): la STRUTTURA è la stessa, la palette resta quella
/// dell'app.
class Surface3D extends StatefulWidget {
  const Surface3D({
    super.key,
    required this.child,
    required this.face,
    this.faceTop,
    this.faceBottom,
    this.wall,
    this.border,
    this.focusedWall,
    this.focusedBorder,
    this.radius = 12,
    this.depth = 6,
    this.contact = const Color(0x73000000),
  });

  /// Il contenuto che poggia sulla faccia.
  final Widget child;

  /// Colore della faccia (il "corpo" dell'oggetto).
  final Color face;

  /// Tono della faccia sul bordo superiore: la luce dall'alto.
  final Color? faceTop;

  /// Tono della faccia sul bordo inferiore: il lato in ombra.
  final Color? faceBottom;

  /// Colore della parete estrusa sotto la faccia.
  final Color? wall;

  /// Colore del bordo sottile attorno alla faccia.
  final Color? border;

  /// Colore della parete quando il contenuto ha il focus.
  final Color? focusedWall;

  /// Colore del bordo quando il contenuto ha il focus.
  final Color? focusedBorder;

  /// Raggio degli angoli.
  final double radius;

  /// Spessore della parete estrusa.
  final double depth;

  /// Ombra a contatto sotto il tutto.
  final Color contact;

  @override
  State<Surface3D> createState() => _Surface3DState();
}

class _Surface3DState extends State<Surface3D> {
  bool _focused = false;

  @override
  Widget build(BuildContext context) {
    final wallColor = _focused
        ? (widget.focusedWall ?? widget.wall ?? widget.face)
        : (widget.wall ?? widget.face);
    final borderColor = _focused
        ? (widget.focusedBorder ?? widget.border)
        : widget.border;

    return Focus(
      // Il nodo non chiede il focus e non partecipa al tab order: serve
      // solo a osservare se il contenuto (un campo di testo) è attivo.
      canRequestFocus: false,
      skipTraversal: true,
      descendantsAreFocusable: true,
      onFocusChange: (focused) {
        if (focused != _focused) setState(() => _focused = focused);
      },
      child: Container(
        decoration: BoxDecoration(
          color: widget.face,
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              widget.faceTop ?? widget.face,
              widget.face,
              widget.faceBottom ?? widget.face,
            ],
            stops: const [0, 0.42, 1],
          ),
          borderRadius: BorderRadius.circular(widget.radius),
          border: borderColor == null
              ? null
              : Border.all(color: borderColor),
          boxShadow: [
            // Parete estrusa: copia solida della forma, spostata in
            // basso. Con blurRadius 0 Flutter la disegna come il
            // tracciato pieno offsettato, quindi sotto la faccia resta
            // solo la fascia della parete — senza gradini, come sul web.
            BoxShadow(
              color: wallColor,
              offset: Offset(0, widget.depth),
              blurRadius: 0,
            ),
            // Ombra a contatto: stacca l'oggetto dal piano.
            BoxShadow(
              color: widget.contact,
              offset: Offset(0, widget.depth + 8),
              blurRadius: 18,
              spreadRadius: -6,
            ),
          ],
        ),
        child: widget.child,
      ),
    );
  }
}
