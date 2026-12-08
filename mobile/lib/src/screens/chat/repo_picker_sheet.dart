import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../../api/agentcloud_client.dart';
import '../../models/github_repo.dart';
import '../../services/github_repo_service.dart';
import '../../theme/theme.dart';

/// Esito del foglio: il repository attivo scelto (null = nessuno).
class RepoPickerResult {
  final GithubRepoLink? active;
  const RepoPickerResult(this.active);
}

/// Apre il foglio "Repository GitHub" della chat: scegliere il repository su
/// cui l'agente lavora, collegarne uno nuovo e scegliere il branch (main o un
/// altro). Stesso flusso del menu "+" della chat web.
Future<RepoPickerResult?> showRepoPickerSheet(
  BuildContext context, {
  required GithubRepoLink? active,
}) {
  return showModalBottomSheet<RepoPickerResult>(
    context: context,
    isScrollControlled: true,
    backgroundColor: AgentCloudTheme.surface,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
    ),
    builder: (_) => _RepoPickerSheet(initialActive: active),
  );
}

class _RepoPickerSheet extends StatefulWidget {
  final GithubRepoLink? initialActive;
  const _RepoPickerSheet({required this.initialActive});

  @override
  State<_RepoPickerSheet> createState() => _RepoPickerSheetState();
}

class _RepoPickerSheetState extends State<_RepoPickerSheet> {
  final GithubRepoService _service = GithubRepoService();
  final AgentCloudClient _client = AgentCloudClient();
  final TextEditingController _repoController = TextEditingController();
  final TextEditingController _branchController = TextEditingController();

  List<GithubRepoLink> _repos = const [];
  GithubRepoLink? _active;
  bool _formOpen = false;
  String? _formError;

  // Branch del repository scritto nel form.
  Timer? _debounce;
  String _branchesKey = '';
  bool _branchesLoading = false;
  String? _branchesError;
  GithubBranches? _branches;

  @override
  void initState() {
    super.initState();
    _active = widget.initialActive;
    _load();
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _repoController.dispose();
    _branchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final repos = await _service.readRepos();
    if (!mounted) return;
    setState(() => _repos = repos);
  }

  void _openForm([GithubRepoLink? repo]) {
    setState(() {
      _formOpen = true;
      _formError = null;
      _repoController.text = repo?.fullName ?? '';
      _branchController.text = repo?.branch ?? '';
    });
    _onRepoChanged(_repoController.text);
  }

  /// Carica i branch quando il campo contiene un repository riconoscibile.
  void _onRepoChanged(String value) {
    _debounce?.cancel();
    final parsed = parseGithubRepoInput(value);
    final key = parsed == null ? '' : parsed.fullName.toLowerCase();
    if (key.isEmpty || key == _branchesKey) return;
    _debounce = Timer(const Duration(milliseconds: 400), () async {
      setState(() {
        _branchesKey = key;
        _branchesLoading = true;
        _branchesError = null;
        _branches = null;
      });
      try {
        final branches = await _client.fetchGithubBranches(parsed!.owner, parsed.repo);
        if (!mounted || _branchesKey != key) return;
        setState(() {
          _branches = branches;
          _branchesLoading = false;
        });
      } catch (e) {
        if (!mounted || _branchesKey != key) return;
        setState(() {
          _branchesError = e is GithubBranchesException
              ? e.message
              : 'Impossibile leggere i branch: scrivi il nome a mano.';
          _branchesLoading = false;
        });
      }
    });
  }

  Future<void> _submit() async {
    final parsed = parseGithubRepoInput(_repoController.text);
    if (parsed == null) {
      setState(() => _formError = 'Repository non valido: usa owner/repository oppure un URL GitHub.');
      return;
    }
    // Il branch scritto nel campo vince su quello dentro l'URL / `#branch`;
    // il branch predefinito non si salva (vuoto = predefinito).
    var branch = cleanBranchName(_branchController.text) ?? parsed.branch;
    if (branch != null && branch == _branches?.defaultBranch && _branchesKey == parsed.fullName.toLowerCase()) {
      branch = null;
    }
    final link = parsed.withBranch(branch);
    await _service.link(link);
    if (!mounted) return;
    Navigator.pop(context, RepoPickerResult(link));
  }

  Future<void> _select(GithubRepoLink? repo) async {
    await _service.setActive(repo);
    if (!mounted) return;
    Navigator.pop(context, RepoPickerResult(repo));
  }

