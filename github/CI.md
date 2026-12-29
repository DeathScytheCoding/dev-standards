# Efficient and reliable CI

Applies to GitHub projects in every planning mode. Use equivalent guardrails with other CI providers.
The objective is fewer wasted runs and runner minutes, not weaker verification. The agent must
implement the project-specific commands, cache keys and applicable platform checks; templates are
starters, not working CI until adapted and verified.

## 1. Local first, before pushing

- Keep one documented, repeatable local check entry point (for example `scripts/ci/check.sh`, a
  Make target, or a native script) used by the local agent and the CI job. Include the project's
  formatter check, lint, tests, build/type checks and applicable security/verification steps.
  Use locked dependencies and the same supported toolchain as CI. Do not just run the formatter
  or tests that cover the changed file if the rest of the required suite is feasible.
- Before every push, check the exact commit(s) being pushed against the last verified state. Run
  all applicable local checks for code, dependencies, CI, build/config and uncertain changes;
  for positively identified documentation-only changes run the approved docs checks and diff
  validation. Before opening or updating a PR, verify its complete change, not only the most
  recent commit. Before release/promotion, run the applicable release checks. A prior passing
  result may be reused only for unchanged inputs and the same commands/toolchain; record it.
- Do not push a known failing check, bypass hooks, or use speculative GitHub pushes/reruns as a
  debugging loop. Investigate CI logs and reproduce the failure locally, fix it, re-run checks,
  and push one verified correction. Never rerun unchanged failed jobs except for a diagnosed
  transient infrastructure failure. Record commands, outcomes and evidence in the handoff.
- If hosted/OS/hardware-only checks genuinely cannot run locally, record what could not run and
  why, run every feasible equivalent, and get approval for the smallest necessary CI diagnostic
  or verification run. Never claim success or waive a required check on that basis.

## 2. One validation run per pull request revision

- By default run required integration checks on `pull_request` targeting approved integration
  branches (main, or main and development for registry Docker projects). Do not also trigger the
  same check workflow on every working-branch push, including sprint/delivery branches. Before a
  PR exists, agents validate locally; draft and open PRs receive checks on new commits. If a
  merge queue is enabled, also support `merge_group: checks_requested` for required checks.
  Do not enable a merge queue for the Docker profile without implementing and verifying its
  equivalent promotion-source and release-evidence checks on queue events.
- Add a push trigger only for distinct post-merge work on explicitly named long-lived branches
  (publication, deployment, merged-commit verification needed by a release, or an approved
  integration check). Do not trigger it for every branch or tag. Consolidate overlapping jobs
  or share the same scripts instead of installing two competing CI workflows.
- Set read-only validation concurrency by unique workflow and PR number/ref, with cancellation
  of superseded PR runs. For example `group: ci-${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}`
  and `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`. Do not cancel required
  merge-queue checks, release/publish/deploy or other side-effecting work; use a separate queue/
  concurrency group with cancellation disabled and appropriate ordering/idempotency. Do not
  put PR cancellation at the top level of an existing mixed publishing workflow if doing so
  would change its release queue. Give jobs bounded, project-specific timeouts.

## 3. Skip expensive work safely

- Always start a workflow that supplies a required check. Whole-workflow `paths`, `paths-ignore`
  and `[skip ci]` can leave required checks pending or hide failures. Instead use a lightweight
  classifier inside the workflow, run docs checks for verified docs-only changes, and conditionally
  skip expensive build/test/platform jobs. Require one stable check that reports the actual
  result; if using multiple jobs, make an `always()` gate inspect `needs.*.result` and the
  classifier decision so skipped, canceled or failed required work cannot turn green.
- Use the complete PR diff against its merge base with sufficient Git history; classify renames
  using both old and new paths. On missing history, classification error, unknown paths, or no
  reliable diff, run full checks. For merge queues run full validation. Never skip based only
  on the latest commit, filename extension, or title. An explicit, owner-approved allowlist
  of non-runtime documentation paths is needed; default to full checks until configured.
  Source, tests, dependencies/lockfiles, scripts, CI, build config, Dockerfiles, version metadata,
  generated assets, docs used by the build/application, or mixed changes require the appropriate
  full checks. Even a docs-only PR must validate its diff, docs links/format as applicable and
  any mandatory approval/security/promotion checks. Do not use docs-only as a generic test waiver.
