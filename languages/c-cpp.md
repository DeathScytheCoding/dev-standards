# C and C++

## Rules for agents

Copy the rules below into the project's `docs/dev-standards/rules/language.md` under a `### C and C++` heading.

- clang-format formats the code with the `.clang-format` file in the repo root; its output is the final word.
- Opening braces go on their own line for functions, classes, structs, namespaces, control statements and lambdas.
  Braces are always used, even around a single statement.
- Types, classes and structs: `PascalCase`. Functions and variables: `camelCase` (C: `snake_case`).
  Constants and macros: `UPPER_SNAKE_CASE`. Member variables: `m_` prefix (`m_count`) in C++.
- Header files use `#pragma once`.
- C++: prefer RAII, smart pointers and standard containers over `new`, `delete` and raw arrays. No `using namespace` in headers.
- Every function and type declared in a header gets a Doxygen comment (`/** ... */` with `@brief`, `@param`, `@return`).
- Never use `gets`, `strcpy`, `sprintf` or other unbounded string functions; use the bounded versions or `std::string`.
- Build with warnings on (`-Wall -Wextra -Wpedantic` or `/W4`) and treat warnings as errors in CI.
- The version lives in `CMakeLists.txt` (`project(name VERSION X.Y.Z)`), or a `VERSION` file if the project does not use CMake.
- Tests use the project's existing framework, or GoogleTest (C++) / Unity (C) for new projects, in `tests/`.

## Setup

`.clang-format`:

```yaml
# Formatter settings: braces on their own line, 4-space indents, 120 columns.
BasedOnStyle: LLVM
IndentWidth: 4
TabWidth: 4
UseTab: Never
ColumnLimit: 120
BreakBeforeBraces: Allman
AccessModifierOffset: -4
AllowShortIfStatementsOnASingleLine: Never
AllowShortLoopsOnASingleLine: false
AllowShortBlocksOnASingleLine: Never
AllowShortFunctionsOnASingleLine: None
AllowShortLambdasOnASingleLine: None
InsertBraces: true
PointerAlignment: Left
IndentCaseLabels: true
SortIncludes: CaseSensitive
```

`InsertBraces` needs clang-format 15 or newer.

Commands for the `AGENTS.md` table (adjust paths to the project):

| Task | Command |
| --- | --- |
| Install | `cmake -S . -B build` |
| Tests | `cmake --build build && ctest --test-dir build` |
| Format | `clang-format -i $(git ls-files '*.c' '*.cpp' '*.h' '*.hpp')` |
| Lint | `clang-format --dry-run --Werror $(git ls-files '*.c' '*.cpp' '*.h' '*.hpp')` plus `clang-tidy` if configured |
| Security audit | none, unless the project uses a package manager such as vcpkg or Conan; then review dependency versions in the sprint review |
