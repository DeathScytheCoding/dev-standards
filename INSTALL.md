# INSTALL — route setup and install the shared standards files

The README prompt is the entry point. Use the same upstream checkout for this file, `VERSION`, the chosen procedure, and all templates. `<project>` is the target Git root. `<standards>` is the upstream checkout, outside the project.

## Route the request before writing

When Node.js 18.3+ is available, run `node <standards>/setup.cjs route <project>` for a read-only routing check.
Read the result and verify it against the table below. The steps in this file also work without Node.

Inspect the project's root `AGENTS.md` **before** assessing whether it has source code. Inspect `docs/dev-standards/install.json` if it exists. The expected marker is exactly one `<!-- dev-standards: vX.Y.Z -->`. Compare the three numeric components with the upstream `VERSION`.

| Observed state | Action |
| --- | --- |
| Valid managed marker, older than upstream | Follow `UPGRADE.md`, even for a README-only project. |
| Same version | Report current. Check that any recorded inventory resolves. A requested layout change can use the scoped reconfiguration below. |
| Installed version is ahead | Report both versions and leave the installation in place. |
| Duplicate, malformed or conflicting marker; managed inventory with no marker; missing inventory for an install at v1.5.0 or later | Report the identity needs repair. Inspect Git and existing files before proposing repair. Preserve the prior version and files until reconciled. |
| No managed identity, only a README, license, empty directories or basic Git files and metadata | Follow `BOOTSTRAP.md`. |
| No managed identity, but an existing project, instructions or planning records | Follow `MIGRATE.md` and preserve useful rules and data. |
| Upstream checkout or its version is unavailable | Report the current check as unknown. Ask for an upstream checkout or the missing files when needed. Keep the installed rules usable. |

The project version file is separate from the standards marker. Start work only after the applicable procedure's approval. An explicit check-only request stops after reporting the result. Ordinary project sessions use the local rules.

## Select command layouts

Ask which to install: **Claude Code**, **Codex**, **Other**, or any combination. For Other, ask for a repository-relative folder, such as `.zoo/commands/`. Keep previously selected layouts on upgrades unless the user requests a change. If this is the first command-enabled upgrade, include the choice in the approval plan. Always install the portable Markdown bodies.

For custom paths, verify the resolved directory is inside the target worktree. Exclude absolute paths, traversal outside the project, Git metadata, and directories reached through symlinks or junctions. Inspect existing command names and contents first. Preserve user-owned commands and report conflicts before replacing anything.

## Install inventory

With Node available, generate the fixed files and hook fragments into a fresh **staging** folder outside the target repo:

```text
node <standards>/setup.cjs bundle <fresh-staging-folder> markdown --claude --codex --other .zoo/commands --hooks
```

Use `markdown` or `jira` as appropriate, and include only the selected layout flags. Use `--hooks` only
if supported by the installed clients and runtime. Review `files/` against the target project and prior
inventory before applying it, then merge the relevant entries from `hook-fragments/` into existing settings.
Use `install.preview.json` as the basis for the inventory after validating the approved result. Update it
for any conflicts resolved by keeping local content or events that were skipped. The helper writes to staging only.

Copy the fixed files below without rewriting their instructions. Generate only the project-specific files and client entry points. Create backend files through BOOTSTRAP, MIGRATE or UPGRADE and their existing cutover rules.

| Standards source | Project destination | When |
| --- | --- | --- |
| `rules/session.md`, `engineering.md`, `delivery-review.md`, `git.md`, `pull-requests.md`, `releases.md`, `maintenance.md` | Same filenames under `docs/dev-standards/rules/` | Every install |
| `rules/scrum.md` | `docs/dev-standards/rules/scrum.md` | Markdown backend, including an approved temporary migration workflow |
| Selected language notes in `languages/` | `docs/dev-standards/rules/language.md` | Every install. Extract the rule sections for the actual stack, under one heading per language. Merge any existing project-specific language rules. |
| Each `commands/*.md` | Same filename under `docs/dev-standards/commands/` | Every install |
| `handoff/SKILL.md` | `docs/dev-standards/handoff/SKILL.md` | Every install |
| `handoff/hook.cjs` | `docs/dev-standards/handoff/hook.cjs` | Claude Code or local Codex selected and Node.js 18+ is available |
| `AGENTS.template.md` | `AGENTS.md` | Every install. Keep the FILL sections in BOOTSTRAP or UPGRADE. |
| Generated inventory | `docs/dev-standards/install.json` | Every install, after verifying the files |

The rule table in AGENTS.md is shared by both backends. An inactive profile's paths are conditional. Verify the **active** routing paths. Use a short link in the AGENTS.md language FILL section, and move long project notes into a project-specific document linked from the notes section when needed.

### Command entry points