- For registry Docker projects keep the stable SemVer gate: unchanged main version skips image
  publication, increased version builds/publishes, invalid/decreasing fails. Under the approved
  development policy every merged integration triggers its prerelease build; docs-only optimization
  must not silently change that behavior. Preserve exact merged-commit verification, promotion
  source/dev evidence and version checks, immutable tags and alias/digest verification. Adapt PR
  heavy-build skipping only when no relevant runtime/build inputs changed and these checks remain.

## 4. Cache and shorten the critical path

- Prefer the ecosystem setup action's supported dependency cache or a reviewed explicit cache.
  Key caches on runner OS, architecture, relevant toolchain/runtime/version, lockfile(s) and build
  settings as appropriate. Use narrowly scoped safe restore keys; always run locked dependency
  resolution/installation and actual tests. A cache hit is never proof that a check passed.
  Examples: npm package-manager cache keyed by package-lock.json; Python pip download cache keyed
  by the lock/requirements file; NuGet package cache keyed by packages.lock.json; Rust Cargo
  registry/git cache keyed by Cargo.lock and toolchain. Cache compiler outputs only with validated
  input-sensitive keys; do not share incompatible build outputs across OS/toolchain variants.
- Avoid credentials and sensitive artifacts in caches; do not trust unverified PR-produced cache
  contents for privileged publication. Pin actions to reviewed full commit SHAs; preserve least
  privilege and test cold-cache and warm-cache runs. For container builds use a scoped BuildKit
  layer cache if supported; never put tokens in layers/cache. Build once per exact source/platform
  set within a release run and reuse the verified artifact/digest for publishing where feasible.
- Measure job steps and cache hit rates, total runner minutes by OS, queue time and wall-clock
  duration. Avoid reinstalling toolchains/dependencies or rebuilding the same artifact in multiple
  jobs without reason. Group small related checks when it saves overhead; parallelize demonstrably
  independent long checks only when the time/cost tradeoff is justified. Use appropriate small
  runners, sensible timeouts, and upload only needed evidence/artifacts with bounded retention.

## 5. Platform checks and cost

- Use Linux as the default for portable lint, formatting, unit tests, builds and static checks.
  Windows/macOS jobs are justified by native APIs, platform integration, desktop packaging,
  installers, or an explicitly supported target. Keep required Windows-specific smoke/tests for
  affected changes; consolidate duplicate Windows setup and work where possible.
- Run a minimal affected-platform check per relevant PR, broader OS/version matrices on approved
  release candidates or scheduled/manual validation where risk allows. Do not defer essential
  Windows/macOS coverage for a Windows/macOS-only app or a platform-specific regression. Preserve
  release-quality cross-platform and packaging tests. Confirm current GitHub billing/visibility,
  account included usage and runner pricing before selecting costly matrices for private repos.
  Do not change visibility, enable billing or use self-hosted runners without approval.

## 6. Setup, migration, upgrade and monitoring

1. Inventory existing workflows, branch rules/required check names, triggers, concurrency,
   platforms, caches, version/release side effects, and recent failures, durations and runner
   minutes. Identify duplicates and repeated failure patterns; do not blindly replace working CI.
2. Propose the local check entry point, event/branch matrix, cancellation policy, docs-only
   allowlist, cache plan, platform coverage and any required check name changes. Obtain approval
   during setup/migration/upgrade before modifying workflows or settings. For generic GitHub
   projects adapt `CI.template.yml` plus `classify-changes.py`; for Docker adapt the existing
   `docker/CI.template.yml` instead, avoiding overlapping checks. Copy this policy to `docs/CI.md`,
   along with project-specific commands and decisions. Keep Jira and Markdown reviews unchanged.
3. Implement actual scripts, validate workflow syntax (actionlint or equivalent when available),
   run local checks, and test the event/branch and conditional-job matrix with an approved PR or
   test repository. Cover code + docs, docs-only, rename/mixed/unknown diff, repeated PR updates,
   failure, cache miss/hit, required checks, applicable platform jobs, and unchanged/increased
   version release behavior for Docker. Do not enable publication for a test. Keep old required
   checks until the replacement has been verified and the owner approves any ruleset changes.
4. Record actual verification and expected savings in project decisions; after changes compare
   real workflow run count, failures, job duration, runner minutes by OS and cache hit rate against
   the baseline. Use recent comparable runs; report missing data rather than inventing savings.
   In reviews/retros investigate unusually slow/repeated failed runs and propose improvements.
   Do not change approvals, omit required checks, or accept known failing CI just to save minutes.

References:
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency
- https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks
- https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching
- https://docs.github.com/en/billing/reference/actions-runner-pricing
