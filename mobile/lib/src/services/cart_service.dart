import 'package:flutter/foundation.dart';
import '../api/agentcloud_client.dart';
import '../models/cart.dart';

class CartService extends ChangeNotifier {
  final List<CartItem> _items = [];
  final AgentCloudClient _client = AgentCloudClient();

  List<CartItem> get items => List.unmodifiable(_items);
  int get count => _items.length;
  int get totalCents => _items.fold(0, (sum, it) => sum + it.priceCents);
  String get totalDisplay => '€${(totalCents / 100).toStringAsFixed(2)}';
  bool get isEmpty => _items.isEmpty;

  /// `syncServer: false` quando l'agente in chat l'ha già aggiunto al server.
  void add(String slug, {bool syncServer = true}) {
    if (_items.any((it) => it.agentSlug == slug)) return;
    _items.add(CartItem(agentSlug: slug));
    notifyListeners();
    // Best effort: il carrello server è quello che il checkout web legge.
    if (syncServer) _client.addToCart(slug);
  }

  void remove(String slug) {
    _items.removeWhere((it) => it.agentSlug == slug);
    notifyListeners();
    _client.removeFromCart(slug);
  }

  void clear() {
    _items.clear();
    notifyListeners();
    _client.clearServerCart();
  }

  bool contains(String slug) => _items.any((it) => it.agentSlug == slug);
}
