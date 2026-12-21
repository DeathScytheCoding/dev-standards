# UPGRADE — move a project to a newer version of these standards

Use this when the project's `AGENTS.md` was made from dev-standards and its version marker
(`<!-- dev-standards: vX.Y.Z -->`) is older than `<standards>/VERSION`.

In these steps, `<standards>` means the temporary folder you cloned dev-standards into.

## 1. Work out what changed

1. Read the project's version marker and `<standards>/VERSION`.
2. Read every entry in `<standards>/CHANGELOG.md` between those two versions. Each entry lists the files that changed.
3. If a MAJOR version changed, read the whole new `AGENTS.template.md`, not just the changed sections.

## 2. Plan it

If a sprint is in progress (status `In progress` or `In review`), finish it first, or ask the user whether to add the
upgrade as an item to that sprint.

Otherwise, run the upgrade as its own sprint `sprint/NN-standards-v<new version>` (dots become hyphens: `sprint/09-standards-v1-3-0`) with one item,
`Dev standards v<new version>` (type `chore`), plus a `style` item if formatting rules changed.
Follow "Scrum process → 2. Sprint planning" in the project's `AGENTS.md`, and wait for approval.
In the plan, list every change the project will see.

## 3. Apply it

1. In `AGENTS.md`, replace each `FIXED` section with the one from the new template, exactly.
2. Keep every `FILL` section. If the new template adds a `FILL` section, fill it for this project.
   If it renames or removes one, move its content to the right place and tell the user.
3. Update the version marker.
4. Update the project's copies of changed files listed in the changelog (`SPRINT_TEMPLATE.md`, the PR template,
   the commit hook, `.editorconfig`, language configs and so on). If the project's copy was changed on purpose,
   show the user both versions and ask which to keep.
5. If language rules changed, update the `language-style` section and the matching configs, and reformat the code in a separate `style` item.

Then review, retro and hand off as usual. Upgrades normally make no release.
