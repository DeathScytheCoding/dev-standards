"use strict";

const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { inspect } = require("../setup.cjs");

const upstream = path.resolve(__dirname, "..");
const version = fs.readFileSync(path.join(upstream, "VERSION"), "utf8").trim();
const setup = path.join(upstream, "setup.cjs");

function fixture(t, name)
{
    const parent = fs.realpathSync(os.tmpdir());
    const directory = fs.mkdtempSync(path.join(parent, `dev-standards ${name} `));
    t.after(() =>
    {
        const resolved = fs.realpathSync(directory);
        assert.equal(path.dirname(resolved), parent);
        assert.ok(path.basename(resolved).startsWith("dev-standards "));
        fs.rmSync(resolved, { force: true, recursive: true });
    });
    return directory;
}

function write(root, relativeFile, text)
{
    const file = path.join(root, relativeFile);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
}

function read(root, relativeFile)
{
    return fs.readFileSync(path.join(root, relativeFile), "utf8");
}

function git(root, ...args)
{
    return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function bundle(root, backend, ...args)
{
    execFileSync(process.execPath, [setup, "bundle", root, backend, ...args]);
}

test("read-only setup routes legacy identity before checking the project contents", (t) =>
{
    const root = fixture(t, "routing");
    write(root, "README.md", "New monorepo\n");
    assert.equal(inspect(root, version).route, "bootstrap");
    write(root, ".tree/notes.md", "Existing planning records\n");
    assert.equal(inspect(root, version).route, "migrate");
    write(root, "AGENTS.md", "# Legacy\r\n<!-- dev-standards: v1.4.1 -->\r\n");
    assert.deepEqual(inspect(root, version), { route: "upgrade", installed: "1.4.1", available: version });
    assert.equal(inspect(root, "1.10.0").route, "upgrade");
    assert.equal(inspect(root, "1.3.9").route, "ahead");
    assert.equal(inspect(root, undefined).route, "unknown");

    write(root, "AGENTS.md", "<!-- dev-standards: v1.4.1 -->\n<!-- dev-standards: broken -->\n");
    assert.equal(inspect(root, version).route, "repair");
    write(root, "AGENTS.md", `<!-- dev-standards: v${version} -->\n`);
    assert.equal(inspect(root, version).route, "repair");
    write(root, "docs/dev-standards/install.json", JSON.stringify({ schema: 1, standards_version: "1.4.1" }));
    assert.equal(inspect(root, version).route, "repair");
    write(root, "docs/dev-standards/install.json", JSON.stringify({ schema: 1, standards_version: version }));
    assert.equal(inspect(root, version).route, "current");
});

test("bundles install provider entry points and only the selected backend's rules", (t) =>
{
    const root = fixture(t, "bundles");
    const first = path.join(root, "one");
    const second = path.join(root, "two");
    const jira = path.join(root, "jira");
    const flags = ["--claude", "--codex", "--other", ".zoo/commands", "--hooks"];
    bundle(first, "markdown", ...flags);
    bundle(second, "markdown", ...flags);
    bundle(jira, "jira", "--codex");

    assert.ok(Buffer.byteLength(read(upstream, "AGENTS.template.md")) < 6 * 1024);
    assert.equal(read(first, "install.preview.json"), read(second, "install.preview.json"));
    const inventory = JSON.parse(read(first, "install.preview.json"));
    assert.equal(inventory.standards_version, version);
    assert.equal(inventory.hook_entries.length, 8);
    for (const command of ["capture-ideas", "triage-backlog", "plan-next", "verify-work", "commit", "pr", "standards"])
    {
        const portable = `docs/dev-standards/commands/${command}.md`;
        assert.match(read(first, `files/.claude/commands/${command}.md`), /disable-model-invocation: true/);
        assert.ok(read(first, `files/.claude/commands/${command}.md`).includes(portable));
        assert.ok(read(first, `files/.agents/skills/${command}/SKILL.md`).includes(portable));
        assert.match(read(first, `files/.agents/skills/${command}/agents/openai.yaml`), /allow_implicit_invocation: false/);
        assert.equal(read(first, `files/.zoo/commands/${command}.md`), read(first, `files/${portable}`));
    }
    assert.match(read(first, "files/.claude/skills/project-handoff/SKILL.md"), /name: project-handoff/);
    assert.match(read(first, "files/.agents/skills/project-handoff/SKILL.md"), /name: project-handoff/);
    assert.ok(fs.existsSync(path.join(first, "files/docs/dev-standards/rules/scrum.md")));
    assert.ok(!fs.existsSync(path.join(jira, "files/docs/dev-standards/rules/scrum.md")));
    assert.ok(!fs.existsSync(path.join(jira, "hook-fragments")));
    for (const match of read(upstream, "AGENTS.template.md").matchAll(/\]\((docs\/dev-standards\/[^)]+)\)/g))
    {
        if (match[1].endsWith("/language.md")) continue; // Project-specific.
        assert.ok(fs.existsSync(path.join(first, "files", match[1])), match[1]);
    }
    const invalid = spawnSync(process.execPath, [setup, "bundle", path.join(root, "invalid"), "markdown", "--other", "../commands"]);
    assert.equal(invalid.status, 1);
    assert.ok(!fs.existsSync(path.join(root, "invalid")));
});

