# MIGRATE — convert an existing project

Use this for an existing unmanaged project. Read `INSTALL.md` first. An earlier dev-standards marker
routes to upgrade even if the project has no code.

In these steps, `<standards>` means the temporary folder you cloned dev-standards into, and "the project" means the
folder you were started in. Never write anything into `<standards>`.

The migration is run as a normal sprint, `sprint/NN-standards-migration`, using the existing approved integration base/target (main by default), so the user approves the plan first and reviews
everything in one PR at the end.

## 1. Survey the project

Change nothing in this step. Collect:

1. **Git state.** `git status`, `git branch -a`, `git remote -v`, the default branch name. If there are uncommitted
   changes, stop and ask the user what to do with them.
2. **Languages and tools.** Languages used, frameworks, package managers, existing formatter, linter and test setups,
   build and run commands, CI files.
3. **Existing agent instructions.** Any `CLAUDE.md`, `AGENTS.md`, `AGENTS.override.md`, `.cursorrules`, `.cursor/rules/`, `.github/copilot-instructions.md`
   or similar. Note anything in them that is specific to this project and worth keeping.
4. **Docs.** README, any changelog, any docs folder. Note especially any specification, decisions log, known issues
   list, project context or "read this first" file, and handoff file, and the ID schemes they use (`D-012`, `K-004`, `CX-4`).
5. **Existing planning files**, on every branch, not just the default one: kanban boards, backlogs, roadmaps,
   sprint notes, TODO lists, release checklists, and GitHub Issues or Projects (`gh issue list`, `gh project list`).
   List each file with its branch and path, what it holds, and the ID scheme it uses (for example `V1-08`, `FUT-01`).
   To look at another branch without switching: `git ls-tree -r --name-only <branch>` and `git show <branch>:<path>`.
6. **Versions and tags** (next step).

Read `<standards>/VERSION`, and the language note in `<standards>/languages/` for each language found
(`generic.md` for languages with no note).

## 2. Audit versions and tags

The project may already have releases. Find them all before choosing a version.

1. List every tag with its commit and date:
   `git for-each-ref refs/tags --sort=creatordate --format="%(refname:short) %(objectname:short) %(creatordate:short)"`.
2. Sort the tags into three groups:
   - **Standard:** `vX.Y.Z`, with or without a pre-release suffix (for example `v1.4.0`, `v1.0.0-rc.2`).
   - **Semver without `v`:** `X.Y.Z` (for example `1.4.0`). Count these as releases of that version.
   - **Other:** anything else (`release-1`, `beta`, `final`).
3. Find versions that were never tagged:
   - The current version in manifest files (`package.json`, `composer.json`, `pyproject.toml`, `.csproj`, `CMakeLists.txt`, a `VERSION` file).
   - Past values of that version field: `git log -p --follow -- <manifest file>` and look for changed version lines.
   - Versions named in an existing changelog, GitHub releases (`gh release list`), or commit messages like "release 1.2".
4. Work out the **current version**: the highest semver version found in any of the places above.
   Remember that a pre-release is lower than its release: `1.0.0-rc.2` comes before `1.0.0`.

Do not create, delete, move or rename any tag in this step.

## 3. Ask the user

Ask everything in one message, and wait for the answers. Show what you found in a short table first.

1. Is the current version you found correct? If no version was found anywhere, should the project start at
   `0.1.0` (still in development) or `1.0.0` (already released and used)?
2. For each past version you found with no tag: should it be tagged? List each as `vX.Y.Z → <commit> <date> <where you found it>`.
   Only propose a tag where you are confident which commit it belongs to.
3. List any "other" tags and say they will be left alone.
4. If the default branch is not `main`: may it be renamed to `main`? (On GitHub this is a repository setting the user may prefer to change themselves.)
5. If there are other long-lived branches with unmerged work: what should happen to them? Do not delete any branch.
6. What from the existing agent instruction files should be kept in the new `AGENTS.md` "Project notes"?
7. For each planning file you found: is it current, and should it be converted (see step 5)? If the current planning files
   exist only on a branch that is not merged into `main`, ask the user to merge that branch first, or to confirm the
   migration should wait. Migrating from `main` while the real plan lives on another branch would lose it.
