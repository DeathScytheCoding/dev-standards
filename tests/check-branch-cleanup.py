"""Exercise the actual inline fallback script without network or credentials."""
import contextlib
import copy
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

TEMPLATE = Path(__file__).resolve().parents[1] / 'github/cleanup-merged-branches.template.yml'
SCRIPT = '\n'.join(line.removeprefix('          ') for line in
                   TEMPLATE.read_text().split("          python3 - <<'PY'\n", 1)[1].split('\n          PY', 1)[0].splitlines())
CODE = compile(SCRIPT, str(TEMPLATE), 'exec')
REPO = 'owner/project'
SHA = 'a' * 40
EVENT = {'repository': {'default_branch': 'main'}, 'pull_request': {
    'merged': True, 'head': {'ref': 'sprint/01-login', 'sha': SHA, 'repo': {'full_name': REPO}},
    'base': {'ref': 'main', 'repo': {'full_name': REPO}}}}


class CleanupTests(unittest.TestCase):
    def execute(self, *, merged=True, head='sprint/01-login', base='main', repo=REPO,
                bases='main', retained='main development', default='main', sha=SHA, pages=None):
        event = copy.deepcopy(EVENT)
        event['repository']['default_branch'] = default
        pr = event['pull_request']
        pr['merged'] = merged
        pr['head'].update(ref=head, sha=sha, repo={'full_name': repo})
        pr['base']['ref'] = base
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / 'event.json'
            path.write_text(json.dumps(event))
            env = {'GITHUB_EVENT_PATH': str(path), 'GITHUB_REPOSITORY': REPO,
                   'GITHUB_SERVER_URL': 'https://github.com', 'GH_TOKEN': 'fake',
                   'CLEANUP_BASES': bases, 'RETAINED_BRANCHES': retained}
            with patch('os.environ', {**os.environ, **env}), patch('subprocess.check_output', return_value=json.dumps(pages or [[]])), \
                 patch('subprocess.run') as run, contextlib.redirect_stdout(io.StringIO()):
                try:
                    exec(CODE, {})
                except SystemExit as e:
                    self.assertEqual(e.code, 0)
                return [c.args[0] for c in run.call_args_list if 'push' in c.args[0]]

    def test_eligible_heads(self):
        for head, base in [('sprint/01-login', 'main'), ('delivery/02-fix', 'development')]:
            with self.subTest(head=head):
                pushes = self.execute(head=head, base=base, bases=base)
                self.assertEqual(len(pushes), 1)
                self.assertIn('--force-with-lease=refs/heads/' + head + ':' + SHA, pushes[0])
                self.assertEqual(pushes[0][-1], ':refs/heads/' + head)

    def test_retain_unsafe_heads(self):
        cases = [{'merged': False}, {'repo': 'fork/project'}, {'head': 'development'},
                 {'head': 'main'}, {'head': 'release/1.x'}, {'head': 'sprint/01-login', 'default': 'sprint/01-login'},
                 {'retained': 'sprint/01-login'}, {'base': 'development'}, {'sha': 'bad'},
                 {'head': 'sprint/01-login/more'}, {'head': 'feat/login'}]
        for case in cases:
            with self.subTest(case=case):
                self.assertEqual(self.execute(**case), [])

    def test_open_dependent_prs(self):
        for side in ('head', 'base'):
            with self.subTest(side=side):
                other = copy.deepcopy(EVENT['pull_request'])
                other['head']['ref'] = 'another-branch'
                other['base']['ref'] = 'another-branch'
                other[side]['ref'] = 'sprint/01-login'
                self.assertEqual(self.execute(pages=[[], [other]]), [])

    def test_git_lease_rejects_new_commits(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            remote = root / 'remote.git'
            local = root / 'local'
            def git(*args, cwd=root, check=True):
                result = subprocess.run(['git', *args], cwd=cwd, capture_output=True, text=True)
                if check:
                    self.assertEqual(result.returncode, 0, result.stderr)
                return result
            git('init', '--bare', str(remote))
            git('init', '-b', 'main', str(local))
            git('config', 'user.name', 'Test', cwd=local)
            git('config', 'user.email', 'test@example.invalid', cwd=local)
            git('commit', '--allow-empty', '-m', 'first', cwd=local)
            old = git('rev-parse', 'HEAD', cwd=local).stdout.strip()
            ref = 'refs/heads/sprint/01-login'
            git('push', str(remote), 'HEAD:' + ref, cwd=local)
            git('commit', '--allow-empty', '-m', 'new work', cwd=local)
            new = git('rev-parse', 'HEAD', cwd=local).stdout.strip()
            git('push', str(remote), 'HEAD:' + ref, cwd=local)
            stale = git('push', '--force-with-lease=' + ref + ':' + old, str(remote), ':' + ref, cwd=local, check=False)
            self.assertNotEqual(stale.returncode, 0)
            self.assertEqual(git('--git-dir=' + str(remote), 'rev-parse', ref).stdout.strip(), new)
            git('push', '--force-with-lease=' + ref + ':' + new, str(remote), ':' + ref, cwd=local)
            self.assertNotEqual(git('--git-dir=' + str(remote), 'show-ref', '--verify', ref, check=False).returncode, 0)


if __name__ == '__main__':
    unittest.main()
