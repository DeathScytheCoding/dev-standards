# BOOTSTRAP — set up a new project

Use this for a new, unmanaged project. Check the installed identity first using `INSTALL.md`.
An existing managed project follows the upgrade, current or repair route even if it has no source code.

In these steps, `<standards>` means the temporary folder you cloned dev-standards into, and "the project" means the
folder you were started in. Never write anything into `<standards>`.

## 1. Check where you are

1. Read `<standards>/VERSION`. This is the standards version you are applying.
2. List the project folder. If it contains source code (anything beyond a README, a license or empty folders), stop and use `MIGRATE.md`.
3. If the project is not a git repository yet, note that; you will create it in step 4.

## 2. Ask the user

Ask everything in one message, and wait for the answers:

1. Project name.
2. One-line description of what it is, and who will use it.
3. What it should not do, or what is out of scope for now.
4. Languages, frameworks and platforms (for example: PHP 8.3 with Laravel; Python 3.12 command-line tool).
5. GitHub repository URL, if one exists already. If not, ask whether they want you to create one, and whether it is public or private.
6. Their first ideas for the project, as rough as they like.
7. Planning: Markdown (existing Scrum workflow) or Jira (Scrum or Kanban). Default to Markdown if the user
   does not opt in. For Jira, confirm site/project/board, method and setup permission; follow
   `<standards>/jira/WORKFLOW.md` setup and connector checks before creating project files.
   If capability checks fail, ask whether to defer setup or use Markdown; do not silently change backend.
8. If the project uses Docker, ask whether the user wants registry publishing now or local-only images.
   Publishing is opt-in. If enabled, follow `<standards>/docker/WORKFLOW.md`: choose registry/image,
   visibility, prerelease channel (default nightly), platforms, version source and CI authentication.
   Obtain setup approval before creating a registry package or modifying branch protection/CI.
9. Which command layouts to install: Claude Code, Codex, Other, or multiple. For Other, confirm the
   repository-relative destination. Read `<standards>/INSTALL.md` and include the project-handoff setup in the plan.

10. For GitHub, confirm the long-lived branches and automatic merged-branch cleanup plan from
   `<standards>/github/BRANCH_CLEANUP.md`. Obtain approval for repository settings or the fallback workflow.

Do not ask about anything you can decide from this file or the language notes.

## 3. Read the language notes

For each language the user named, read `<standards>/languages/<language>.md`.
For any language with no file there, read `<standards>/languages/generic.md` and follow its steps for an unlisted language.

## 4. Create the repository

1. If there is no git repository: `git init -b main`.
2. If the default branch is not `main`, rename it: `git branch -m main`.
3. If the user gave a GitHub URL, add it as `origin`. If they asked you to create a repository, create it now
   (for example with `gh repo create`) with the visibility they chose. If you cannot, give them the command to run.

## 5. Create the files

Create every applicable file below. Replace every `{{PLACEHOLDER}}`; none may remain anywhere in the project when you finish.

