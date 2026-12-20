import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../chat/chat_files.dart';
import '../config/app_config.dart';
import '../models/github_repo.dart';

/// Conferma umana in attesa: il server ha messo in pausa la run con
/// `tool_confirm` perché un tool modifica contenuto esistente. Il token è
/// firmato lato server: il client può solo approvare o annullare.
class PendingApproval {
  final String token;
  final String toolName;
  const PendingApproval({required this.token, required this.toolName});
}

/// Branch di un repository GitHub (`GET /api/github/branches`): il branch
/// predefinito (di solito `main`) è sempre il primo della lista.
class GithubBranches {
  final String? defaultBranch;
  final List<String> branches;
  const GithubBranches({required this.defaultBranch, required this.branches});
}

/// Errore leggibile del caricamento dei branch; `githubNotConnected` quando
/// l'account GitHub non è collegato (409 `GITHUB_NOT_CONNECTED`).
class GithubBranchesException implements Exception {
  final String message;
  final bool githubNotConnected;
  const GithubBranchesException(this.message, {this.githubNotConnected = false});
  @override
  String toString() => message;
}

/// Esito di una run: testo accumulato e, se presente, la conferma in attesa.
class AgentRunResult {
  final String output;
  final PendingApproval? pendingApproval;
  const AgentRunResult({required this.output, this.pendingApproval});
}

/// Client API allineato ai contratti web:
/// - POST /api/agent/run { agentId, messages: [{role, content}] } -> SSE
/// - POST /api/chat { messages: [{role, content}] } -> SSE
/// L'autenticazione viaggia via Bearer (il proxy web la accetta per CLI/mobile).
///
/// Contratto SSE (fonte di verità: `src/app/api/agent/run/route.ts`):
/// `text`, `tool_start`, `tool_done`, `file`, `connection`, `tool_confirm`,
/// `awaiting_confirmation`, `done`, `error`. Per riprendere una run in pausa si
/// rimanda lo stesso body con `approval: { token }`.
class AgentCloudClient {
  final String baseUrl;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  AgentCloudClient({this.baseUrl = AppConfig.apiBaseUrl});

  /// Il server accetta il Supabase access token come Bearer (stessa sessione
  /// del web). Il token salvato resta come fallback per login CLI/legacy.
  Future<String?> getToken() async {
    final session = Supabase.instance.client.auth.currentSession;
    if (session != null && session.accessToken.isNotEmpty) {
      return session.accessToken;
    }
    return await _storage.read(key: 'agentcloud_token');
  }

  Future<void> setToken(String token) async {
    await _storage.write(key: 'agentcloud_token', value: token);
  }

  Future<void> logout() async {
    await _storage.delete(key: 'agentcloud_token');
  }

