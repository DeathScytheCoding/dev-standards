# Changelog

All changes to dev-standards. Each version lists the files that changed, so `UPGRADE.md` knows what to update in projects.

## [1.5.0] - 2026-12-29

### Added

- installed task-scoped rule modules and a short AGENTS.md with explicit read-before-action triggers
- added seven reusable Markdown commands with Claude Code, Codex and custom directory layouts
- added a project handoff skill with optional local lifecycle hooks for compaction, restoration and work completion
- added version-first setup routing and an install inventory for approved, repeatable upgrades
- documented brainstorming before Scrum intake and using fresh sessions with project handoff
- files: `INSTALL.md`, `setup.cjs`, `rules/`, `commands/`, `handoff/`, `AGENTS.template.md`, `README.md`, `BOOTSTRAP.md`, `MIGRATE.md`, `UPGRADE.md`, `languages/`, `jira/WORKFLOW.md`, `scrum/SPRINT.template.md`, `templates/HANDOFF.template.md`, `tests/check-modular-standards.cjs`
- automatic cleanup for merged sprint/delivery branches on GitHub; retain main, development, the default branch and approved long-lived branches
- native GitHub deletion with verified protection preferred; optional scoped, lease-checked Actions fallback when native cleanup cannot be safely enabled
- branch inventory, approval, verification and follow-up during bootstrap, migration and upgrade; no retrospective branch sweeps
- Jira migration now proposes meaningful multi-issue epics, reuses matching epics, leaves standalone items unassigned, and verifies approved Jira parent relationships without double-counting work; includes a reviewed epic-grouping option for already migrated Jira backlogs
- files: `jira/MIGRATION.md`, `jira/WORKFLOW.md`, `jira/ISSUE_TEMPLATES.md`
- CI efficiency: local checks before pushes, PR-only validation and cancellation, conservative docs-only classification, locked caches, Linux-first platform coverage, measurement and release-safe concurrency
- files: `github/CI.md`, `github/CI.template.yml`, `github/classify-changes.py`, `tests/check-ci-classifier.py` (new); `rules/git.md` (local CI gate), `BOOTSTRAP.md`, `MIGRATE.md`, `UPGRADE.md`, `README.md`, `docker/CI.template.yml`, `docker/WORKFLOW.md`
- files: `github/BRANCH_CLEANUP.md`, `github/cleanup-merged-branches.template.yml`, `tests/check-branch-cleanup.py` (new); `rules/git.md` (merged branch cleanup), `BOOTSTRAP.md`, `MIGRATE.md`, `UPGRADE.md`, `README.md`, `docker/WORKFLOW.md`

## [1.4.1] - 2026-12-26

### Fixed

- skipped stable container builds, pushes, latest updates and release creation when main's SemVer is unchanged; rejected invalid or decreasing versions
- preserved nightly publication for internal-only development merges without artificially bumping the repository version
- gated CI before the image build and corrected stable alias reconciliation when a later same-version merge follows a release
- files: `AGENTS.template.md` (FIXED: scrum, versioning), `README.md`, `UPGRADE.md`, `docker/WORKFLOW.md`, `docker/CI.template.yml`, `docker/compute-tags.py`, `jira/WORKFLOW.md`, `tests/check-docker-tags.py`

## [1.4.0] - 2026-12-26

### Added

- optional Jira planning backend with Scrum sprints or Kanban delivery batches, native issue tracking and Jira version management
- connector-first workflow with capability checks, approved REST fallback, scoped mappings, issue templates, dated evidence, retry/reconciliation and approval gates
- Jira issue keys in squash commits, branches and PR references; Kanban delivery branch commit rules
- verified, repeatable migration and user-approved cutover that removes obsolete active Markdown planning files, preserves legacy IDs, Git history, historical reviews/retros and technical documentation
- files: `jira/WORKFLOW.md`, `jira/CONFIG.template.yml`, `jira/ISSUE_TEMPLATES.md`, `jira/DELIVERY.template.md`, `jira/MIGRATION.md` (all new)

### Changed

- existing projects keep Markdown Scrum unless the user explicitly enables Jira; outage handling never creates a stale parallel backlog
- Jira issues are Done only after verified merge and acceptance; Jira releases are finalized only after the matching GitHub release and release gates are confirmed
- files: `AGENTS.template.md` (FILL: project; FIXED: session-start, agent-rules, scrum, git, versioning, pull-requests, style, docs),
  `BOOTSTRAP.md`, `MIGRATE.md`, `UPGRADE.md`, `README.md`, `scrum/SPRINT.template.md`,
  `templates/HANDOFF.template.md`, `templates/KNOWN_ISSUES.template.md`, `templates/pull_request_template.md`, `templates/hooks/commit-msg`