| Project file | Made from |
| --- | --- |
| `AGENTS.md` | `<standards>/AGENTS.template.md` (see the rules below) |
| `docs/dev-standards/` and selected client entry points | Shared install inventory in `<standards>/INSTALL.md` |
| `README.md` | `<standards>/templates/README.template.md` |
| `CHANGELOG.md` | `<standards>/templates/CHANGELOG.template.md` |
| `docs/SPEC.md` | `<standards>/templates/SPEC.template.md` (see the rules below) |
| `docs/DECISIONS.md` | `<standards>/templates/DECISIONS.template.md` |
| `docs/KNOWN_ISSUES.md` | `<standards>/templates/KNOWN_ISSUES.template.md` |
| `docs/LESSONS.md` | `<standards>/templates/LESSONS.template.md` |
| `docs/HANDOFF.md` | `<standards>/templates/HANDOFF.template.md`, filled for this first session |
| `docs/scrum/IDEAS.md` (Markdown only) | `<standards>/scrum/IDEAS.template.md`, with the user's ideas from step 2 added |
| `docs/scrum/BACKLOG.md` (Markdown only) | `<standards>/scrum/BACKLOG.template.md` |
| `docs/scrum/KANBAN.md` (Markdown only) | `<standards>/scrum/KANBAN.template.md` |
| `docs/scrum/SPRINT_TEMPLATE.md` (Markdown only) | `<standards>/scrum/SPRINT.template.md`, copied unchanged |
| `docs/scrum/sprints/.gitkeep` (Markdown only) | empty file |
| `docs/jira/CONFIG.yml` (Jira only) | `<standards>/jira/CONFIG.template.yml`, filled and verified against the site |
| `docs/jira/WORKFLOW.md` (Jira only) | `<standards>/jira/WORKFLOW.md`, copied unchanged |
| `docs/jira/ISSUE_TEMPLATES.md` (Jira only) | `<standards>/jira/ISSUE_TEMPLATES.md` |
| `docs/jira/DELIVERY.template.md` (Jira only) | `<standards>/jira/DELIVERY.template.md` |
| `docs/jira/deliveries/.gitkeep` (Jira only) | empty file |
| `docs/docker/WORKFLOW.md` (registry opt-in only) | `<standards>/docker/WORKFLOW.md` |
| `docs/docker/CONFIG.yml` (registry opt-in only) | `<standards>/docker/CONFIG.template.yml`, filled |
| `scripts/container-tags.py` (registry opt-in only) | `<standards>/docker/compute-tags.py` |
| Container CI workflow and project check/publish scripts (registry opt-in only) | Adapt `<standards>/docker/CI.template.yml` and implement the project-specific scripts; leave publishing disabled until verified |
| `.github/workflows/cleanup-merged-branches.yml` (only if approved fallback is required) | Adapt `<standards>/github/cleanup-merged-branches.template.yml` to the approved integration targets and retained exceptions |
| `docs/CI.md` (GitHub projects) | `<standards>/github/CI.md`, adapted with actual commands, cache, trigger and platform decisions |
| GitHub validation workflow and local check scripts (GitHub projects) | Adapt `<standards>/github/CI.template.yml` and `classify-changes.py` for generic projects; for registry Docker use its CI template instead, avoiding duplicate checks |
| `.github/pull_request_template.md` | `<standards>/templates/pull_request_template.md`, copied unchanged |
| `.editorconfig` | `<standards>/templates/editorconfig`, plus any lines the language notes add |
| `.gitattributes` | `<standards>/templates/gitattributes` |
| `.githooks/commit-msg` | `<standards>/templates/hooks/commit-msg`, copied unchanged, made executable |
| `.gitignore` | the usual ignores for the languages, plus `.env`, `.env.*` and `!.env.example` |
| Formatter, linter and test configs | the config blocks in each language note |
| Version file | wherever the language note says the version lives, set to `0.0.0` |

Rules for `AGENTS.md`:

- Copy every `FIXED` section exactly, character for character, including its `BEGIN` and `END` marker comments.
- Fill every `FILL` section for this project and keep its markers. Set planning backend/methodology to the approved pair. Do not create Markdown planning files for Jira mode. Set container publishing to none or registry according to explicit approval.
- Keep the `language-style` FILL section as a link. Put the language rules in `docs/dev-standards/rules/language.md`,
  one heading per language. Copy just the runtime rules from the notes you read.
- Set `{{STANDARDS_VERSION}}` in the draft root file to `<standards>/VERSION`. Keep the draft outside
  the project until you finish validating the artifacts below.
- Fill the commands table with real commands that work in this project. Write `none` only if a task truly does not apply.
- Follow `INSTALL.md` for Claude Code instruction discovery, native command layouts and hooks.

Rules for `docs/SPEC.md`:

- Write the objective, users and non-goals from the answers in step 2.
- Turn the user's ideas into requirements with IDs (`F-1`, `NF-1`) and at least one acceptance criterion each (`AC-1`).
  Mark anything clearly for later as **[LATER]**. Keep it as short as the project is small.
- Add decision `D-001`, "Initial specification", Author `Agent`, Status `Proposed`. It becomes `Accepted` when the user approves the first backlog.

Then:

1. Install the formatter, linter and test framework from the language notes as project development dependencies.
2. Add one small passing test so the test command has something to run.
3. Turn on the commit hook: `git config core.hooksPath .githooks`.

For GitHub projects follow `<standards>/github/CI.md` during approved setup: implement the same
local/CI check entry point, PR-only validation, PR cancellation, safe docs classification,
locked dependency caching and appropriate platform checks. Preserve the Docker publication rules.
Confirm required checks and any repository settings before activating them.

## 6. Check the setup

All of these must pass before you commit:

1. The install, format, lint and test commands from `AGENTS.md` all run without errors.
2. Search the project and draft root for unreplaced template placeholders matching
   `\{\{[A-Z][A-Z0-9_]*\}\}` (exclude dependency folders and .git); normal GitHub Actions expressions are not placeholders.
3. Jira mode: verify resolved IDs and all required capabilities, no secret config or active Markdown planning files.
4. Registry opt-in: verify Dockerfile, version source, tag mapping and actual CI scripts, with no-publish checks. Keep publication disabled until setup and registry access pass.
5. The hook rejects a bad message and accepts a good one:

   ```
   printf 'bad message\n' > /tmp/msg-bad && .githooks/commit-msg /tmp/msg-bad      # must fail
   printf 'chore: project setup\n\n- added test file\n' > /tmp/msg-good && .githooks/commit-msg /tmp/msg-good   # must pass
   ```

6. Check all active rule paths, command and skill entry points, and configured handoff events according to
   `INSTALL.md`. Record any client trust or runtime step still needed. Finalize the inventory and install the
   draft as `AGENTS.md`, with the validated standards marker.

## 7. First commit

This is the only commit ever made directly on `main`.

```
chore: project setup

- added AGENTS.md from dev-standards v<version>
- added formatter, linter and test setup
- added planning, changelog and lessons docs
- added commit message hook
```

Adjust the bullets to what you actually added. Push `main` if there is a remote.
For registry publishing, create development from this approved initial main commit, push it and
configure approved protection on both branches, including the main promotion source check.
Do not publish on initial branch creation. Confirm the Docker profile and enable publishing
only after verified setup; plan all subsequent integration work from development.

After creating the approved long-lived branches, apply and verify the approved cleanup mechanism
from `<standards>/github/BRANCH_CLEANUP.md`. Record it and any pending owner/admin steps in
`docs/DECISIONS.md`. Do not enable native deletion until retained-branch protection is verified.

## 8. Build the first backlog

For registry publishing, use development as the first sprint/delivery base and follow docs/docker/WORKFLOW.md for merge targets and release handling.

For Jira: follow docs/jira/WORKFLOW.md, create deduplicated Proposed issues directly from the
user's ideas, and show them with the spec for approval. Record the approvals. After approval, follow
the appropriate Scrum or Kanban planning procedure for the first delivery; never create
IDEAS.md, BACKLOG.md, KANBAN.md or SPRINT_TEMPLATE.md.

For Markdown: follow "Scrum process → 1. Backlog" in `docs/dev-standards/rules/scrum.md` using the ideas in `docs/scrum/IDEAS.md`,
adding each item to Proposed on `docs/scrum/KANBAN.md` with its spec references.
Show the user the spec and the backlog together for approval.
There is no sprint branch yet, so do not commit the backlog now: it is committed with the sprint 01 plan.

When the user approves the backlog, follow "Scrum process → 2. Sprint planning" for sprint 01.

## 9. Tell the user

Summarize what was created, how to run the installed commands and handoff skill, and which backlog or plan
approval is pending. The README prompt handles cleanup of its temporary upstream checkout.