  Map<String, String> _headers(String? token) {
    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (token != null && token.isNotEmpty) {
      headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  /// Itera le righe SSE di una risposta e invoca `onEvent` per ogni evento JSON
  /// completo. Gli errori del server diventano eccezioni.
  static Future<void> _forEachEvent(
    http.StreamedResponse response,
    void Function(Map<String, dynamic> event) onEvent,
  ) async {
    await for (final line in response.stream
        .transform(utf8.decoder)
        .transform(const LineSplitter())) {
      if (!line.startsWith('data: ')) continue;
      Map<String, dynamic> data;
      try {
        data = jsonDecode(line.substring(6)) as Map<String, dynamic>;
      } catch (_) {
        continue;
      }
      onEvent(data);
    }
  }

  /// Esegue un agente specifico e restituisce testo finale + eventuale conferma
  /// in attesa. `approvalToken` riprende una run messa in pausa.
  ///
  /// `onEvent` (opzionale) riceve ogni evento SSE grezzo: la UI può mostrare
  /// tool in esecuzione e richieste di connessione, come la chat web.
  Future<AgentRunResult> runAgent({
    required String agentSlug,
    required String prompt,
    List<Map<String, String>>? history,
    String? approvalToken,
    GithubRepoLink? githubRepo,
    void Function(Map<String, dynamic> event)? onEvent,
  }) async {
    final token = await getToken();
    final url = Uri.parse('$baseUrl/api/agent/run');

    final body = <String, dynamic>{
      'agentId': agentSlug,
      'messages': [
        if (history != null) ...history,
        {'role': 'user', 'content': prompt},
      ],
      if (approvalToken != null) 'approval': {'token': approvalToken},
      // Repository collegato: il server espone i tool `github_repo_*` sul
      // branch scelto (senza branch: quello predefinito del repository).
      if (githubRepo != null) 'githubRepo': githubRepo.toPayload(),
    };

    final request = http.Request('POST', url)
      ..headers.addAll(_headers(token))
      ..body = jsonEncode(body);

    final streamed = await request.send();
    if (streamed.statusCode < 200 || streamed.statusCode >= 300) {
      throw Exception('Errore esecuzione agente (${streamed.statusCode})');
    }

    final buffer = StringBuffer();
    PendingApproval? pending;
    String? errorMessage;

    await _forEachEvent(streamed, (data) {
      onEvent?.call(data);
      final type = data['type'] as String?;
      if (type == 'text' && data['content'] is String) {
        buffer.write(data['content'] as String);
      } else if (type == 'file') {
        buffer.write(fileEventBlock(data) ?? '');
      } else if (type == 'tool_confirm') {
        final t = data['token'];
        if (t is String && t.isNotEmpty) {
          pending = PendingApproval(
            token: t,
            toolName: (data['toolName'] as String?) ?? 'tool',
          );
        }
      } else if (type == 'error') {
        errorMessage = (data['message'] ?? data['error'] ?? "Errore dell'agente").toString();
      }
    });

    if (errorMessage != null) throw Exception(errorMessage);
    return AgentRunResult(output: buffer.toString(), pendingApproval: pending);
  }

  /// Invia un messaggio alla chat generica in streaming (chunk di testo).
  Stream<String> sendChatMessage({
    required String message,
    String? agentSlug,
  }) async* {
    final token = await getToken();
    final url = Uri.parse('$baseUrl/api/chat');

    final request = http.Request('POST', url)
      ..headers.addAll(_headers(token))
      ..body = jsonEncode({
        'messages': [
          {'role': 'user', 'content': message},
        ],
        if (agentSlug != null) 'agentId': agentSlug,
      });

    final response = await request.send();

    if (response.statusCode >= 200 && response.statusCode < 300) {
      await for (final line in response.stream
          .transform(utf8.decoder)
          .transform(const LineSplitter())) {
        if (!line.startsWith('data: ')) continue;
        Map<String, dynamic> data;
        try {
          data = jsonDecode(line.substring(6)) as Map<String, dynamic>;
        } catch (_) {
          continue;
        }
        if (data['type'] == 'text' && data['content'] is String) {
          yield data['content'] as String;
        } else if (data['type'] == 'error') {
          throw Exception(data['message'] ?? data['error'] ?? 'Errore chat');
        }
      }
    } else {
      throw Exception('Errore connessione chat (${response.statusCode})');
    }
  }

  /// Crea un link di condivisione in sola lettura (POST /api/chat/share).
  /// Richiede login: lo snapshot è congelato, il destinatario vede senza
  /// poter modificare. Ritorna l'URL completo da copiare/condividere.
  Future<String> shareChat({
    required String title,
    required List<Map<String, String>> messages,
  }) async {
    final token = await getToken();
    if (token == null || token.isEmpty) {
      throw Exception('Accedi per condividere la conversazione.');
    }
    final url = Uri.parse('$baseUrl/api/chat/share');
    final res = await http.post(
      url,
      headers: _headers(token),
      body: jsonEncode({'title': title, 'messages': messages}),
    );
    if (res.statusCode < 200 || res.statusCode >= 300) {
      String reason = 'Impossibile creare il link.';
      try {
        final data = jsonDecode(res.body) as Map<String, dynamic>;
        if (data['error'] is String) reason = data['error'] as String;
      } catch (_) {}
      throw Exception(reason);
    }
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    final path = data['url'] as String?;
    if (path == null || path.isEmpty) throw Exception('Risposta di condivisione inattesa.');
    return path.startsWith('http') ? path : '$baseUrl$path';
  }

  /// Branch di un repository, letti dal server con il token dell'integrazione
  /// GitHub del tenant (l'app non vede mai il token).
  Future<GithubBranches> fetchGithubBranches(String owner, String repo) async {
    final token = await getToken();
    if (token == null || token.isEmpty) {
      throw const GithubBranchesException('Accedi per leggere i branch.');
    }
    final uri = Uri.parse('$baseUrl/api/github/branches').replace(
      queryParameters: {'owner': owner, 'repo': repo},
    );
    final res = await http.get(uri, headers: _headers(token));
    Map<String, dynamic> data = const {};
    try {
      final decoded = jsonDecode(res.body);
      if (decoded is Map<String, dynamic>) data = decoded;
    } catch (_) {}
    if (res.statusCode == 409 || data['code'] == 'GITHUB_NOT_CONNECTED') {
      throw const GithubBranchesException(
        'GitHub non è collegato: collegalo dalle integrazioni per usare il repository.',
        githubNotConnected: true,
      );
    }
    if (res.statusCode == 404) {
      throw const GithubBranchesException('Repository non trovato o senza accesso.');
    }
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw GithubBranchesException('Impossibile leggere i branch (${res.statusCode}).');
    }
    final branches = (data['branches'] is List)
        ? (data['branches'] as List).whereType<String>().toList()
        : <String>[];
    final defaultBranch = data['defaultBranch'];
    return GithubBranches(
      defaultBranch: defaultBranch is String ? defaultBranch : null,
      branches: branches,
    );
  }

  /// Provider collegati (GET /api/integrations/status, righe con
  /// `status: connected`). Vuoto se non loggato o in errore: la griglia
  /// mostra tutto "da collegare" invece di bloccarsi.
  Future<Set<String>> fetchConnectedProviders() async {
    final token = await getToken();
    if (token == null || token.isEmpty) return {};
    try {
      final res = await http.get(
        Uri.parse('$baseUrl/api/integrations/status'),
        headers: _headers(token),
      );
      if (res.statusCode < 200 || res.statusCode >= 300) return {};
      return connectedProvidersFrom(jsonDecode(res.body));
    } catch (_) {
      return {};
    }
  }

  static Set<String> connectedProvidersFrom(Object? json) {
    final providers = json is Map ? json['providers'] : null;
    if (providers is! List) return {};
    return {
      for (final p in providers.whereType<Map>())
        if (p['status'] == 'connected' && p['provider'] is String) p['provider'] as String,
    };
  }

  /// Agenti posseduti dall'utente (GET /api/user/owned, stesso contratto usato
  /// dal web per badge "Acquistato"/"Apri in chat"). Empty quando non loggato.
  Future<List<String>> fetchOwnedAgents() async {
    final token = await getToken();
    if (token == null || token.isEmpty) return const [];
    final res = await http.get(
      Uri.parse('$baseUrl/api/user/owned'),
      headers: _headers(token),
    );
    if (res.statusCode < 200 || res.statusCode >= 300) {
      // Non è una condizione bloccante: il marketplace resta comunque
      // navigabile, solo senza badge "posseduto".
      return const [];
    }
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    final owned = data['owned'];
    if (owned is! List) return const [];
    return owned.whereType<String>().toList();
  }

  /// Aggiunge un agente al carrello server (`POST /api/cart`): stesso
  /// carrello del web, così il checkout nella pagina /cart trova gli item.
  /// `false` quando manca la sessione o la richiesta fallisce.
  Future<bool> addToCart(String slug) async {
    final token = await getToken();
    if (token == null || token.isEmpty) return false;
    try {
      final res = await http.post(
        Uri.parse('$baseUrl/api/cart'),
        headers: _headers(token),
        body: jsonEncode({'agentSlug': slug}),
      );
      // 409 = già posseduto: non è un errore di sincronizzazione.
      return (res.statusCode >= 200 && res.statusCode < 300) ||
          res.statusCode == 409;
    } catch (_) {
      return false;
    }
  }

  /// Rimuove un agente dal carrello server (`DELETE ?agentSlug=`).
  Future<void> removeFromCart(String slug) async {
    final token = await getToken();
    if (token == null || token.isEmpty) return;
    try {
      await http.delete(
        Uri.parse('$baseUrl/api/cart?agentSlug=${Uri.encodeQueryComponent(slug)}'),
        headers: _headers(token),
      );
    } catch (_) {
      // Best effort.
    }
  }

  /// Svuota il carrello server (DELETE senza query).
  Future<void> clearServerCart() async {
    final token = await getToken();
    if (token == null || token.isEmpty) return;
    try {
      await http.delete(
        Uri.parse('$baseUrl/api/cart'),
        headers: _headers(token),
      );
    } catch (_) {
      // Best effort: il carrello locale resta la fonte in caso di offline.
    }
  }

  /// URL web per collegare un'integrazione dopo un evento `connection`:
  /// si apre nel browser esterno (l'OAuth si completa sul sito). Ritorna
  /// `null` per i provider senza flusso diretto (si apre la pagina integrazioni).
  static String connectUrlFor(String baseUrl, String provider) {
    final p = provider.toLowerCase();
    if (p.contains('gmail') || p.contains('calendar')) {
      return '$baseUrl/api/auth/google/connect';
    }
    const direct = {
      'sheets': 'google_sheets',
      'drive': 'google_drive',
      'docs': 'google_docs',
      'forms': 'google_forms',
      'analytics': 'google_analytics',
      'outlook': 'microsoft_outlook',
      'notion': 'notion',
      'slack': 'slack',
      'hubspot': 'hubspot',
      'github': 'github',
      'clickup': 'clickup',
      'asana': 'asana',
      'airtable': 'airtable',
      'trello': 'trello',
      'woocommerce': 'woocommerce',
      'mailchimp': 'mailchimp',
    };
    for (final entry in direct.entries) {
      if (p.contains(entry.key)) return '$baseUrl/api/integrations/${entry.value}/authorize';
    }
    return '$baseUrl/dashboard/integrations';
  }
}
