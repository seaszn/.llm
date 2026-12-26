# seaszn.llm

The base setup for every project, shipped as a Claude Code plugin (`seaszn`) from its own
marketplace:

- `skills/dev`: the coding style, with a file per language and framework.
- `linter/`: ast-grep rules for the conventions clippy can't check, each with a test in
  `linter/tests/`. A hook (`hooks/linter.ts`) lints every Rust file and `Cargo.toml` Claude edits
  and hands the findings back to it.
- `AGENTS.md`: the instructions every agent reads, pointing at the skill and the lint.
- `githooks/pre-commit`: the same lint on every commit, whichever agent or person wrote it.

## What it covers

| Area        | What it is                                                           | Where                            |
| ----------- | -------------------------------------------------------------------- | -------------------------------- |
| Engineering | How code is written: structure, types, naming, errors, tests, layout | `skills/dev/`                    |
| Linting     | The conventions checked by a tool, after each edit and on commit     | `linter/`, `hooks/`, `githooks/` |
| Agents      | Instructions every agent reads                                       | `AGENTS.md`                      |

| Language / framework     | Engineering | Linting                                                     |
| ------------------------ | ----------- | ----------------------------------------------------------- |
| Any language             | yes         | no                                                          |
| Rust (and `Cargo.toml`)  | yes         | yes: clippy + 18 ast-grep rules in `linter/rust/`           |
| TypeScript, JavaScript   | yes         | yes: 3 ast-grep layout rules in `linter/typescript/`        |
| React                    | yes         | yes: 3 ast-grep rules on hooks in `linter/typescript/`      |
| React Router (framework) | yes         | no                                                          |
| React Native             | yes         | no                                                          |

`agents/` and `commands/` exist but are empty: no subagents or slash commands yet.

Rule ids name what they forbid: `no-<thing>`, in `linter/<language>/<id>.yml`, tested in
`linter/tests/<id>-test.yml`.

## Install

### Any agent

Once per machine: clone this repo, point `SEASZN_LLM` at the clone, and

- point each agent's global instructions at `AGENTS.md`: `~/.claude/CLAUDE.md` holds
  `@<clone>/AGENTS.md`; `~/.codex/AGENTS.md` and `~/.gemini/GEMINI.md` are symlinks to it;
- `git config --global core.hooksPath <clone>/githooks`: every commit's Rust files and
  `Cargo.toml`s are linted, in every repo. The hook runs a repo's own `.git/hooks/pre-commit` first.

### Claude Code

Once per machine:

```bash
/plugin marketplace add seaszn/.llm
/plugin install seaszn@seaszn
```

The hook needs Node 22.18 or later, which runs TypeScript as it is, and `ast-grep` on the `PATH`
(`npm i -g @ast-grep/cli` or `cargo install ast-grep`); without ast-grep, nothing is linted. `/plugin marketplace update seaszn` picks up new pushes.

To try changes before pushing: `claude --plugin-dir <path to this repo>`.

## Lint

From a project's root: `ast-grep scan -c "$SEASZN_LLM/sgconfig.yml"`. In this repo: `pnpm test`
runs the rules' tests.
