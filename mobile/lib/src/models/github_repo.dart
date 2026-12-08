/// Repository GitHub collegato alla chat, con il branch su cui lavorare.
///
/// Specchio di `src/lib/github-repos.ts` (web): stessa forma, stesso parser.
/// Il token GitHub non è qui: resta nelle integrazioni del tenant sul server,
/// l'app manda solo `owner/repo/branch` nel body di `/api/agent/run`.
class GithubRepoLink {
  final String owner;
  final String repo;

  /// Branch di lavoro; `null` = branch predefinito del repository (di solito `main`).
  final String? branch;

  const GithubRepoLink({required this.owner, required this.repo, this.branch});

  String get fullName => '$owner/$repo';

  /// Etichetta per la UI: `owner/repo · branch`.
  String label({String defaultLabel = 'predefinito'}) => '$fullName · ${branch ?? defaultLabel}';

  bool sameRepo(GithubRepoLink other) =>
      owner.toLowerCase() == other.owner.toLowerCase() &&
      repo.toLowerCase() == other.repo.toLowerCase();

  GithubRepoLink withBranch(String? next) =>
      GithubRepoLink(owner: owner, repo: repo, branch: cleanBranchName(next));

  /// Il body di `/api/agent/run` (`githubRepo`).
  Map<String, String> toPayload() => {
        'owner': owner,
        'repo': repo,
        if (branch != null) 'branch': branch!,
      };

  Map<String, dynamic> toJson() => {
        'owner': owner,
        'repo': repo,
        if (branch != null) 'branch': branch,
      };

  static GithubRepoLink? fromJson(Object? json) {
    if (json is! Map) return null;
    final owner = _cleanSegment('${json['owner'] ?? ''}');
    final repo = _cleanSegment('${json['repo'] ?? ''}');
    if (owner.isEmpty || repo.isEmpty) return null;
    final branch = json['branch'];
    return GithubRepoLink(
      owner: owner,
      repo: repo,
      branch: branch is String ? cleanBranchName(branch) : null,
    );
  }
}

String _cleanSegment(String value) {
  final cleaned = value
      .trim()
      .replaceFirst(RegExp(r'\.git$', caseSensitive: false), '')
      .replaceAll(RegExp(r'[^A-Za-z0-9._-]'), '');
  return cleaned.length > 100 ? cleaned.substring(0, 100) : cleaned;
}

/// Pulisce un nome di branch come il web: niente spazi né caratteri che git
/// rifiuta nei ref; gli slash interni restano (`feature/login`).
String? cleanBranchName(String? value) {
  var cleaned = (value ?? '')
      .trim()
      .replaceAll(RegExp(r'[\s~^:?*\[\\\x00-\x1f\x7f]'), '')
      .replaceAll(RegExp(r'\.{2,}'), '.')
      .replaceAll(RegExp(r'^/+|/+$'), '')
      .replaceFirst(RegExp(r'\.lock$', caseSensitive: false), '');
  if (cleaned.length > 100) cleaned = cleaned.substring(0, 100);
  return cleaned.isEmpty ? null : cleaned;
}

/// Accetta `owner/repo`, un URL GitHub (anche `/tree/<branch>` o `.git`), la
/// forma SSH `git@github.com:owner/repo.git`, e il branch con `#branch` o
/// `@branch`. `null` se non si riconosce un repository.
GithubRepoLink? parseGithubRepoInput(String raw) {
  var value = raw.trim();
  if (value.isEmpty) return null;

  String? branch;
  final hash = value.indexOf('#');
  if (hash >= 0) {
    branch = cleanBranchName(value.substring(hash + 1));
    value = value.substring(0, hash).trim();
  }

  GithubRepoLink? build(String owner, String repo) {
    final o = _cleanSegment(owner);
    final r = _cleanSegment(repo);
    if (o.isEmpty || r.isEmpty) return null;
    return GithubRepoLink(owner: o, repo: r, branch: branch);
  }

  if (value.toLowerCase().startsWith('git@') || (value.contains('@') && value.contains(':'))) {
    final match = RegExp(r':([^/]+)/([^/]+)$').firstMatch(value);
    if (match == null) return null;
    return build(match.group(1)!, match.group(2)!);
  }

  if (RegExp(r'^https?://', caseSensitive: false).hasMatch(value)) {
    final uri = Uri.tryParse(value);
    if (uri == null || !RegExp(r'github\.com$', caseSensitive: false).hasMatch(uri.host)) return null;
    final parts = uri.pathSegments.where((p) => p.isNotEmpty).toList();
    if (parts.length < 2) return null;
    if (branch == null && parts.length > 3 && parts[2] == 'tree') {
      branch = cleanBranchName(parts.sublist(3).join('/'));
    }
    return build(parts[0], parts[1]);
  }

  final at = value.indexOf('@');
  if (at >= 0) {
    branch ??= cleanBranchName(value.substring(at + 1));
    value = value.substring(0, at);
  }
  final parts = value.split('/').where((p) => p.isNotEmpty).toList();
  if (parts.length < 2) return null;
  return build(parts[0], parts[1]);
}
