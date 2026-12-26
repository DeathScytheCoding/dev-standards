# Enable Jira in an existing project

Use in an approved standards migration or upgrade. Apart from the cutover delivery itself, do not migrate a running sprint/delivery,
unmerged plan or unrelated changes. Finish the active delivery and reconcile user verification first,
or ask the user to resolve it before cutover. The existing backend and Git review rules apply to the
migration itself; Jira becomes active only after the user merges the verified cutover PR to the current integration branch (main, or development for an existing container profile).
Do not create another active Markdown planning document for Jira projects. The cutover delivery's
temporary bookkeeping is not product backlog; retain it as evidence, not as a new Jira issue.

## 1. Read-only survey and approval

- Inventory every source of live planning: ideas, combined documents, backlogs, boards, sprint plans,
  roadmaps, TODO queues, product known issues, GitHub Issues/Projects and existing Jira tickets.
  Inspect relevant branches, record source commit/path/ID and whether each source is current.
  Ask about conflicting statuses, duplicates, unknown IDs, active work, or uncertain historical versions.
- Identify current project requirements/decisions, acceptance criteria, estimates, dependencies,
  remaining verification, bugs, experiments, release targets, tags and published releases.
- Prepare a mapping of legacy IDs and item relationships, plus all files to remove, archive or retain.
  Keep actual requirements/specs, decisions, lessons, handoffs, evidence, changelog and environment
  limitations in Git. Split combined docs, retaining technical and historical content.
- Confirm a Jira site/project/board, methodology, configuration and permissions per WORKFLOW.md.
  Test read and required operation capabilities in an authorized test project or approved pilot;
  do not create disposable issues/sprints/versions in a live project without approval.
- Show the dry-run inventory, mapping, status counts, versions, ambiguous items, intended file
  changes and rollback/cutover plan. Get user approval before creating or editing Jira records.
  Freeze planning edits in the identified legacy sources during migration; record source commit
  and source lists. Avoid overwriting unrelated concurrent edits.

## 2. Import and verify

- Preserve IDs, titles, original wording of acceptance criteria, notes, priority, estimates,
  status, parent/dependency relationships, decisions and evidence links. Use actual Jira keys
  for future references, keeping legacy IDs searchable. For raw ideas without IDs, assign a stable
  source identity based on the frozen source path/record; preserve the exact original text.
- For each item use a stable migration identity (source repository + legacy ID or stable raw
  record ID). Store it as a Jira migration label plus full identity in description/custom field.
  Record the resulting issue key and source identity in a local migration manifest. Search by
  identity (including existing Jira tickets) before creating; verify exact identity and details.
  If a call times out, re-read and search before retrying. Never blindly create duplicates.
  No comments or timestamps are to be fabricated: carry dated source history as evidence, not
  as invented Jira events. Resolved items can be imported as Done only if the source and merge/
  verification evidence support it; otherwise resolve the mapping with the user.
- Map source statuses to the configured statuses, including Deferred, Dropped and unresolved
  verification. Map Scrum sprint and release references when supported and verified; preserve
  historical review/retro notes locally, do not create fake active/historical sprints or dates.
- Import or link product bugs and GitHub Issues with their original issue URL. Do not close
  them until the user approves the disposition and the Jira import is verified. Disable parallel
  planning at cutover; retain public issue intake if desired, triaged into Jira with links.
- Import verified published release versions (actual tag/release evidence); target unreleased
  versions stay unreleased. Do not create or change Git tags as part of the import.
- Re-read the Jira results with pagination: compare source/target counts, one mapping per
  source record, content, criteria, priority, status, estimates, links, dependencies, versions
  and unresolved checks; reconcile collisions and duplicates. Record omissions and why,
  including any historical data retained only in the archive. A missing required field,
  failed capability check, conflicting record or incomplete import blocks cutover. Share the
  resulting reconciliation and obtain approval before removing active files.

## 3. Cutover, never a dual backlog

Use the approved migration branch, not main or development. Save the frozen source commit, source files, migration
identity-to-Jira-key mapping, verification totals, exceptions, release mapping, date and approval
decision in a dated `docs/jira/MIGRATION.md` record. It is a one-time audit, not a live list.
Before changing files check the sources have not changed since the frozen inventory.

- After import verification, approval and the cutover delivery's review/retro/checkpoint, remove all obsolete active planning files from the
  working tree: `docs/scrum/IDEAS.md`, `BACKLOG.md`, `KANBAN.md`, `SPRINT_TEMPLATE.md`
  and other superseded live boards, roadmaps, backlog/TODO queues (including alternate paths).
  Preserve their Git history via the committed source snapshot; do not leave live or archived
  copies that look like current planning. Do not remove a file with unique content until that
  content has been preserved or explicitly dispositioned.
- Move historical completed sprint plans, checkpoints, reviews, retros and supporting evidence
  to `docs/archive/scrum/` (or an equivalent dated archive) using git mv where possible. Label
  the archive as historical, read-only, not planning authority. Preserve record IDs and dates.
  Archive the completed cutover delivery's evidence too, including its PR link if known.
- Copy the filled CONFIG.yml, WORKFLOW.md, ISSUE_TEMPLATES.md and DELIVERY.template.md to
  `docs/jira/`; create `docs/jira/deliveries/` for new dated evidence. Set AGENTS.md planning
  backend/methodology to Jira. Update links in docs, README, TODO references where safe,
  known-issue and handoff templates; preserve legacy ID cross-reference via the manifest.
  Remove any empty old planning folder. Never regenerate the removed Markdown backlog or board.
- Check there are no active legacy planning files or links/instructions that require one in Jira
  mode. Verify config, docs, hook and normal project test/review checks. Show the user the full
  cutover diff and reconciliation. User personally merges the PR into the current integration branch. Until merge, freeze planning
  on both sides; do not start new implementation based on the partially migrated backend.
- After confirmed merge, re-read Jira, confirm the backend decision and unlock Jira planning.
  On import failure or rejected/abandoned cutover, retain or restore the old source of truth
  through Git; suspend Jira planning and record the partial import in the handoff/manifest.
  Reconcile with the user before retry; never delete imported records automatically. If a user
  later chooses Markdown again, first approve a new verified export and reverse cutover,
  not an automatic outage fallback.
