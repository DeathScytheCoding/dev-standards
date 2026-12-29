# Python

## Rules for agents

Copy the rules below into the project's `docs/dev-standards/rules/language.md` under a `### Python` heading.

- Python has no braces, so the brace rules do not apply. Indentation is 4 spaces.
- Ruff formats and lints the code; its settings in `pyproject.toml` are the final word.
- Modules, functions and variables: `snake_case`. Classes: `PascalCase`. Constants: `UPPER_SNAKE_CASE`. Private names start with `_`.
- Type hints on every function parameter and return value.
- Every public module, class and function gets a docstring in Google style:

  ```python
  def load_settings(path: Path) -> Settings:
      """Load and validate the settings file.

      Args:
          path: Location of the TOML settings file.

      Returns:
          The parsed settings.

      Raises:
          SettingsError: If the file is missing or invalid.
      """
  ```

- The module docstring is the one-line file comment that every source file starts with.
- Use `pathlib` for paths, f-strings for formatting, and `logging` instead of `print` for anything other than command-line output.
- Never use `subprocess` with `shell=True` on outside input, and never `eval`, `exec` or `pickle` on outside data.
- Dependencies and the version live in `pyproject.toml` (`[project] version = "X.Y.Z"`).
- Tests use pytest and live in `tests/`, in files named `test_<module>.py`.
- Use a virtual environment in `.venv/`, which is ignored by git.

## Setup

Install as development dependencies (in `pyproject.toml` under `[dependency-groups] dev` or `[project.optional-dependencies] dev`):

```
ruff
pytest
pip-audit
```

Add to `pyproject.toml`:

```toml
[tool.ruff]
line-length = 120
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "W", "I", "N", "UP", "B", "S", "D"]
ignore = ["D203", "D213"]

[tool.ruff.lint.pydocstyle]
convention = "google"

[tool.ruff.lint.per-file-ignores]
"tests/*" = ["S101", "D"]

[tool.ruff.format]
quote-style = "double"

[tool.pytest.ini_options]
testpaths = ["tests"]
```

Set `target-version` to the project's oldest supported Python.

Commands for the `AGENTS.md` table:

| Task | Command |
| --- | --- |
| Install | `python -m venv .venv` then `.venv/bin/pip install -e ".[dev]"` (or the project's tool, such as `uv sync`) |
| Tests | `pytest` |
| Format | `ruff format .` |
| Lint | `ruff format --check . && ruff check .` |
| Security audit | `pip-audit` |