For each command basename (for example `commit`):

- **Claude Code:** create `.claude/commands/commit.md` with YAML frontmatter containing a short `description` and `disable-model-invocation: true`. Its body says to read and follow `docs/dev-standards/commands/commit.md` from the repository root, passing the user's `$ARGUMENTS` as command arguments. The source file defines every step and guard.
- **Codex:** create `.agents/skills/commit/SKILL.md` with YAML frontmatter containing `name: commit` and a short `description`. Its body directs Codex to read and follow the same portable Markdown file and use the user's arguments. Set `policy.allow_implicit_invocation: false` in `.agents/skills/commit/agents/openai.yaml` for these explicit commands. Invoke as `$commit`.
- **Other:** copy the portable Markdown bodies into the chosen path. Document that the user can invoke a command by pointing the agent to that file. Use a native syntax only if the chosen client supports it.

For the separate automatically available `project-handoff` skill, create an entry point in `.claude/skills/project-handoff/SKILL.md` and/or `.agents/skills/project-handoff/SKILL.md` when that client is selected. Copy the `name` and `description` from the canonical skill's frontmatter, and direct the client to read and follow `docs/dev-standards/handoff/SKILL.md`. Leave implicit invocation available for this skill. For other clients the root instructions point directly to it.

If Claude Code needs a `CLAUDE.md` entry point, use a one-line `@AGENTS.md` import. With an existing `CLAUDE.md`, preserve its content and include any required import in the approved changes. First check the project's existing instruction discovery settings. Avoid loading the root file twice.
If a client uses `AGENTS.override.md` or another project instruction entry point, preserve its rules and
verify that it directs the agent to the new root instructions. Include any reconciliation in the approved plan.

### Lifecycle hooks

Only enable the following hooks for requested clients that support them, with Git and Node.js 18+ available. One local helper serves both. It stores provisional checkpoints in the worktree's Git metadata and uses the host's compaction summary only where provided. It reads no raw transcript. The portable skill handles startup and work completion when lifecycle hooks are unavailable.

- **Claude Code:** merge entries into the `hooks` object of `.claude/settings.json`. Use `claude` as the final argument to the helper.
- **Local Codex:** merge into the `hooks` object of `.codex/hooks.json`. Use `codex` as the final argument. The installation can prepare the project config. If the client requests hook trust, report the exact entries the user should review. Respect existing trust and policy settings.

The following is one entry, in the format shared by both clients. Duplicate it for `PreCompact`, `PostCompact` and `Stop`, changing the event name and omitting the SessionStart matcher. Do not add a second copy if this exact handler is already configured. If a supported client lacks a particular event, install only its supported events. Use a fresh session after configuring hooks.

```json
{
    "hooks": {
        "SessionStart": [
            {
                "matcher": "^(startup|resume|compact|clear|fork)$",
                "hooks": [
                    {
                        "type": "command",
                        "command": "node \"$(git rev-parse --show-toplevel)/docs/dev-standards/handoff/hook.cjs\" claude"
                    }
                ]
            }
        ]
    }
}
```

Verify the launcher resolves `node` and the project root from the actual client shell, including from a subdirectory. Adapt the quoting for the host if required. Preserve other settings and hook entries. Test startup, compaction and a final work checkpoint with the installed client where available. Report unavailable events or runtime requirements as limits.

### Inventory and repeat runs

Write `docs/dev-standards/install.json` with these fields:

- `schema`: `1`.
- `standards_version`: the installed standards version without the leading `v`, matching the marker once the install is complete.
- `command_layouts`: an object with Boolean `claude` and `codex` fields and an `other` field containing the custom project-relative folder or `null`.
- `managed_files`: an object mapping project-relative paths we installed byte-for-byte or generated in full to SHA-256 fingerprints after normalizing CRLF to LF. Include the rules, portable commands, generated entry points and any helper. Exclude AGENTS.md, project-owned language notes, existing user settings files, project configs and this inventory.
- `hook_entries`: the exact event and command added to each client config, or an empty list. This lets future updates replace a managed handler without replacing the settings file.

Review added, changed, removed and unchanged files against existing Git state and the prior inventory before writing them. An existing managed path that differs from its fingerprint, a pre-existing unowned file, or an altered hook entry needs reconciliation with the user. An exact copy of the intended content is safe to reuse. Keep old paths that contain user changes, and remove obsolete managed files only when clearly verified and approved. Update the inventory and finalize the AGENTS.md version marker after checking the active files and approval gates. A rerun of the same approved plan should converge on the same files and hook entries.

A same-version command layout change is a scoped configuration change. Confirm the new layout and any removals, follow the project's existing approval and branch rules, then apply just the affected command/skill entry points and hook entries. Keep the installed standards marker and product version unchanged.
