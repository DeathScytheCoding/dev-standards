# UPGRADE — move a project to a newer version of these standards

Use this when the project's `AGENTS.md` was made from dev-standards and its version marker
(`<!-- dev-standards: vX.Y.Z -->`) is older than `<standards>/VERSION`.

In these steps, `<standards>` means the temporary folder you cloned dev-standards into.

## 1. Work out what changed

1. Read the project's version marker and `<standards>/VERSION`.
2. Read every entry in `<standards>/CHANGELOG.md` between those two versions. Each entry lists the files that changed.
3. Read `<standards>/INSTALL.md`, the new `AGENTS.template.md`, and the rules that apply to this project.
   Read the previous install inventory when present. Compare existing files with the inventory and the intended
   files. Verify the current branch, active sprint/delivery, planning backend and Docker profile.
4. For a legacy install with no inventory, use the conversion map below. Use the installed version's known
   template from Git history or a tag when available. Legacy versions do not all have tags. If you cannot
   verify whether an old instruction came from the template, preserve it as a proposed project-specific rule
   and resolve any conflict in the upgrade plan. Do not assume drift is a newer standard.

## 2. Plan it

Carry forward the current backend/methodology and any approved Docker settings. Treat Jira cutover and registry
opt-in as separately requested changes. Keep current command layouts and handoff settings. When upgrading from
an install with no layouts, ask the user to choose Claude Code, Codex, Other, or multiple. Include the custom
project-relative path and any conflicting command or hook entries in the plan.
To enable Jira, first read `<standards>/jira/WORKFLOW.md` and `<standards>/jira/MIGRATION.md`;
include the dry-run survey, connector checks, proposed epic grouping and unassigned work, mapping,
import and exact removal/archival plan.
Wait for all active delivery or unmerged PR work to finish before starting a backend cutover.
For a project already using Jira, an upgrade can include an owner-approved review of previously
imported backlog work for missing meaningful epics: use current Jira records, reuse existing epics,
propose child membership and unassigned items, then verify the approved changes. Do not re-import
issues, restore legacy Markdown planning files, or automatically reparent existing work.

If a sprint or delivery is in progress, finish it first, or ask the user whether to add the
upgrade as an item to that delivery (except a backend switch). Otherwise plan the upgrade as follows:

- Markdown: own sprint `sprint/NN-standards-v<new version>` (dots become hyphens:
  `sprint/09-standards-v1-3-0`), with a `chore` item `Dev standards v<new version>` and a
  `style` item if formatting rules changed. Follow the project's existing Scrum process.
- Jira: approved Jira sprint item or Kanban delivery using the existing workflow. Do not create
  a Markdown sprint or change backend unexpectedly.

For a new registry opt-in, use the existing integration base and prior workflow for the upgrade
itself; do not publish during setup. Audit any existing branches, image/version history and CI;
include the configured Docker profile, branch protections and tested CI in the plan.
For an already enabled container profile, use development as the upgrade integration base.
For upgrades crossing v1.5.0, follow `<standards>/github/BRANCH_CLEANUP.md`: audit the existing
branches, open PRs, deletion settings and protection, confirm retained branches and propose safe
native cleanup or the scoped fallback. Include the mechanism and any required admin steps in the plan.
For upgrades crossing v1.5.0, also audit GitHub CI using `<standards>/github/CI.md`: local check
parity, duplicated runs, cancellation, safe docs-only skipping, caching, platform coverage and
required check/registry protections. Propose the changes and measured baseline for approval.
In the plan list every change the project will see. A Jira cutover uses the existing backend for
the upgrade itself and must include the approved cutover steps before any Jira writes or cleanup.
Stop and wait for approval before implementation. An existing project on the current version can
use the same approved cutover procedure without bumping the standards version again.

### Convert a pre-v1.5.0 root file

| Legacy section | Destination |
| --- | --- |
| Project, commands and layout FILL | Matching project FILL in the new root. Keep real values and approved profile settings. |
| Language style FILL | `docs/dev-standards/rules/language.md`. Retain project-specific exceptions and leave a link in the root FILL. |
| Notes FILL and any content outside template sections | New notes FILL or a linked project-owned document. Preserve custom rules and links. |
| Session start and end | `rules/session.md` and the project handoff skill. Preserve the live `docs/HANDOFF.md` and any pending operations. |
| Agent rules | Root essentials, with changed local rules reconciled in project notes. |
| Scrum | `rules/scrum.md` for Markdown and `rules/delivery-review.md` for either backend. Existing planning records remain authoritative. |
| Git, versioning and pull requests | `rules/git.md`, `rules/releases.md` and `rules/pull-requests.md`. |
| General style, docs, testing and security | `rules/engineering.md`. |

