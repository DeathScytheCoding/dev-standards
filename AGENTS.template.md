# AGENTS.md — {{PROJECT_NAME}}

<!-- dev-standards: v{{STANDARDS_VERSION}} -->
<!-- FIXED sections belong to dev-standards. Keep the markers. Edit FILL sections for this project. -->

Read this file first. Before taking an action listed below, read the matching local rule files and follow their gates. Apply project notes and the selected profiles.

<!-- BEGIN FILL: project -->
## Project

- **Name:** {{PROJECT_NAME}}
- **Description:** {{ONE_LINE_DESCRIPTION}}
- **Languages and stack:** {{LANGUAGES_AND_FRAMEWORKS}}
- **Version is stored in:** {{VERSION_LOCATION}}
- **Repository:** {{REPO_URL}}
- **Planning backend:** {{PLANNING_BACKEND}}
- **Planning methodology:** {{PLANNING_METHOD}}
- **Container publishing:** {{CONTAINER_PUBLISHING}}

## Commands

| Task | Command |
| --- | --- |
| Install dependencies | `{{INSTALL_COMMAND}}` |
| Run the project | `{{RUN_COMMAND}}` |
| Run tests | `{{TEST_COMMAND}}` |
| Format | `{{FORMAT_COMMAND}}` |
| Lint | `{{LINT_COMMAND}}` |
| Security audit | `{{AUDIT_COMMAND}}` |

## Layout

{{SHORT_DESCRIPTION_OF_TOP_LEVEL_FOLDERS}}
<!-- END FILL: project -->

<!-- BEGIN FIXED: routing -->
## Read before acting

| When | Read and apply |
| --- | --- |
| Start or finish project work, or resume after context loss | [Session rules](docs/dev-standards/rules/session.md) and [project handoff skill](docs/dev-standards/handoff/SKILL.md) |
| Capture, triage, plan or execute delivery work | For Markdown, [Scrum rules](docs/dev-standards/rules/scrum.md). For Jira, `docs/jira/WORKFLOW.md` and `docs/jira/CONFIG.yml`. Use only the configured planning backend. |
| Change code or documentation | [Engineering rules](docs/dev-standards/rules/engineering.md) and [this project's language rules](docs/dev-standards/rules/language.md) |
| Verify acceptance or review delivery work | [Shared Definition of Done](docs/dev-standards/rules/delivery-review.md), engineering rules and the review procedure for the configured backend |
| Create or clean up a branch, commit, squash merge or push | [Git rules](docs/dev-standards/rules/git.md) |
| Prepare or open a pull request | [Pull request rules](docs/dev-standards/rules/pull-requests.md) and Git rules |
| Decide a version bump, tag or finalize a release | [Release rules](docs/dev-standards/rules/releases.md) |
| Run a named command | [Project command files](docs/dev-standards/commands/) and the rules that command names |
| Check or update these standards on request | [Standards maintenance](docs/dev-standards/rules/maintenance.md) |

When container publishing is `registry`, read `docs/docker/WORKFLOW.md` and `docs/docker/CONFIG.yml` first for session start, delivery, branching, PRs, merge acceptance and releases. Their branch, completion and release rules take precedence. Use the active planning backend for its approvals and records. A missing Jira connection blocks Jira work. Keep Jira as the source of truth.
<!-- END FIXED: routing -->

<!-- BEGIN FIXED: agent-rules -->
## Always follow these rules

- Work within approved sprint or delivery scope or the user's direct request. Capture new ideas, bugs and improvements in the configured intake for later approval.
- Ask before unplanned dependencies, deleting files you did not create in this sprint, public interface or CI changes, Jira administration, material changes to scope, security, stored data or the spec, and irreversible actions. Make small decisions within scope and record them with Author `Agent`.
- Treat `docs/SPEC.md` as authoritative. Record a decision and update the spec in the same change when approved scope changes. Preserve decisions and evidence as history.
- Never fake completion, stub functionality to make it look done, or claim a check passed without running it. Run tests, formatter and linter before squash merges. Report unverified work in the summary and environment limits in `docs/KNOWN_ISSUES.md`. Record Jira product bugs in Jira.
- Keep credentials out of commits and handoffs. Never add AI attribution to commits, PRs or files.
- Never commit directly to `main` or registry `development`, force-push those branches or any sprint or delivery branch, rewrite pushed history, delete, move or rename a tag, or merge the integration or promotion PR. Bootstrap's approved first commit is the only main exception.
- Read `docs/LESSONS.md` before planning or starting a sprint or delivery. Tell the user immediately if a rule was broken.
- Read `docs/HANDOFF.md` through the handoff skill when current work state is missing. Update it before finishing a work session. Apply the configured checkpoint workflow for commits, pushes and planning records.
<!-- END FIXED: agent-rules -->

<!-- BEGIN FILL: language-style -->
## Language rules

Read [the project language rules](docs/dev-standards/rules/language.md) for the applicable stack.
<!-- END FILL: language-style -->

<!-- BEGIN FILL: notes -->
## Project notes

{{PROJECT_SPECIFIC_NOTES}}
<!-- END FILL: notes -->
