# Go

## Rules for agents

Copy the rules below into the project's `docs/dev-standards/rules/language.md` under a `### Go` heading.

- **Exception to the brace rule:** Go does not compile with an opening brace on its own line, and `gofmt` is mandatory.
  Opening braces stay on the same line, and `else` stays on the closing brace's line, exactly as `gofmt` writes them.
- **Exception to the indent rule:** `gofmt` indents with tabs.
- Everything else in "Code style" applies.
- Exported names: `PascalCase`. Unexported names: `camelCase`. Acronyms keep one case (`userID`, `HTTPServer`).
  Package names are short, lowercase, one word.
- Every exported name gets a doc comment that starts with the name: `// LoadSettings reads and validates the settings file.`
  Every package gets a package comment in one file.
- Return errors, do not panic. Wrap errors with context: `fmt.Errorf("load settings: %w", err)`.
- The version is the git tag (`vX.Y.Z`), as Go modules expect. Programs that print their version also keep it in a
  `VERSION` file or a `version` constant, updated in the release commit.
- Tests use the standard `testing` package, in `<name>_test.go` files next to the code. Prefer table-driven tests.

## Setup

Install the checkers:

```
go install honnef.co/go/tools/cmd/staticcheck@latest
go install golang.org/x/vuln/cmd/govulncheck@latest
```

Commands for the `AGENTS.md` table:

| Task | Command |
| --- | --- |
| Install | `go mod download` |
| Tests | `go test ./...` |
| Format | `gofmt -w .` |
| Lint | `test -z "$(gofmt -l .)" && go vet ./... && staticcheck ./...` |
| Security audit | `govulncheck ./...` |
