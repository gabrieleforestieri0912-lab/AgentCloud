import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../models/github_repo.dart';

/// Repository GitHub collegati alla chat e quello attivo.
///
/// Stessa scelta del web (localStorage): niente tabella sul server. Il
/// repository attivo viaggia nel body di `/api/agent/run` e il server lo usa
/// per i tool `github_repo_*` con il token dell'integrazione GitHub.
class GithubRepoService {
  static const _reposKey = 'agentcloud_github_repos_v1';
  static const _activeKey = 'agentcloud_github_active_repo_v1';
  static const maxRepos = 20;

  Future<List<GithubRepoLink>> readRepos() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_reposKey);
    if (raw == null || raw.isEmpty) return const [];
    try {
      final decoded = jsonDecode(raw);
      if (decoded is! List) return const [];
      return decoded.map(GithubRepoLink.fromJson).whereType<GithubRepoLink>().take(maxRepos).toList();
    } catch (_) {
      return const [];
    }
  }

  Future<GithubRepoLink?> readActive() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_activeKey);
    if (raw == null || raw.isEmpty) return null;
    try {
      return GithubRepoLink.fromJson(jsonDecode(raw));
    } catch (_) {
      return null;
    }
  }

  /// Collega (o aggiorna, es. cambio branch) un repository e lo rende attivo.
  Future<void> link(GithubRepoLink link) async {
    final repos = (await readRepos()).where((r) => !r.sameRepo(link)).toList();
    await _saveRepos([link, ...repos]);
    await setActive(link);
  }

  Future<void> setActive(GithubRepoLink? link) async {
    final prefs = await SharedPreferences.getInstance();
    if (link == null) {
      await prefs.remove(_activeKey);
    } else {
      await prefs.setString(_activeKey, jsonEncode(link.toJson()));
    }
  }

  Future<void> unlink(GithubRepoLink link) async {
    await _saveRepos((await readRepos()).where((r) => !r.sameRepo(link)).toList());
    final active = await readActive();
    if (active != null && active.sameRepo(link)) await setActive(null);
  }

  Future<void> _saveRepos(List<GithubRepoLink> repos) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      _reposKey,
      jsonEncode(repos.take(maxRepos).map((r) => r.toJson()).toList()),
    );
  }
}
