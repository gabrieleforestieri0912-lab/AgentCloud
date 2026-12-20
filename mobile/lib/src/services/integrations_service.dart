import 'package:flutter/foundation.dart';
import '../api/agentcloud_client.dart';

/// Provider OAuth collegati (tabella `tenant_integrations`), condivisi tra la
/// schermata Integrazioni e la chat: quando un agente scollega un'app, la
/// chat lo segnala qui e la griglia si aggiorna come sul web.
class IntegrationsService extends ChangeNotifier {
  final AgentCloudClient _client = AgentCloudClient();
  Set<String> _connected = {};

  bool isConnected(String? provider) => provider != null && _connected.contains(provider);

  Future<void> load() async {
    _connected = await _client.fetchConnectedProviders();
    notifyListeners();
  }

  void markDisconnected(String provider) {
    if (_connected.remove(provider)) notifyListeners();
  }
}
