# C#

## Rules for agents

Copy the rules below into the project's `docs/dev-standards/rules/language.md` under a `### C#` heading.

- Braces on their own line is the normal .NET style; `dotnet format` with the `.editorconfig` settings enforces it.
- Always use braces, even around a single statement.
- Classes, methods, properties, events and public fields: `PascalCase`. Interfaces start with `I`.
  Parameters and local variables: `camelCase`. Private fields: `_camelCase`. Constants: `PascalCase`.
- One type per file, named after the type. File-scoped namespaces (`namespace MyApp.Services;`).
- Nullable reference types on (`<Nullable>enable</Nullable>`). Treat warnings as errors.
- Every public type and member gets an XML doc comment (`/// <summary>`, `<param>`, `<returns>`, `<exception>`).
- Use `async`/`await` all the way down; never `.Result` or `.Wait()`.
- Use parameterized queries or an ORM; never build SQL with string interpolation.
- The version lives in the main `.csproj` (`<Version>X.Y.Z</Version>`), or in `Directory.Build.props` for multi-project solutions.
- Tests use xUnit in a separate `<Project>.Tests` project.

## Setup

Add to `.editorconfig`:

```
[*.cs]
csharp_new_line_before_open_brace = all
csharp_new_line_before_else = true
csharp_new_line_before_catch = true
csharp_new_line_before_finally = true
csharp_prefer_braces = true:error
csharp_style_namespace_declarations = file_scoped:warning
csharp_style_var_when_type_is_apparent = true:suggestion
dotnet_style_qualification_for_field = false:warning
dotnet_naming_rule.private_fields_underscore.symbols = private_fields
dotnet_naming_rule.private_fields_underscore.style = underscore_camel
dotnet_naming_rule.private_fields_underscore.severity = warning
dotnet_naming_symbols.private_fields.applicable_kinds = field
dotnet_naming_symbols.private_fields.applicable_accessibilities = private
dotnet_naming_style.underscore_camel.required_prefix = _
dotnet_naming_style.underscore_camel.capitalization = camel_case
```

In each `.csproj` (or `Directory.Build.props`):

```xml
<PropertyGroup>
    <Nullable>enable</Nullable>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
    <GenerateDocumentationFile>true</GenerateDocumentationFile>
    <EnforceCodeStyleInBuild>true</EnforceCodeStyleInBuild>
</PropertyGroup>
```

Commands for the `AGENTS.md` table:

| Task | Command |
| --- | --- |
| Install | `dotnet restore` |
| Tests | `dotnet test` |
| Format | `dotnet format` |
| Lint | `dotnet format --verify-no-changes && dotnet build` |
| Security audit | `dotnet list package --vulnerable --include-transitive` |
