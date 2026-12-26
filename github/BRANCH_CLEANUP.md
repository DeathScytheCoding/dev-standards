# Automatic merged-branch cleanup

Applies to both planning backends and all GitHub projects, including registry-publishing Docker projects.

## Policy

- Delete temporary remote working branches automatically after their PR is merged into the approved integration branch. For Dev Standards, `sprint/` and `delivery/` are reserved for disposable working branches; local task branches continue to be removed after a successful squash merge.
- Keep `main`, the default branch, `development` (when used), and every approved long-lived release, maintenance or integration branch. A `development` -> `main` promotion must never delete `development`. Never put persistent branches in disposable namespaces.
- Never delete an unmerged branch, a branch with additional work or open dependent PRs, a fork branch, or a Git tag. Do not sweep existing branches during setup. If classification or merge evidence is ambiguous, retain the branch and ask the owner.
- Do not reuse a merged working branch name. Fetch/prune stale remote-tracking refs on the next session; remove the corresponding local branch only after verifying merged work and no local-only changes. Never force-delete an uncertain branch.

## Setup, migration and upgrade

1. Inventory the actual default and integration branches, all remote branches, open PRs and dependencies, existing auto-deletion setting, protection/rulesets and Actions permissions. Confirm the retained branches and any existing exceptions with the owner. Include the plan in the setup/migration/upgrade approval. For a new Docker opt-in, include `development` even before it is created.
2. Prefer GitHub's built-in **Automatically delete head branches** (Settings -> General -> Pull Requests). It requires repository administration access. Before enabling, enforce deletion restrictions for every non-disposable branch, including the default, `main`, `development`, and other retained branches, without automatic/admin bypass. A deletion-only branch ruleset covering all branches except the approved disposable namespaces, plus explicit protection for any retained exception, is preferable to individual rules that miss newly created branches. Do not alter unrelated protection requirements. Confirm effective protection and that disposable branches are eligible for native cleanup. Never enable the repository-wide option if you cannot verify that scope is safe.
3. If native cleanup cannot safely be used (for example a private repository without deletion rulesets), keep it disabled and, with approval, adapt `cleanup-merged-branches.template.yml` into `.github/workflows/cleanup-merged-branches.yml`. Install on the default and approved integration branches through the normal PR process. The starter accepts only same-repository, merged PRs into an approved integration branch with a disposable `sprint/NN-...` or `delivery/NN-...` head; customize the approved targets and retained exceptions before enabling. This does not replace required Docker branch protection. Do not install both mechanisms. Do not bypass unavailable protections or widen credentials to make cleanup work.
4. Verify settings/permissions after approval and record the chosen mechanism, retained branches, exceptions, integration targets and validation in `docs/DECISIONS.md`. If admin access is missing, give the owner the exact Settings steps and record cleanup as pending. If neither mechanism can be safely enabled, leave branches intact and report manual cleanup as a limitation. For migration/upgrade, preserve existing branches and activate only the approved mechanism after the verified change is merged and persistent branches are protected.
5. Validate in an authorized disposable test repository or with owner-approved disposable branches: merged sprint/delivery PR is removed; closed-unmerged PR, a fork PR, a protected or non-allowlisted branch, a changed head, and a branch with an open dependent PR are retained. For Docker, verify a promotion retains `development` and both stable/prerelease CI still target the correct branches. If live testing is not possible, record it as pending rather than claiming success. No branch deletion solely to test protection on a production branch.

For non-GitHub remotes, use the equivalent verified scoped setting if available; otherwise retain branches and ask for manual cleanup. For local-only projects, skip remote automation.

References:
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
