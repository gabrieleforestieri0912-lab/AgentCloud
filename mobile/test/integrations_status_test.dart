import 'package:flutter_test/flutter_test.dart';
import 'package:agentcloud_mobile/src/api/agentcloud_client.dart';

void main() {
  test('stato integrazioni: solo i provider collegati', () {
    final connected = AgentCloudClient.connectedProvidersFrom({
      'providers': [
        {'provider': 'gmail', 'status': 'connected'},
        {'provider': 'slack', 'status': 'disconnected'},
        {'provider': 'shopify', 'status': 'connected'},
        {'status': 'connected'},
      ],
    });
    expect(connected, {'gmail', 'shopify'});
    expect(AgentCloudClient.connectedProvidersFrom({'providers': null}), isEmpty);
    expect(AgentCloudClient.connectedProvidersFrom('x'), isEmpty);
  });
}