function installedHookFixture(t)
{
    const root = fixture(t, "handoff");
    const stage = path.join(root, "bundle");
    bundle(stage, "jira", "--claude", "--codex", "--hooks");
    const worktree = path.join(root, "project with spaces");
    fs.cpSync(path.join(stage, "files"), worktree, { recursive: true });
    git(worktree, "init", "-b", "main");
    git(worktree, "-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "--allow-empty", "-m", "fixture");
    write(worktree, "docs/HANDOFF.md", "Waiting for the approved Jira plan.\n");
    return { worktree, stage };
}

function runHook(worktree, client, input, session)
{
    const executable = path.join(worktree, "docs/dev-standards/handoff/hook.cjs");
    const args = [executable, client];
    if (session) args.push(session);
    return execFileSync(process.execPath, args, {
        cwd: path.join(worktree, "docs"),
        input: input === undefined ? "" : JSON.stringify(input),
        encoding: "utf8",
        stdio: ["pipe", "pipe", "pipe"]
    });
}

const state = {
    task: "CAT-42",
    state: "Updated the type check.",
    checks: "npm test passed.",
    pending: "Awaiting plan approval for follow-up.",
    next: "Review the new type check."
};

test("compaction preserves local work, rehydrates it, and ignores malformed summaries", (t) =>
{
    const { worktree, stage } = installedHookFixture(t);
    const lifecycle = { cwd: path.join(worktree, "docs"), session_id: "claude-session" };
    const start = { ...lifecycle, hook_event_name: "SessionStart", source: "startup" };
    assert.match(runHook(worktree, "claude", start), /read docs\/HANDOFF\.md/);
    assert.equal(runHook(worktree, "claude", start), "{}");
    assert.match(runHook(worktree, "claude", { ...lifecycle, hook_event_name: "PreCompact", trigger: "auto" }), /<dev-standards-checkpoint>/);
    const post = { ...lifecycle, hook_event_name: "PostCompact", trigger: "auto" };
    assert.equal(runHook(worktree, "claude", {
        ...post, compact_summary: `<dev-standards-checkpoint>${JSON.stringify(state)}</dev-standards-checkpoint>`
    }), "{}");
    assert.match(runHook(worktree, "claude", { ...start, source: "compact" }), /A local checkpoint is available/);
    assert.equal(JSON.parse(runHook(worktree, "restore")).task, state.task);
    assert.equal(read(worktree, "docs/HANDOFF.md"), "Waiting for the approved Jira plan.\n");
    runHook(worktree, "claude", { ...post, compact_summary: "<dev-standards-checkpoint>{invalid}</dev-standards-checkpoint>" });
    assert.equal(JSON.parse(runHook(worktree, "restore")).state, state.state);
    assert.equal(runHook(worktree, "codex", { ...lifecycle, hook_event_name: "PreCompact" }), "{}");
    assert.match(runHook(worktree, "codex", { ...start, source: "compact" }), /A local checkpoint is available/);
    const config = JSON.parse(read(stage, "hook-fragments/codex.json"));
    const launcher = config.hooks.SessionStart[0].hooks[0].command;
    const shell = process.platform === "win32" ? "powershell.exe" : "sh";
    const shellArgs = process.platform === "win32" ? ["-NoProfile", "-NonInteractive", "-Command", launcher] : ["-c", launcher];
    const launched = spawnSync(shell, shellArgs, {
        cwd: path.join(worktree, "docs"),
        input: JSON.stringify({ ...start, session_id: "shell-launch-session" }),
        encoding: "utf8"
    });
    assert.equal(launched.status, 0, launched.stderr);
    assert.match(launched.stdout, /A local checkpoint is available/);

    const brokenSession = "interrupted-session";
    const brokenKey = createHash("sha256").update(`main\n${brokenSession}`).digest("hex");
    write(worktree, `.git/dev-standards-handoff/checkpoint-${brokenKey}.json`, "{invalid");
    assert.equal(JSON.parse(runHook(worktree, "restore", undefined, brokenSession)).task, state.task);

    git(worktree, "switch", "-c", "unrelated");
    assert.equal(runHook(worktree, "restore"), "{}");
});

test("completion hook continues once for real work and leaves question-only turns alone", (t) =>
{
    const { worktree } = installedHookFixture(t);
    const stop = { cwd: worktree, session_id: "active-session", hook_event_name: "Stop" };
    assert.equal(runHook(worktree, "codex", stop), "{}");
    runHook(worktree, "checkpoint", state, stop.session_id);
    assert.equal(JSON.parse(runHook(worktree, "codex", stop)).decision, "block");
    assert.equal(runHook(worktree, "codex", { ...stop, stop_hook_active: true }), "{}");
    assert.equal(runHook(worktree, "codex", stop), "{}");

    runHook(worktree, "checkpoint", { ...state, state: "Prepared review evidence." }, stop.session_id);
    const completed = "# Handoff\n\nCAT-42 reviewed. Awaiting approval.\n";
    write(worktree, "docs/HANDOFF.md", completed);
    assert.equal(runHook(worktree, "claude", stop), "{}");
    assert.equal(read(worktree, "docs/HANDOFF.md"), completed);

    const secret = spawnSync(process.execPath, [path.join(worktree, "docs/dev-standards/handoff/hook.cjs"), "checkpoint"], {
        input: JSON.stringify({ ...state, state: "token=not-a-real-credential" })
    });
    assert.equal(secret.status, 1);
});