In this table, `rules/` refers to the installed `docs/dev-standards/rules/`. Update references that point to moved
sections and check any retained project-specific rule against the approved workflow. Keep past sprint evidence,
backlog IDs, unresolved approvals, Jira mappings, Docker configuration, and existing user-owned hooks and commands.

## 3. Apply it

1. Install the modules, command layouts and handoff skill using `INSTALL.md`. Apply approved resolutions to
   overlaps. Prepare the new root from the template, copying FIXED sections and preserving FILL content using
   the legacy map on first conversion or the prior install inventory on later upgrades.
2. Keep the current planning backend/methodology and container publishing fields unless an explicit change was
   approved. Keep Markdown Scrum during an upgrade that will cut over to Jira. Activate Jira in the final
   verified migration commit.
3. Keep the old marker while changes are incomplete. Review the target files, active router paths, command
   entry points, local hook definitions and changed project-specific procedures before finalizing the install.
4. Update the project's copies of changed files listed in the changelog (`SPRINT_TEMPLATE.md`, the PR template,
   the commit hook, `.editorconfig`, language configs and so on). If the project's copy was changed on purpose,
   show the user both versions and ask which to keep.
   Templates are backend-specific: do not reinstall removed Markdown planning files or a
   Markdown sprint template for Jira projects. Update Jira workflow and template copies
   while preserving the project's verified CONFIG.yml mapping; do not copy the blank config over it.
   Install/update Docker profile files and CI only for registry opt-in; preserve configured registry,
   channel and version source, and do not overwrite working CI without approval.
   For a registry profile crossing v1.4.1 from an older version, adapt the project's existing CI and publishing
   scripts to the new publish decision: compare versions at the previous and merged main refs
   before building; skip unchanged versions; fail on a decrease. Update the tag helper and
   implement/read-test the version extractor, preserve existing registry settings and verify
   development still publishes prereleases without forcing a version bump. Do not replace
   customized CI blindly.
   Keep new container publishing disabled until the verified cutover PR is merged, development is
   created/reconciled and protected, and the real CI setup is verified and approved. The upgrade PR uses
   the prior integration target even if the final approved commit selects the registry profile.
5. If language rules changed, update `docs/dev-standards/rules/language.md` and the matching configs, and reformat the code in a separate `style` item.
6. Verify the complete approved result. Record the inventory and set the new standards marker in the final
   verified change. Keep the product version and tag history. A repeat request for this installed version
   should report current and leave the project unchanged. Resume or reconcile a partial upgrade before
   attempting a new one.

For branch cleanup, install/adapt the fallback workflow only if needed and approved; retain existing
safe native configuration. Activate and verify the chosen mechanism after the upgrade PR is merged
and retained branches are protected. Record the result and pending steps in `docs/DECISIONS.md`.
Never delete old branches as part of the upgrade.

Apply the approved CI efficiency improvements to existing workflows rather than installing a
second equivalent workflow. Implement local checks, adapt docs/CI.md, verify triggers and required
checks, record measurements and pending verification. Keep container publication concurrency and
version gates intact, and preserve necessary Windows/macOS coverage.

Then review, retro and hand off as usual. Upgrades normally make no release; an already enabled container profile publishes a prerelease after integration merge, but makes no stable release until promotion.

For an approved Jira switch, follow `jira/MIGRATION.md` in the standards repo to import and
verify existing planning and release records, and obtain approval of the reconciliation. Complete
the upgrade's review, retro and checkpoints on the existing branch while the old planning files
still exist. Then remove active Markdown
planning files and archive completed evidence including this delivery. Install the Jira files,
reconcile the standards inventory for Jira, and update AGENTS.md's backend and methodology in the final
cutover commit. Review the final diff again. Open the PR with the audit and evidence links; use the new handoff template but do not
run a Markdown checkpoint after the files are removed. Keep planning frozen until the user merges
the PR; if the cutover fails, preserve the legacy source of truth and report the partial import.
