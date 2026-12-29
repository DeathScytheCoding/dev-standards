<div align="center">

# dev-standards

**One set of rules for every project I build, written for AI coding agents to follow.**

[![Version](https://img.shields.io/github/v/tag/DeathScytheCoding/dev-standards?label=version&sort=semver)](CHANGELOG.md)
[![Versioning: semver](https://img.shields.io/badge/versioning-semver-blue)](https://semver.org)
![Works with Claude Code, Codex and local models](https://img.shields.io/badge/works%20with-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20local%20models-555)

[Quick start](#quick-start) · [What a project gets](#what-a-project-gets) · [How work flows](#how-work-flows) ·
[The rules at a glance](#the-rules-at-a-glance) · [Languages](#languages) · [Changing the standards](#changing-the-standards)

</div>

---

An agent installs a short `AGENTS.md` with project facts and a rule index. The detailed rules live in the project.
The agent reads the files needed for its current task, from planning a sprint to verifying work and opening a pull request.
The same setup prompt installs reusable commands and the project handoff skill.

## Quick start

1. Open an agent (Claude Code, Codex, or a local model) **in the project's folder**.
2. Paste the prompt below.
3. Answer its questions and approve its plan. It stops and waits for you at every decision that matters.

```text
Set up or update this project with my development standards.

1. Get one checkout of https://github.com/DeathScytheCoding/dev-standards
   in a temporary folder outside this project (git clone --depth 1 <url> <folder>).
   You may use an upstream checkout I provide. If upstream is unavailable,
   report the version check as unknown and ask for the files you need.
2. Read that checkout's INSTALL.md and VERSION. Check this project's dev-standards
   marker before deciding whether it has code. Follow the applicable route in
   INSTALL.md: BOOTSTRAP.md, MIGRATE.md, UPGRADE.md, or report current, ahead or
   in need of repair. If I asked for a check only, report the version and skip
   to cleanup.
3. Follow the selected procedure and its approval gates. Install the applicable
   rules, command layouts and project-handoff skill using INSTALL.md. Finish
   and verify the install or upgrade, then report any client trust step needed.
4. Clean up any upstream and staging folders you created for this request once
   you no longer need them. Keep the installed rules in this project.
```

The same prompt works for every case. The agent picks the right path:

| The project | The agent follows | What happens |
| --- | --- | --- |
| New and unmanaged | [`BOOTSTRAP.md`](BOOTSTRAP.md) | Asks about the project, writes the spec and backlog, sets up formatter, linter, tests and docs, then plans sprint 01 |
| Existing and unmanaged | [`MIGRATE.md`](MIGRATE.md) | Surveys the project, audits versions and tags, converts old planning files, and does the whole migration as one sprint you approve and merge |
| Uses an older version of these standards | [`UPGRADE.md`](UPGRADE.md) | Applies only what changed since that version, as a small sprint |
| Current or ahead | [`INSTALL.md`](INSTALL.md) | Reports the versions and keeps the local installation |

> [!TIP]
> The agent uses the project's copy of the rules for daily work. Ask it to check for a newer version or
> run the setup prompt again when you want to upgrade. The agent checks the standards version only on request.

### Choose a planning backend

- **Markdown (default):** the existing repo-based Scrum process, no external connection required.
- **Jira Scrum:** native Jira backlog, issues, sprint planning, reviews and versions.
- **Jira Kanban:** continuous prioritization, WIP limits and approved delivery batches without time-boxed sprints.

Jira Cloud can be used for issue tracking and release planning. Connect an authorized Atlassian
Jira MCP server (or an equivalent client) in the coding agent, and confirm the project, board and
field mappings. The agent discovers its capabilities, not all clients expose the same operations.
Use an authorized Jira REST API client for missing operations where permitted; otherwise stop and
report the missing capability. GitHub for Jira can link development activity using issue keys.
See [Jira workflow](jira/WORKFLOW.md) and [migration/cutover](jira/MIGRATION.md).

Jira is the exclusive source of truth for live planning when enabled. Existing projects are not
automatically switched. After a verified import and user-approved cutover PR, remove the active
Markdown planning files, keeping Git history and historical sprint evidence. During migration the
agent proposes meaningful epics, assigns related backlog issues after approval, and leaves
standalone work unassigned rather than creating one-item or catch-all epics. No dual backlog
or automatic Markdown fallback if the connector is down.

### Efficient GitHub CI

Agents run applicable local checks before pushing. PR validation runs once per revision,
cancels outdated PR runs, uses locked dependency caches and skips expensive checks only for
verified documentation-only changes. Linux is the default; retain platform-specific coverage
where needed. See [CI efficiency](github/CI.md). Publishing remains separate from cancelable checks.

### Registry-publishing Docker applications

Docker projects can opt into a two-branch publishing profile with any supported OCI registry.
The user chooses the registry, package visibility and prerelease wording (default **nightly**).

| Merge | CI builds and publishes | Example |
| --- | --- | --- |
| sprint/delivery -> development | immutable prerelease + configured moving channel | v1.4.0-nightly.12345, nightly |
| development -> main (version increased) | bumped immutable stable version + latest | v1.4.0, latest |
| development -> main (version unchanged) | no build or publication | tags untouched |

All implementation starts from development, and the user merges reviewed integration PRs there.
Only a user-approved development-to-main promotion with a version increase creates a stable build.
Docs-only merges do not bump the version or build/publish a stable image. PRs never publish images. Version tags are immutable, aliases move only to verified
digests, and stable GitHub/Jira release finalization waits for published registry evidence.
See [Docker workflow](docker/WORKFLOW.md) and [CI template](docker/CI.template.yml).

### Day-to-day prompts

Once a project is set up, short prompts are enough:

| You want to | Say |
| --- | --- |
| Capture ideas | `Capture the ideas we agreed on and the remaining questions.` |
| Propose backlog items | `Triage the new ideas and show me Proposed items.` |
| Start the next sprint | `Plan the next sprint.` |
| Kanban work | `Plan the next delivery batch from Jira.` |
| Report an issue | `Record this bug and propose acceptance criteria.` |
| Plan a release | `Review the target Jira version and blockers.` |
| Docker prerelease | `Plan the next development delivery.` |
| Docker stable release | `Prepare development for a stable promotion to main.` |
| Approve a plan | `Sprint plan approved, start the sprint.` |
| Approve a plan's open questions | `Approved, all questions as recommended.` |
| Pick up where the last session stopped | `Continue.` |

### Brainstorm, then capture the ideas

Start a conversation about the problem and brainstorm with the agent until you agree on what to try.
Once the plan is clear, say:

> Put the ideas we agreed on under **New** in `docs/scrum/IDEAS.md`. Include the goal, constraints,
> and any questions we left open. Stop after capturing the ideas.

When you're ready to scope the work, ask the agent to triage the ideas. It will propose backlog items
and acceptance criteria for your review before any sprint is planned. In Jira projects, ask the agent
to capture ideas through the configured Proposed intake.

### Commands and handoff

Choose Claude Code, Codex, a custom project-relative folder, or a combination during setup. Claude Code
gets Markdown commands in `.claude/commands/`. Codex gets repo-local skill entry points for the same
commands. A custom layout such as `.zoo/commands/` gets Markdown files the agent can open by path.

| Command | Use it to |
| --- | --- |
| `capture-ideas` | Record agreed ideas and open questions |
| `triage-backlog` | Prepare Proposed items for approval |
| `plan-next` | Prepare the next sprint or delivery for approval |
| `verify-work` | Run checks and record evidence against acceptance criteria |
| `commit` | Make a local, scoped commit using the project format |
| `pr` | Prepare or open an authorized PR using the correct base and review evidence |
| `standards check` / `standards update` | Check for a newer version or start the approval-based upgrade |

For example, use `/commit` in Claude Code, `$commit` in Codex, or ask a local agent to follow
`docs/dev-standards/commands/commit.md`. Each command uses the existing approval gates.

The separate `project-handoff` skill loads relevant `docs/HANDOFF.md` state when it is missing and
updates the file when project work finishes. With supported local hooks, Claude Code preserves a
checkpoint from its compaction summary and Codex restores the latest checkpoint saved by the skill.
The hooks need Git, Node.js 18+, and any trust the client requires. With hooks unavailable, the agent
uses the checked-in skill through `AGENTS.md`. A new session can resume from the approved plan and the handoff.

## What a project gets

Markdown backend layout (Jira projects use the same core docs but a different planning folder):

```text
your-project/
├── AGENTS.md                  project facts, approval gates and rule index
├── CHANGELOG.md               what changed in each release, for users
├── README.md                  in the standard layout
├── .githooks/commit-msg       rejects commits that break the format
├── .github/pull_request_template.md
├── .editorconfig  .gitattributes  + formatter and linter configs
└── docs/
    ├── SPEC.md                what the project must do, with requirement IDs
    ├── DECISIONS.md           every decision and approval (D-001, D-002, ...)
    ├── KNOWN_ISSUES.md        unresolved problems and environment limits (K-001, ...)
    ├── LESSONS.md             landmines, pitfalls and dead ends
    ├── HANDOFF.md             where the current work stands, for the next session
    ├── dev-standards/
    │   ├── rules/             scoped project instructions, read as needed
    │   ├── commands/          portable Markdown command files
    │   ├── handoff/           project-handoff skill and optional hook helper
    │   └── install.json       managed files and selected command layouts
    └── scrum/
        ├── IDEAS.md           raw ideas
        ├── BACKLOG.md         what each item is, with acceptance criteria
        ├── KANBAN.md          where each item stands
        ├── SPRINT_TEMPLATE.md
        └── sprints/           one plan, checkpoint log, review and retro per sprint
```

For Jira-enabled projects, the `docs/scrum/` live planning folder is replaced with:

```text
docs/jira/
├── CONFIG.yml              non-secret site/project/board and field mappings
├── WORKFLOW.md             agent rules for Scrum/Kanban, issue tracking and releases
├── ISSUE_TEMPLATES.md      standardized Jira issue contents
├── DELIVERY.template.md   dated approval, review and evidence format
├── MIGRATION.md            optional one-time migration audit
└── deliveries/            dated checkpoints, evidence and retrospectives
```

Past sprint records are preserved in a historical archive; product bugs and current work live in Jira.

## How work flows

The diagram below shows Markdown Scrum. Jira Scrum follows the same approval and review gates in Jira;
Kanban substitutes a delivery batch for the sprint. Jira Done requires a verified merge and acceptance,
and Jira versions are released only after the matching GitHub release is confirmed.

```mermaid
flowchart TD
    A([Ideas]) --> B[Backlog items written]
    B --> C{You approve the backlog}
    C --> D[Sprint plan written<br/>on sprint/NN-summary]
    D --> E{You approve the plan}
    E --> F[Each item built on its own<br/>local branch, squash merged]
    F --> G[Sprint review:<br/>tests, style, security, git rules]
    G --> H[Retro: lessons saved]
    H --> I[Version bump and changelog]
    I --> J[Summary and pull request]
    J --> K{You merge into main}
    K --> L[Next session tags the release]
    L --> D
```

| Step | What the agent does |
| --- | --- |
| **Backlog** | Turns ideas into items with acceptance criteria and story points, adds them to the board as *Proposed*, and waits for you. |
| **Plan** | Branches `sprint/NN-<summary>` from `main`, picks items up to the sprint's points capacity, lists open questions with its recommendations, and waits for you. Your approval is recorded as a decision. |
| **Work** | Builds each item on a local `<type>/<title>` branch and squash merges it into the sprint branch as one commit. Items move across the board as they go. |
| **Review** | Checks every acceptance criterion, runs tests, formatter, linter and security audit, reads the full diff, and fixes anything that fails. |
| **Retro** | Records what worked, what didn't, improvement actions, and new lessons in `docs/LESSONS.md`. |
| **Release** | Bumps the version with semver and writes the changelog entry. |
| **Hand-off** | Gives you a summary, lists anything only you can verify, and opens the PR. You merge it. |
| **Tagging** | The next session tags the merged release and creates the GitHub release. |

## The rules at a glance

<details>
<summary><b>Branches</b></summary>

| Branch | Comes from | Merges into | How |
| --- | --- | --- | --- |
| `main` | | | only through sprint/delivery PRs |
| `sprint/07-login-and-accounts` | `main` | `main` | PR with a merge commit, merged by you |
| `delivery/07-login-and-accounts` (Jira Kanban) | `main` | `main` | PR with a merge commit, merged by you |
| `feat/login-page` (local only, Markdown) | the sprint branch | the sprint branch | squash merge by the agent |
| `feat/CAT-42-login-page` (local only, Jira) | sprint/delivery branch | sprint/delivery branch | squash merge by the agent |

Merged temporary working branches are automatically cleaned up after PR merges. `main`,
`development` (if used), the default branch and other retained long-lived branches are never
removed. Setup, migration and upgrades prefer GitHub's native setting with verified protection;
if unsafe or unavailable, an approved scoped workflow is available. See [branch cleanup](github/BRANCH_CLEANUP.md).

</details>

<details>
<summary><b>Commits</b></summary>

Every squash commit names the feature, not the action, and lists the changes in the past tense:

```text
feat(auth): login page

- added login form with email and password fields
- added server-side validation for both fields
- changed header to show a sign-in link
```

Types: `feat` `fix` `refactor` `perf` `style` `docs` `test` `build` `ci` `chore`. The scope is optional.
The commit hook enforces the format and rejects AI attribution lines. In Jira mode append the exact key
to the squash title (e.g. `feat(auth): login page (CAT-42)`) and include issue links in the delivery PR.

</details>

<details>
<summary><b>Versions and releases</b></summary>

Semantic versioning in every project: breaking changes bump MAJOR, features bump MINOR, fixes bump PATCH,
and sprints with nothing user-facing make no release. Pre-releases like `1.0.0-rc.2` are used when asked for.
Tags are `vX.Y.Z`, created on `main` after you merge, and existing tags are never moved or deleted.
Registry opt-in preserves no-release handling: only a main promotion that increases SemVer builds/publishes a stable image and requires registry verification.

</details>

<details>
<summary><b>Code style</b></summary>

Opening braces go on their own line, and every block has braces, wherever the language and its formatter allow:

```text
if (isReady)
{
    start();
}
else
{
    stop();
}
```

4-space indents, lines up to 120 characters, doc comments on every public function, comments that explain *why*.
Formatter and linter configs in each project enforce it.

</details>

<details>
<summary><b>How agents behave</b></summary>

- Only work on approved sprint or delivery items; new ideas go to `IDEAS.md` in Markdown mode or Proposed Jira issues.
- Ask about scope, security, data and the spec. Decide small things and record the decision.
- Never fake completion, never claim a check passed without running it, never commit secrets.
- Never commit to `main`, never force-push, never merge the PR.
- Leave a handoff at the end of every session so any tool can carry on.

</details>

## Languages

| Language | Formatter and linter | Braces on their own line |
| --- | --- | --- |
| [C and C++](languages/c-cpp.md) | clang-format | Yes |
| [C#](languages/csharp.md) | dotnet format | Yes |
| [Go](languages/go.md) | gofmt, go vet, staticcheck | No: Go won't compile with them |
| [JavaScript and TypeScript](languages/javascript-typescript.md) | ESLint with @stylistic | Yes |
| [PHP](languages/php.md) | PHP-CS-Fixer, PHPStan | Yes |
| [Python](languages/python.md) | Ruff | No braces in Python |
| [Rust](languages/rust.md) | rustfmt, Clippy | No: stable rustfmt can't do it |
| [Anything else](languages/generic.md) | the language's usual tools | Where its formatter allows |

## Works with

| Tool | Notes |
| --- | --- |
| **Codex** | Reads `AGENTS.md` on its own. |
| **Claude Code** | Uses the project's `AGENTS.md` when supported by its version and settings. Setup can add an `@AGENTS.md` import to `CLAUDE.md` where needed. |
| **Local models** | Depends on the app running them. If it doesn't read `AGENTS.md` by itself, start each session with `Read AGENTS.md and follow it.` |

> [!NOTE]
> The commit hook rejects co-author trailers and "Generated with" lines. Turn off any setting in your tools that adds them.

## What's in this repo

| Path | What it is |
| --- | --- |
| [`INSTALL.md`](INSTALL.md) | Prompt routing, shared install inventory, client command and hook configuration |
| [`setup.cjs`](setup.cjs) | Optional Node helper for read-only routing and rendering a staging bundle |
| [`BOOTSTRAP.md`](BOOTSTRAP.md) | Setting up a brand-new project |
| [`MIGRATE.md`](MIGRATE.md) | Converting an existing project, including the version and tag audit and old planning files |
| [`UPGRADE.md`](UPGRADE.md) | Moving a project to a newer version of these standards |
| [`AGENTS.template.md`](AGENTS.template.md) | The template every project's `AGENTS.md` is built from |
| [`rules/`](rules) | Task-scoped rule modules |
| [`commands/`](commands) | Reusable Markdown command bodies |
| [`handoff/`](handoff) | Handoff skill and the local lifecycle hook adapter |
| [`scrum/`](scrum) | Markdown templates for ideas, the backlog, the Kanban board and sprint files |
| [`jira/`](jira) | Jira workflow, setup mappings, issue/evidence templates and verified cutover instructions |
| [`github/`](github) | Safe merged-branch cleanup and CI efficiency policy, generic validation starter and docs classifier |
| [`docker/`](docker) | Optional container publishing workflow, registry config, CI starter and deterministic tag helper |
| [`templates/`](templates) | Project docs, README, CHANGELOG, PR template, editor settings and the commit hook |
| [`languages/`](languages) | Style rules and formatter configs for each language |
| [`tests/check-standards.sh`](tests/check-standards.sh) | Commit hook smoke tests (run with `sh tests/check-standards.sh`) |
| [`tests/check-ci-classifier.py`](tests/check-ci-classifier.py) | Docs classifier regression tests (run with `python3 -B tests/check-ci-classifier.py`) |
| [`tests/check-branch-cleanup.py`](tests/check-branch-cleanup.py) | Cleanup workflow guard and Git lease tests (run with `python3 -B tests/check-branch-cleanup.py`) |
| [`tests/check-docker-tags.py`](tests/check-docker-tags.py) | Container version/tag helper tests (run with `python3 -B tests/check-docker-tags.py`) |
| [`tests/check-modular-standards.cjs`](tests/check-modular-standards.cjs) | Routing, command layout, and handoff lifecycle tests (run with `node --test tests/check-modular-standards.cjs`) |
| [`VERSION`](VERSION) · [`CHANGELOG.md`](CHANGELOG.md) | The current version of these standards, and what changed in each |

## Defaults worth checking

These were picked for the first version. Change them here before setting up projects if they're not how you write code:

- 4-space indents and 120-character lines (`templates/editorconfig` and the language configs)
- Double quotes and semicolons in JavaScript and TypeScript
- A one-line comment at the top of every source file
- Google-style docstrings in Python

## Changing the standards

1. Edit the files here, using the same commit format as any project.
2. Bump [`VERSION`](VERSION) with semver: a rule that changes how projects must work is MAJOR, a new rule or file is MINOR, a wording fix is PATCH.
3. Add an entry to [`CHANGELOG.md`](CHANGELOG.md) that lists every file that changed, so `UPGRADE.md` knows what to update.
4. Tag the commit `vX.Y.Z` and push the tag. The version badge at the top updates on its own.
5. In each project, paste the setup prompt again. The agent picks `UPGRADE.md`.