- added `tests/check-standards.sh` for commit hook regression checks across Markdown and Jira delivery branches
- added the opt-in container registry profile: protected main/development branches, automatic CI prerelease version + configurable channel alias on development merges, bumped stable version + latest on main promotions, immutable tags, digest verification and release reconciliation
- added `docker/WORKFLOW.md`, `docker/CONFIG.template.yml`, `docker/CI.template.yml`, `docker/compute-tags.py` and `tests/check-docker-tags.py`
- integrated Docker planning and publishing in `AGENTS.template.md`, `BOOTSTRAP.md`, `MIGRATE.md`, `UPGRADE.md`, `README.md`, `jira/WORKFLOW.md`, `jira/MIGRATION.md`, `templates/pull_request_template.md`, `templates/HANDOFF.template.md`, `templates/hooks/commit-msg` and `tests/check-standards.sh`

## [1.3.1] - 2026-12-18

### Changed

- rewrote the README: quick start with the setup prompt near the top, what a project gets, a workflow diagram, the rules at a glance, languages and tools
- files: `README.md`

## [1.3.0] - 2026-12-18

### Added

- Rust language notes: stable rustfmt with same-line braces as an exception (like Go), workspace lints, clippy with `-D warnings`, cargo-audit
- files: `languages/rust.md` (new), `languages/generic.md`

## [1.2.0] - 2026-12-18

### Added

- project documents modelled on Catalysta: `docs/SPEC.md` (requirements and acceptance criteria with IDs), `docs/DECISIONS.md`
  (`D-` entries and decision records), `docs/KNOWN_ISSUES.md` (`K-` entries), `docs/HANDOFF.md` (rewritten each session)
- end-of-session steps: sprint checkpoint row, handoff, decisions and known issues
- Definition of Ready, spec references on backlog items, and a Deferred table on the board
- sprint plans with plan decisions for the user, traceability, "not in this sprint", evidence of done, verification commands,
  a checkpoint table and retro improvement actions
- agent rules: record assumptions as decisions, follow the spec, never fake completion, report checks that could not run, keep history
- `ci` commit type
- optional commit scope: `feat(auth): login page`
- migration rules for specs, decisions logs, known issues, project context files and combined scrum documents
- files: `templates/SPEC.template.md`, `templates/DECISIONS.template.md`, `templates/KNOWN_ISSUES.template.md`,
  `templates/HANDOFF.template.md` (all new), `templates/LESSONS.template.md`, `scrum/SPRINT.template.md`, `scrum/BACKLOG.template.md`,
  `scrum/KANBAN.template.md`, `templates/hooks/commit-msg`, `AGENTS.template.md` (FIXED sections: session-start, agent-rules, scrum, git, docs),
  `BOOTSTRAP.md`, `MIGRATE.md`, `README.md`

### Changed

- sprint branches are named `sprint/NN-<summary>` (for example `sprint/07-login-and-accounts`)
- backlog items are estimated in story points (1, 2, 3, 5, 8, 13) instead of S/M/L, and sprints are planned to a points capacity

### Removed

- `templates/decisions.template.md`, replaced by `templates/DECISIONS.template.md`

## [1.1.0] - 2026-12-18

### Added

- Kanban board as the single record of item status, with Proposed, Ready, Sprint planned, In progress, Blocked, Verify, Done and Dropped tables
- conversion of existing planning files (boards, backlogs, roadmaps, sprint notes) during migration, keeping their IDs
- pre-release versions such as `1.0.0-rc.2`
- "Needs your verification" section in the PR template, for checks only the user can do
- files: `scrum/KANBAN.template.md` (new), `scrum/BACKLOG.template.md`, `scrum/SPRINT.template.md`, `templates/pull_request_template.md`,
  `AGENTS.template.md` (FIXED sections: session-start, scrum, versioning, pull-requests), `BOOTSTRAP.md`, `MIGRATE.md`, `README.md`

### Changed

- item status moved out of `BACKLOG.md` and onto `KANBAN.md`
- the migration sprint takes the next free sprint number instead of always being sprint 01

## [1.0.0] - 2026-12-18

### Added

- first version of the standards
- files: everything
