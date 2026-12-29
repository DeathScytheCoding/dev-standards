# JavaScript and TypeScript

## Rules for agents

Copy the rules below into the project's `docs/dev-standards/rules/language.md` under a `### JavaScript and TypeScript` heading.

- Opening braces go on their own line for functions, classes, methods, control statements, `try`/`catch` and arrow function bodies.
  Object literals, arrays and imports are not blocks: their `{` stays on the same line.
- Never put the value of a `return` on the next line. `return` followed by a new line returns `undefined`.
  Write `return {` on one line for object literals.
- Prettier is not used, because it cannot place braces this way. ESLint formats the code with `--fix`.
- Double quotes, semicolons always, trailing commas in multi-line lists.
- `const` by default, `let` only when the value is reassigned, never `var`. Always `===` and `!==`.
- Variables and functions: `camelCase`. Classes, types, interfaces and components: `PascalCase`. Constants: `UPPER_SNAKE_CASE`.
  File names: `kebab-case.ts`, except files that export a UI component, which use the component's `PascalCase` name.
- TypeScript runs with `"strict": true`. Do not use `any`; use `unknown` and narrow it. If `any` is truly needed, add a comment saying why.
- Every exported function, class and type gets a `/** ... */` doc comment with a one-line summary, `@param` for each parameter,
  `@returns`, and `@throws` where it applies. In TypeScript, do not repeat types in the doc comment; in JavaScript, include them (`@param {string} name`).
- Never insert untrusted text with `innerHTML`, `eval`, `new Function` or `document.write`.
- The version lives in `package.json` (`"version": "X.Y.Z"`). Use `npm version <x.y.z> --no-git-tag-version` to change it.
- Tests use Vitest unless the framework ships its own runner, and live next to the code as `<name>.test.ts` or in `tests/`.
- Commit the lock file of the package manager the project uses, and use only that package manager.

## Setup

Install as development dependencies (use the same config for plain JavaScript projects; `typescript-eslint` parses `.js` files too):

```
npm install --save-dev eslint @eslint/js @stylistic/eslint-plugin typescript-eslint typescript vitest
```

`eslint.config.mjs`:

```js
// Linter settings: braces on their own line, 4-space indents, double quotes, semicolons.
import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
    {
        ignores: ["dist/", "build/", "coverage/", "node_modules/"],
    },
    js.configs.recommended,
    tseslint.configs.recommended,
    {
        plugins: {
            "@stylistic": stylistic,
        },
        rules: {
            "@stylistic/brace-style": ["error", "allman", { allowSingleLine: false }],
            "@stylistic/indent": ["error", 4],
            "@stylistic/quotes": ["error", "double", { avoidEscape: true }],
            "@stylistic/semi": ["error", "always"],
            "@stylistic/comma-dangle": ["error", "always-multiline"],
            "@stylistic/max-len": ["error", { code: 120, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true }],
            "@stylistic/eol-last": ["error", "always"],
            "@stylistic/no-trailing-spaces": "error",
            "@stylistic/no-multiple-empty-lines": ["error", { max: 1 }],
            "curly": ["error", "all"],
            "eqeqeq": ["error", "always"],
            "no-var": "error",
            "prefer-const": "error",
            "no-eval": "error",
            "no-implied-eval": "error",
            "no-console": "warn",
        },
    },
);
```

Add browser or Node globals if the linter reports them as undefined (see the `globals` package).
If the project used Prettier, remove it, its config and any `eslint-config-prettier` during migration.

Scripts in `package.json`:

```json
"scripts": {
    "test": "vitest run",
    "format": "eslint . --fix",
    "lint": "eslint . && tsc --noEmit"
}
```

Leave out `&& tsc --noEmit` in plain JavaScript projects.

Commands for the `AGENTS.md` table:

| Task | Command |
| --- | --- |
| Install | `npm install` |
| Tests | `npm test` |
| Format | `npm run format` |
| Lint | `npm run lint` |
| Security audit | `npm audit --audit-level=moderate` |