8. Anything you could not work out yourself, such as the one-line description or how to run the project.
9. Any ideas they want in the backlog straight away.
10. Planning backend: keep the existing Markdown Scrum workflow, or enable Jira with Scrum or Kanban.
    For Jira, survey and dry-run the import using `<standards>/jira/MIGRATION.md`.
    Confirm site, project, board, mappings/capabilities, proposed meaningful epics with their child
    source items and unassigned work, and exact removal/archival plan; wait for approval.
    Do not modify Jira, remove files, or enable the integration before these gates.
11. Docker: if applicable, ask whether to enable registry publishing (or retain existing settings).
    If opted in, inventory existing development/main branches, Dockerfile, CI, image tags/digests
    and versions. Confirm the registry, image, visibility, prerelease channel and CI setup with
    the user. Follow `<standards>/docker/WORKFLOW.md`; never overwrite an existing development
    branch or enable publishing during unapproved migration.
12. Which command layouts to install: Claude Code, Codex, Other, or multiple. For Other, confirm the
    repository-relative path. Include any existing command or hook conflicts and the project-handoff setup in the plan.

13. For GitHub, follow `<standards>/github/BRANCH_CLEANUP.md`: inventory branch retention, open PRs,
    current cleanup settings and permissions; confirm the retained branches and proposed mechanism.
    Include any necessary workflow or settings in the approved migration. Do not delete existing branches.

14. For GitHub, audit workflow failures, runner durations/cost, duplicate events, concurrency,
    caching, required checks and platform-specific work using `<standards>/github/CI.md`.
    Propose a local pre-push gate and efficient CI setup for approval without dropping coverage.

## 4. Create past tags (if approved)

For each past version the user approved: `git tag -a vX.Y.Z <commit> -m "vX.Y.Z"` and push it.
Create a GitHub release for it only if the user asked for one. If you cannot push tags, give the user the commands.
These tags point at commits already on the default branch, so no branch changes.

If the user approved renaming the default branch to `main`, do it now (or give them the steps), before creating the sprint branch.

## 5. Plan the migration sprint

For a Jira opt-in, this migration sprint still uses the original/Markdown planning process as a
temporary staging mechanism. Include the Jira import, verification and cleanup in approved scope;
do not start using Jira as the live backend before the verified cutover PR is merged.

1. Work out the sprint number `NN`: if the old planning files number their sprints, use the next number after the highest one;
   otherwise this is sprint `01`.
2. Create `sprint/NN-standards-migration` from the latest existing integration base (main, or development for an already enabled container profile).
3. Create `docs/scrum/` with `IDEAS.md`, `BACKLOG.md`, `KANBAN.md`, `SPRINT_TEMPLATE.md` and `sprints/` as listed in `BOOTSTRAP.md` step 5,
   leaving `BACKLOG.md` and `KANBAN.md` empty for now if old planning files will be converted into them.
   The other project documents (`SPEC.md`, `DECISIONS.md`, `KNOWN_ISSUES.md`, `LESSONS.md`, `HANDOFF.md`) are made in the
   "Project documents" item. If the project has no spec, write a short one from the README, the code and the backlog,
   and mark it `Proposed` with a decision for the user to approve.
