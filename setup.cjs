"use strict";

// Inspect the route or render fixed files into a fresh staging directory.
// Project approvals, conflict resolution, and project-specific files stay with the setup procedure.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { parseArgs } = require("node:util");

const numericVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const inventoryPath = "docs/dev-standards/install.json";
const commandsDirectory = "docs/dev-standards/commands";
const handoffDirectory = "docs/dev-standards/handoff";

function exists(file)
{
    return fs.existsSync(file);
}

function read(file)
{
    return fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
}

function compare(left, right)
{
    const rightParts = right.split(".");
    for (const [index, part] of left.split(".").entries())
    {
        const difference = BigInt(part) - BigInt(rightParts[index]);
        if (difference !== 0n) return difference < 0n ? -1 : 1;
    }
    return 0;
}

function isBareDirectory(directory, atRoot = true)
{
    return fs.readdirSync(directory, { withFileTypes: true }).every((entry) =>
    {
        if (atRoot && entry.name === ".git") return true;
        if (entry.isDirectory()) return isBareDirectory(path.join(directory, entry.name), false);
        return entry.isFile() && /^(?:readme(?:\.[a-z0-9]+)?|licen[cs]e(?:\.[a-z0-9]+)?|\.gitkeep|\.gitignore|\.gitattributes)$/i.test(entry.name);
    });
}

function inspect(project, available)
{
    if (typeof available !== "string" || !numericVersion.test(available)) return { route: "unknown" };
    const rootInstructions = path.join(project, "AGENTS.md");
    const inventoryFile = path.join(project, inventoryPath);
    const text = exists(rootInstructions) ? read(rootInstructions) : "";
    const mentions = text.match(/<!--\s*dev-standards\s*:/gi) ?? [];
    const marker = text.match(/^<!-- dev-standards: v([^\s<>]+) -->$/m);
    if (mentions.length === 0 && !exists(inventoryFile))
    {
        return { route: isBareDirectory(project) ? "bootstrap" : "migrate", available };
    }
    const installed = marker?.[1];
    if (mentions.length !== 1 || !installed || !numericVersion.test(installed))
    {
        return { route: "repair", available };
    }
    if (compare(installed, available) > 0) return { route: "ahead", installed, available };
    if (exists(inventoryFile))
    {
        let inventory;
        try
        {
            inventory = JSON.parse(read(inventoryFile));
        }
        catch
        {
            return { route: "repair", installed, available };
        }
        if (inventory?.schema !== 1 || inventory.standards_version !== installed)
        {
            return { route: "repair", installed, available };
        }
    }
    else if (compare(installed, "1.5.0") >= 0)
    {
        return { route: "repair", installed, available };
    }
    return { route: installed === available ? "current" : "upgrade", installed, available };
}

