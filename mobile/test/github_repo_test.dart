import 'package:agentcloud_mobile/src/models/github_repo.dart';
import 'package:flutter_test/flutter_test.dart';

/// Stesso comportamento del parser web (`src/lib/github-repos.ts`).
void main() {
  test('owner/repo senza branch', () {
    final r = parseGithubRepoInput('acme/shop')!;
    expect(r.fullName, 'acme/shop');
    expect(r.branch, isNull);
  });

  test('URL, .git e SSH', () {
    expect(parseGithubRepoInput('https://github.com/acme/shop.git')!.fullName, 'acme/shop');
    expect(parseGithubRepoInput('git@github.com:acme/shop.git')!.fullName, 'acme/shop');
  });

  test('branch da /tree/<branch>, #branch e @branch', () {
    expect(parseGithubRepoInput('https://github.com/acme/shop/tree/feature/login')!.branch, 'feature/login');
    expect(parseGithubRepoInput('acme/shop#develop')!.branch, 'develop');
    expect(parseGithubRepoInput('acme/shop@main')!.branch, 'main');
    final ssh = parseGithubRepoInput('git@github.com:acme/shop.git#release/1.2')!;
    expect(ssh.fullName, 'acme/shop');
    expect(ssh.branch, 'release/1.2');
  });

  test('input non validi e host diversi da GitHub', () {
    expect(parseGithubRepoInput(''), isNull);
    expect(parseGithubRepoInput('solo-owner'), isNull);
    expect(parseGithubRepoInput('https://gitlab.com/acme/shop'), isNull);
  });

  test('cleanBranchName toglie i caratteri non ammessi', () {
    expect(cleanBranchName('  feature/x  '), 'feature/x');
    expect(cleanBranchName('bad name~^:?*['), 'badname');
    expect(cleanBranchName('a..b'), 'a.b');
    expect(cleanBranchName('/main/'), 'main');
    expect(cleanBranchName('   '), isNull);
  });

  test('payload e JSON', () {
    const link = GithubRepoLink(owner: 'acme', repo: 'shop', branch: 'develop');
    expect(link.toPayload(), {'owner': 'acme', 'repo': 'shop', 'branch': 'develop'});
    expect(link.withBranch(null).toPayload(), {'owner': 'acme', 'repo': 'shop'});
    final back = GithubRepoLink.fromJson(link.toJson())!;
    expect(back.fullName, 'acme/shop');
    expect(back.branch, 'develop');
    expect(GithubRepoLink.fromJson({'owner': '', 'repo': 'x'}), isNull);
  });
}
