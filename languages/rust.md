# Rust

## Rules for agents

Copy the rules below into the project's `docs/dev-standards/rules/language.md` under a `### Rust` heading.

- **Exception to the brace rule:** Rust is formatted with the stable `rustfmt`, which cannot put braces on their own line.
  Opening braces stay on the same line, and `else` stays on the closing brace's line, exactly as `cargo fmt` writes them.
  Do not use nightly-only `rustfmt` options.
- Everything else in "Code style" applies. Rust already requires braces on every block.
- Functions, variables, modules and files: `snake_case`. Types, traits and enum variants: `PascalCase`.
  Constants and statics: `SCREAMING_SNAKE_CASE`. Crate names in `Cargo.toml`: `kebab-case`.
- Every public item gets a `///` doc comment. Add `# Errors` when it returns `Result`, and `# Panics` when it can panic.
  Every module and crate root starts with a `//!` comment saying what it is for; that is its one-line file comment.
- Return `Result` and use `?`. Library code defines its own error types (for example with `thiserror`);
  binaries and app layers may use `anyhow` with `.context(...)` on every error that crosses a boundary.
- No `unwrap()` or `expect()` outside tests. Where a value truly cannot be missing, use `expect("why this cannot fail")`.
- No `unsafe` unless there is no safe way. Every `unsafe` block gets a `// SAFETY:` comment explaining why it is sound.
- Clippy runs with `-D warnings`. Fix warnings instead of silencing them; an `#[allow(...)]` needs a comment saying why.
- Shared dependencies and lints are declared once in the workspace `Cargo.toml` (`[workspace.dependencies]`, `[workspace.lints]`)
  and used by every member with `dep.workspace = true` and `[lints] workspace = true`. `Cargo.lock` is committed.
- The toolchain is pinned in `rust-toolchain.toml`.
- The version lives in `Cargo.toml`: `[workspace.package] version` with `version.workspace = true` in each member,
  or `[package] version` for a single crate.
- Unit tests go in a `#[cfg(test)] mod tests` at the bottom of the file they test; integration tests go in `tests/`.

## Setup

`rustfmt.toml` (stable options only; set `edition` to the project's edition):

```toml
# Formatter settings: stable rustfmt only, so every toolchain formats the same way.
edition = "2021"
max_width = 100
hard_tabs = false
tab_spaces = 4
newline_style = "Unix"
```

`rust-toolchain.toml` (pin a real stable version, not just `stable`):

```toml
# Pins the toolchain so builds and formatting are the same on every machine.
[toolchain]
channel = "1.XX.Y"
components = ["rustfmt", "clippy"]
```

In the workspace `Cargo.toml`:

```toml
[workspace.package]
version = "0.0.0"
edition = "2021"

[workspace.lints.rust]
unsafe_code = "warn"
# missing_docs = "warn"   # turn on once every public item has a doc comment

[workspace.lints.clippy]
all = "warn"
```

And in each member's `Cargo.toml`:

```toml
[package]
version.workspace = true
edition.workspace = true

[lints]
workspace = true
```

Install the audit tool once: `cargo install cargo-audit --locked`.

Commands for the `AGENTS.md` table:

| Task | Command |
| --- | --- |
| Install | `cargo fetch` |
| Tests | `cargo test --workspace` |
| Format | `cargo fmt --all` |
| Lint | `cargo fmt --all --check && cargo clippy --workspace --all-targets --all-features -- -D warnings` |
| Security audit | `cargo audit` |

On Windows `cmd.exe`, `&&` works but quoting paths with spaces matters; run the two lint commands separately if in doubt.