4. Write `docs/scrum/sprints/sprint-NN.md` from the template with these items, keeping only the ones that apply.
   Give each a `B-` ID in `BACKLOG.md` and a row in **Sprint planned** on `KANBAN.md`.

   | Item | Type | Covers |
   | --- | --- | --- |
   | Dev standards setup | `chore` | Modular `AGENTS.md` and shared install inventory, selected command layouts and handoff skill, editor settings, commit hook, PR template, and approved reconciliation of existing agent instructions and hooks |
   | Project documents | `docs` | `docs/SPEC.md`, `DECISIONS.md`, `KNOWN_ISSUES.md`, `LESSONS.md`, `HANDOFF.md` and `docs/scrum/`, converted from the old files where they exist (see "Converting old planning files" below) |
   | Formatter and linter setup | `build` | install and configure the tools from the language notes, replacing any setup that conflicts |
   | Code formatting | `style` | run the formatter over the whole codebase; nothing else in this commit |
   | Test setup | `test` | only if the project has no tests: framework, one passing test, test command |
   | README layout | `docs` | rewrite `README.md` into the dev-standards layout, keeping all its real content |
   | Changelog | `docs` | create `CHANGELOG.md`; add a section for each tagged version found, with what can be learned from tags, releases and commits; write `Earlier changes were not recorded.` where history is missing |

   If Jira is approved, include a further `chore` item: Jira cutover (migration inventory, proposed
   epic grouping, verified import and parent membership, evidence preservation and active planning file removal). Stage the mapping without treating the
   migration's own temporary bookkeeping as product backlog. Keep the migration review as evidence,
   not as a fake active Jira sprint.

5. The migration normally makes no release, because nothing a user would notice changes. Say so in the plan.
6. In the plan, list every old planning file and exactly where its content will go.
7. Follow "Scrum process → 2. Sprint planning" in `<standards>/rules/scrum.md` from step 5 on (commit the plan, push, wait for approval).

### Converting old planning files

Do this in the "Project documents" item, in two commits on its task branch, so git can follow each file's history:

1. **Move:** `git mv` each old file to its new path. Change nothing inside yet. Commit.

   | Old file | New path |
   | --- | --- |
   | Kanban board | `docs/scrum/KANBAN.md` |
   | Backlog or roadmap | `docs/scrum/BACKLOG.md` |
   | Sprint plans or notes | `docs/scrum/sprints/sprint-NN.md`, keeping each sprint's number |
   | Specification (`MASTER-SPEC.md`, `SPEC.md`, a requirements doc) | `docs/SPEC.md` |
   | Decisions log | `docs/DECISIONS.md` |
   | Known issues list | `docs/KNOWN_ISSUES.md` |
   | Handoff or "resume here" file | `docs/HANDOFF.md` |
   | A combined document (for example one scrum file holding the backlog, every sprint and the rules) | the part that holds most of it; split out the rest in step 2 |
   | A project context file (`PROJECT_CONTEXT.md`) | stays where it is until step 2 splits it |

2. **Convert:** rewrite each moved file into the dev-standards template layout. Commit.

Rules for converting:

- **Keep IDs.** Items, requirements, decisions and issues keep their existing IDs (`V1-08`, `PB-021`, `CX-4`, `D-063`, `K-012`),
  so references in other docs, commits and code still work. Only items created from now on use `B-` IDs.
  New decisions and issues continue the existing `D-` and `K-` numbering.
- **Completed sprints** are moved and renamed only, not reformatted. Only the current or next sprint uses the new template.
- **Status words** map to board tables: backlog or ready → **Ready**; planned → **Sprint planned**; in progress → **In progress**;
  blocked → **Blocked / needs decision**; needs validation, testing or verify → **Verify**; done or implemented and verified → **Done**;
  deferred or future → **Deferred**; won't do → **Dropped**.
- **Estimates** already in story points are kept. Estimates in another scheme (hours, sizes) are kept in each item's Notes,
  and the item gets a story point estimate.
