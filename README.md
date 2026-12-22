# seaszn.llm

The base setup for every project, shipped as a Claude Code plugin (`seaszn`) from its own
marketplace:

- `skills/develop`: the coding style, with a file per language and framework.
- `linter/`: ast-grep rules for the conventions clippy can't check, each with a test in
  `linter/tests/`. A hook (`hooks/linter.ts`) lints every Rust file and `Cargo.toml` Claude edits
  and hands the findings back to it.
- `templates/`: files to copy into a new project (`.gitignore`, `.gitattributes`).

## Install

Once per machine, in Claude Code:

```
/plugin marketplace add seaszn/.llm
/plugin install seaszn@seaszn
```

The hook needs Node 22.18 or later, which runs TypeScript as it is, and `ast-grep` on the `PATH`
(`npm i -g @ast-grep/cli` or `cargo install ast-grep`); without ast-grep, nothing is linted. `/plugin marketplace update seaszn` picks up new pushes.

To try changes before pushing: `claude --plugin-dir <path to this repo>`.

## Lint

From a project's root: `ast-grep scan -c <this repo>/sgconfig.yml`. In this repo:
`ast-grep test --skip-snapshot-tests` runs the rules' tests.