function validateCustomPath(value)
{
    if (value === undefined) return null;
    const normalized = value.replaceAll("\\", "/").replace(/\/$/, "");
    if (normalized.split("/").some((part) =>
        !part || part === "." || part === ".." || part.toLowerCase() === ".git" ||
        /[<>:"|?*\x00-\x1f]|[. ]$/.test(part) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)))
    {
        throw new Error("The Other layout requires a safe, project-relative directory.");
    }
    return normalized;
}

function hookFragment(client)
{
    const command = `node "$(git rev-parse --show-toplevel)/${handoffDirectory}/hook.cjs" ${client}`;
    const events = ["SessionStart", "PreCompact", "PostCompact", "Stop"];
    return {
        hooks: Object.fromEntries(events.map((event) =>
        {
            const group = { hooks: [{ type: "command", command }] };
            if (event === "SessionStart") group.matcher = "^(startup|resume|compact|clear|fork)$";
            return [event, [group]];
        }))
    };
}

function render(backend, layouts, includeHooks)
{
    if (!["markdown", "jira"].includes(backend)) throw new Error("Select markdown or jira.");
    const fixed = new Map();
    const destinations = new Set();
    function add(destination, content)
    {
        const folded = destination.toLowerCase();
        if (destinations.has(folded)) throw new Error(`Overlapping layout at ${destination}.`);
        destinations.add(folded);
        fixed.set(destination, content);
    }
    for (const file of fs.readdirSync(path.join(__dirname, "rules")).sort())
    {
        if (!file.endsWith(".md") || (file === "scrum.md" && backend === "jira")) continue;
        add(`docs/dev-standards/rules/${file}`, read(path.join(__dirname, "rules", file)));
    }
    for (const file of fs.readdirSync(path.join(__dirname, "commands")).sort())
    {
        if (!file.endsWith(".md")) continue;
        const name = path.basename(file, ".md");
        const instructions = read(path.join(__dirname, "commands", file));
        const title = instructions.split("\n")[0].replace(/^# /, "");
        const portable = `${commandsDirectory}/${file}`;
        const reference = `Read and follow \`${portable}\` from the project root.\n`;
        add(portable, instructions);
        if (layouts.claude)
        {
            add(`.claude/commands/${file}`, `---\ndescription: ${JSON.stringify(title)}\ndisable-model-invocation: true\n---\n\n${reference}\nArguments: $ARGUMENTS\n`);
        }
        if (layouts.codex)
        {
            const folder = `.agents/skills/${name}`;
            add(`${folder}/SKILL.md`, `---\nname: ${name}\ndescription: ${JSON.stringify(title)}\n---\n\n${reference}\nUse the arguments the user supplied.\n`);
            add(`${folder}/agents/openai.yaml`, "policy:\n    allow_implicit_invocation: false\n");
        }
        if (layouts.other) add(`${layouts.other}/${file}`, instructions);
    }
    const handoff = read(path.join(__dirname, "handoff", "SKILL.md"));
    add(`${handoffDirectory}/SKILL.md`, handoff);
    const frontmatter = handoff.split("---\n", 3).slice(0, 2).join("---\n") + "---\n";
    const adapter = `${frontmatter}\nRead and follow \`${handoffDirectory}/SKILL.md\` from the project root.\n`;
    if (layouts.claude) add(".claude/skills/project-handoff/SKILL.md", adapter);
    if (layouts.codex) add(".agents/skills/project-handoff/SKILL.md", adapter);

    const fragments = {};
    if (includeHooks && (layouts.claude || layouts.codex))
    {
        add(`${handoffDirectory}/hook.cjs`, read(path.join(__dirname, "handoff", "hook.cjs")));
        for (const client of ["claude", "codex"])
        {
            if (layouts[client]) fragments[client] = hookFragment(client);
        }
    }
    return { fixed, fragments };
}

function writeStagingBundle(destination, backend, layouts, hooks)
{
    const { fixed, fragments } = render(backend, layouts, hooks);
    fs.mkdirSync(destination);
    function write(file, contents)
    {
        const target = path.join(destination, file);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, contents, { flag: "wx" });
    }
    for (const [file, content] of fixed) write(`files/${file}`, content);
    for (const [client, config] of Object.entries(fragments))
    {
        write(`hook-fragments/${client}.json`, JSON.stringify(config, null, 4) + "\n");
    }
    const inventory = {
        schema: 1,
        standards_version: read(path.join(__dirname, "VERSION")).trim(),
        command_layouts: layouts,
        managed_files: Object.fromEntries(Array.from(fixed, ([file, content]) => [
            file, createHash("sha256").update(content).digest("hex")
        ])),
        hook_entries: Object.entries(fragments).flatMap(([client, config]) =>
            Object.entries(config.hooks).map(([event, entry]) => ({ client, event, entry: entry[0] })))
    };
    write("install.preview.json", JSON.stringify(inventory, null, 4) + "\n");
}

function main([action, folder, backend, ...flags])
{
    if (!folder) throw new Error("Specify a project folder for route or a fresh staging folder for bundle.");
    const sourceVersion = read(path.join(__dirname, "VERSION")).trim();
    if (action === "route")
    {
        process.stdout.write(JSON.stringify(inspect(path.resolve(folder), sourceVersion), null, 4) + "\n");
        return;
    }
    if (action !== "bundle") throw new Error("Use route or bundle.");
    const { values } = parseArgs({
        args: flags,
        options: { claude: { type: "boolean" }, codex: { type: "boolean" }, other: { type: "string" }, hooks: { type: "boolean" } }
    });
    const layouts = { claude: Boolean(values.claude), codex: Boolean(values.codex), other: validateCustomPath(values.other) };
    writeStagingBundle(path.resolve(folder), backend, layouts, values.hooks);
}

if (require.main === module)
{
    try
    {
        main(process.argv.slice(2));
    }
    catch (error)
    {
        process.stderr.write(`${error.message}\n`);
        process.exitCode = 1;
    }
}

module.exports = { inspect };