- **Specifications** keep their structure and IDs. Add the "How to use this document" section if it is missing. Do not rewrite a working spec.
- **A combined scrum document** is split: backlog → `BACKLOG.md`, statuses → `KANBAN.md`, each sprint's section → its sprint file
  (merged with that sprint's separate plan file if there is one), change log and history → kept with the sprint files or `docs/archive/`.
  Rules that only restate dev-standards (definitions of ready and done, working agreements) are replaced by the corresponding rules indexed by `AGENTS.md`;
  rules specific to this project go in `AGENTS.md` "Project notes". List each dropped rule in the plan so the user can object.
- **A project context file** is split: landmines, pitfalls and dead ends → `LESSONS.md`; build commands, layout and architecture rules
  → `AGENTS.md` FILL sections; "resume here" → `HANDOFF.md`; anything left → `docs/archive/`, linked from `AGENTS.md`.
- **Board columns** map the same way: to-do or ready → **Ready**; doing → **In progress**;
  blocked or waiting → **Blocked / needs decision**; testing, review or verify → **Verify**; done → **Done**;
  won't do → **Dropped**. Keep each row's detail and evidence text. Ask the user about any column that does not map clearly.
- **Status in backlog or roadmap files** moves to the board. Every item ends up on `KANBAN.md` exactly once;
  if the old backlog and the old board disagree about an item, ask the user.
- **Titles** of items not yet done are rewritten as noun phrases (`Add keyboard shortcuts` → `Keyboard shortcuts`), with
  the old title kept in the item's Notes. Titles of done items stay as they are.
- **Acceptance criteria** and details carry over word for word. Do not shorten or reinterpret them.
- **Product descriptions** go in the Objective section of `SPEC.md`, unless an existing spec already has them.
- **Anything that does not map** (release gates, evidence logs, checklists, research notes) stays a separate file:
  move it into `docs/` with `git mv` and link it from `BACKLOG.md`. Never drop content.
- Update every link that pointed to a moved file.
- Delete the old planning folder only once it is empty.

## 6. Do the sprint

Build `AGENTS.md` and install the modules, commands and handoff skill using `BOOTSTRAP.md` step 5 and
`INSTALL.md`. Keep project-local instructions in the agreed destination, and keep existing command files
and client settings unless reconciliation was part of the approved plan. Validate the files before recording
the installed standards marker. For a new registry enablement,
keep publishing disabled through the migration PR and obey the prior branch policy; include the
Docker workflow/config/tag helper and fully implement CI in approved scope. Document the prior integration target
for the current migration PR even if the final verified commit selects the registry profile. After the verified
migration merge, create or reconcile development from the approved stable baseline, protect both
branches, validate real CI and registry access, and then enable automatic publication with user
approval. If already enabled, retain the current container profile and existing protection/CI rules. Use Markdown during this migration
sprint (even if Jira was selected for future work). Follow the new `AGENTS.md` as normal:
task branches, squash merges, review, retro, hand-off.

For an approved Jira cutover, follow `<standards>/jira/MIGRATION.md` after conversion.
The original sources (including any pre-conversion files) must be identified in the import audit.
Verify the import and obtain removal approval, then complete review/retro/checkpoint and record
migration results while the temporary planning files exist. Make the final cutover commit on the
migration branch: archive historical evidence including this sprint, remove obsolete live files,
switch the backend and install Jira docs/config. Reconcile the standards inventory for the Jira backend,
including retirement of the temporary managed Scrum rule. Review the final diff and run checks again; use
the Jira handoff/PR template with the migration audit and historical evidence links. Do not run
the Markdown checkpoint or recreate a planning file after the cutover commit. No actual Jira
planning starts until the user merges; suspend on failure and keep the old backend authoritative.

Include the approved branch cleanup mechanism in the migration; install the scoped workflow only
if native cleanup cannot be safely used. Activate and verify after the migration PR is merged and
retained branches are protected, including development for a new registry profile. Record the
mechanism, retained branches, verification and any pending admin steps in `docs/DECISIONS.md`.

Include approved CI efficiency changes in the migration. Follow `<standards>/github/CI.md`,
implement and test the actual local/CI commands and workflow behavior, preserve required checks,
release semantics and platform coverage, and record the baseline and follow-up verification in
`docs/CI.md` and `docs/DECISIONS.md`. Do not blindly replace working workflows.

Extra rules for this sprint:

- The `style: code formatting` commit must contain formatting changes only. Run the full test suite after it.
  If the formatter changes behaviour anywhere (for example JavaScript `return` followed by a brace on the next line), fix it in the same item and list it in the review.
- If the formatter produces a huge diff, mention the size in the sprint summary so the user knows what to expect in the PR.
- Add anything surprising you learned about the codebase to `docs/LESSONS.md` in the retro.
- PR title: `Sprint NN: Standards Migration`.

The README prompt handles cleanup of its temporary upstream checkout.
