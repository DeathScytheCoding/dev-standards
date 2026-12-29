# Generic rules (for languages without their own file)

Use this file for any language not listed in `languages/`, such as shell scripts, Lua, AGS Script, GDScript or Kotlin.
Listed languages: C and C++, C#, Go, JavaScript and TypeScript, PHP, Python, Rust.

## Steps for an unlisted language

1. Find the language's standard or most widely used formatter and linter. Prefer one that is maintained and can be run from the command line.
2. Check whether the formatter can put opening braces on their own line and `else`/`catch` on a new line.
   - If it can, configure it that way.
   - If the language has no braces (for example Python, Lua, Ruby), the brace rules do not apply.
   - If the formatter or the language cannot do it, follow the formatter and list the exception, as `go.md` and `rust.md` do.
   - If there is no formatter at all, apply the rules in "Code style" by hand and check them during the sprint review.
3. Use the language's usual naming conventions and doc comment format.
4. Decide where the version lives: the language's usual manifest file, or a `VERSION` file in the project root.
5. Pick the usual test framework and dependency audit tool, if the language has them.
6. Write a `### <Language>` section for the project's `docs/dev-standards/rules/language.md` in the same shape as the other language files:
   brace rule or exception, naming, doc comments, safety rules specific to the language, version location, tests.
7. At hand-off, tell the user that this language has no file in dev-standards, and suggest adding the section you wrote
   to dev-standards as `languages/<language>.md`.

## Notes for languages likely to come up

- **Shell (bash/sh):** format with `shfmt -i 4 -ci`, lint with `shellcheck`. Shell has no braces after `if`, and
  `shfmt` always keeps a function's `{` on the same line as its name, so the brace rules do not apply; list this as an exception.
  Quote every variable (`"$var"`), start bash scripts with `set -euo pipefail`.
- **Lua:** no braces in blocks. Format with StyLua (`indent_type = "Spaces"`, `indent_width = 4`, `column_width = 120`), lint with luacheck.
- **AGS Script:** C-like syntax with no formatter. Apply the brace rules by hand: braces on their own line, always used.
  Doc comments use `///` before functions and are shown in the AGS editor's autocomplete.