  Future<void> _unlink(GithubRepoLink repo) async {
    await _service.unlink(repo);
    final active = await _service.readActive();
    final repos = await _service.readRepos();
    if (!mounted) return;
    setState(() {
      _repos = repos;
      _active = active;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: SafeArea(
        top: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text(
                'Repository GitHub',
                style: TextStyle(color: AgentCloudTheme.textPrimary, fontSize: 17, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 4),
              const Text(
                "L'agente legge e scrive nel repository scelto, sul branch indicato. Le scritture chiedono sempre la tua conferma.",
                style: TextStyle(color: AgentCloudTheme.textMuted, fontSize: 12, height: 1.4),
              ),
              const SizedBox(height: 12),
              if (_formOpen) _buildForm() else _buildList(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildList() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _RepoTile(
          title: 'Nessun repository',
          selected: _active == null,
          onTap: () => _select(null),
        ),
        for (final repo in _repos)
          _RepoTile(
            title: repo.fullName,
            subtitle: 'Branch: ${repo.branch ?? 'predefinito (main)'}',
            selected: _active != null && _active!.sameRepo(repo),
            onTap: () => _select(repo),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                IconButton(
                  tooltip: 'Cambia branch',
                  icon: const Icon(Icons.call_split_rounded, size: 20, color: AgentCloudTheme.textSecondary),
                  onPressed: () => _openForm(repo),
                ),
                IconButton(
                  tooltip: 'Scollega',
                  icon: const Icon(Icons.delete_outline_rounded, size: 20, color: AgentCloudTheme.textMuted),
                  onPressed: () => _unlink(repo),
                ),
              ],
            ),
          ),
        const SizedBox(height: 8),
        SizedBox(
          width: double.infinity,
          child: OutlinedButton.icon(
            onPressed: () => _openForm(),
            icon: const Icon(Icons.add_rounded, size: 18),
            label: const Text('Collega un repository'),
            style: OutlinedButton.styleFrom(
              foregroundColor: AgentCloudTheme.textPrimary,
              side: const BorderSide(color: AgentCloudTheme.surfaceBorder),
              padding: const EdgeInsets.symmetric(vertical: 12),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildForm() {
    final defaultBranch = _branches?.defaultBranch ?? 'main';
    final typed = cleanBranchName(_branchController.text);
    final selectedBranch = typed ?? _branches?.defaultBranch;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TextField(
          controller: _repoController,
          autofocus: _repoController.text.isEmpty,
          autocorrect: false,
          enableSuggestions: false,
          style: const TextStyle(color: AgentCloudTheme.textPrimary),
          decoration: const InputDecoration(
            labelText: 'Repository',
            hintText: "owner/repository oppure l'URL del repository",
          ),
          onChanged: (v) {
            setState(() => _formError = null);
            _onRepoChanged(v);
          },
        ),
        if (_formError != null) ...[
          const SizedBox(height: 6),
          Text(_formError!, style: const TextStyle(color: Color(0xFFF87171), fontSize: 12)),
        ],
        const SizedBox(height: 12),
        TextField(
          controller: _branchController,
          autocorrect: false,
          enableSuggestions: false,
          style: const TextStyle(color: AgentCloudTheme.textPrimary),
          decoration: InputDecoration(
            labelText: 'Branch',
            hintText: 'Predefinito ($defaultBranch)',
            prefixIcon: const Icon(Icons.call_split_rounded, size: 18),
          ),
          onChanged: (_) => setState(() {}),
          onSubmitted: (_) => _submit(),
        ),
        const SizedBox(height: 8),
        if (_branchesLoading)
          const Text('Carico i branch…', style: TextStyle(color: AgentCloudTheme.textMuted, fontSize: 12))
        else if (_branchesError != null)
          Text(_branchesError!, style: const TextStyle(color: AgentCloudTheme.warning, fontSize: 12))
        else if (_branches != null && _branches!.branches.isNotEmpty)
          // Scelta rapida: il branch predefinito (main) per primo, poi gli altri.
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (final name in _branches!.branches.take(30))
                ChoiceChip(
                  label: Text(
                    name == _branches!.defaultBranch ? '$name · predefinito' : name,
                    style: const TextStyle(fontSize: 12),
                  ),
                  selected: selectedBranch == name,
                  onSelected: (_) => setState(() {
                    _branchController.text = name == _branches!.defaultBranch ? '' : name;
                  }),
                ),
            ],
          ),
        const SizedBox(height: 16),
        Row(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            TextButton(
              onPressed: () => setState(() => _formOpen = false),
              child: const Text('Annulla'),
            ),
            const SizedBox(width: 8),
            ElevatedButton(
              onPressed: _submit,
              style: ElevatedButton.styleFrom(
                backgroundColor: AgentCloudTheme.primary,
                foregroundColor: Colors.white,
              ),
              child: const Text('Collega'),
            ),
          ],
        ),
      ],
    );
  }
}

class _RepoTile extends StatelessWidget {
  final String title;
  final String? subtitle;
  final bool selected;
  final VoidCallback onTap;
  final Widget? trailing;

  const _RepoTile({
    required this.title,
    this.subtitle,
    required this.selected,
    required this.onTap,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      contentPadding: EdgeInsets.zero,
      onTap: onTap,
      leading: Icon(
        selected ? Icons.radio_button_checked_rounded : Icons.radio_button_unchecked_rounded,
        color: selected ? AgentCloudTheme.primaryLight : AgentCloudTheme.textMuted,
        size: 20,
      ),
      title: Text(title, style: const TextStyle(color: AgentCloudTheme.textPrimary, fontSize: 14)),
      subtitle: subtitle == null
          ? null
          : Text(subtitle!, style: const TextStyle(color: AgentCloudTheme.textMuted, fontSize: 12)),
      trailing: trailing,
    );
  }
}
