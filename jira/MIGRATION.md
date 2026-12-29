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
- Show the dry-run inventory, mapping (including the proposed epic structure below), status counts,
  versions, ambiguous items, intended file
  changes and rollback/cutover plan. Get user approval before creating or editing Jira records.
  Freeze planning edits in the identified legacy sources during migration; record source commit
  and source lists. Avoid overwriting unrelated concurrent edits.

### Plan meaningful epics

Before importing, review the complete deduplicated backlog against the specification, roadmap,
existing Jira epics and existing parent relationships. Propose epics around a coherent product
outcome, capability or substantial technical initiative that benefits from tracking several pieces
of implementation work together, regardless of whether they span sprints or releases.

- Reuse a matching existing epic and preserve valid source epic membership. Propose a change to an
  existing relationship only if the evidence supports it; never silently reparent existing work.
- A newly inferred epic must have at least two distinct, independently useful backlog issues that
  contribute to the same outcome. Subtasks of one issue, duplicates, or artificially splitting one
  item do not qualify. Name the epic for the outcome, with a short rationale, scope and success
  criteria grounded in the source requirements, not just a generic category, issue type or sprint.
  Do not invent scope, child work or estimates to fill an epic. Existing legitimate epics are
  preserved even if only one child remains or completed work is already archived.
- Standalone improvements, isolated bugs, and unrelated tasks may stay unassigned; never create
  a catch-all epic or force every issue into one. Zero new epics is a valid result if no related
  group exists. Do not force work into an ill-fitting epic because it shares a component or release.
- In the approval dry run, show each proposed or reused epic, its outcome and rationale, existing
  key or stable proposed ID, candidate child source IDs/titles, and unassigned items. Flag ambiguous
  membership, overlapping epics and any proposed reparenting for the user's decision. Verify the
  destination supports creating Epic issues and setting/reading the real epic-parent relationship
  for applicable issue types when the plan needs it; discover the actual project fields and legal
  hierarchy, not a guessed field ID or a generic issue link as a substitute. Missing required
  capability blocks approved epic migration until resolved with the user.

Example: three related issues for login, session expiry and account recovery could form an
"Account access" epic if the requirements share that outcome. An unrelated typo fix can remain
unassigned. A single export bug does not justify its own epic.

## 2. Import and verify

- Preserve IDs, titles, original wording of acceptance criteria, notes, priority, estimates,
  status, parent/dependency relationships, decisions and evidence links. Use actual Jira keys
  for future references, keeping legacy IDs searchable. For raw ideas without IDs, assign a stable
  source identity based on the frozen source path/record; preserve the exact original text.
- Import or resolve approved epics before their children. For each newly inferred epic, use a
  stable migration identity based on the source repository and the approved epic mapping ID
  (not its editable title or child count); record and reuse the real Jira key on retry. Create
  with the actual Epic type and the approved outcome/scope/criteria. Assign approved children
  through Jira's verified epic-parent relationship, preserving subtask parentage and separate
  dependency links. Unassigned items stay unassigned. Do not replicate an epic as a Task or add
  story points for the epic on top of its children. Preserve issue-level status, rank, estimates,
  fix versions and evidence; derive the epic's state from its actual work and approved mapping,
  never mark it Done just because the records were imported.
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
  and unresolved checks. Report imported source items separately from newly inferred epic
  containers, reused epic keys and existing epic records so counts remain reconcilable. Re-read
  each approved epic and child's actual parent relationship, verify the approved membership,
  confirm unassigned items remain unassigned and no new single-item/catch-all epics were created.
  Reconcile collisions and duplicates. Record omissions and why,
  including any historical data retained only in the archive. A missing required field,
  failed capability check, conflicting record or incomplete import blocks cutover. Share the
  resulting reconciliation and obtain approval before removing active files.

## 3. Cutover, never a dual backlog

Use the approved migration branch, not main or development. Save the frozen source commit, source files, migration
identity-to-Jira-key mapping, approved epic mapping (epic keys, child source IDs/Jira keys, retained
unassigned items and exceptions), verification totals, exceptions, release mapping, date and approval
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
