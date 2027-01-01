# seaszn.llm

The base setup for every project, shipped as a Claude Code and Codex plugin (`llm`) from its
own marketplace:

- `skills/engineer`: the software architecture: modules, boundaries, extension points and data
  flow, with a file per language and framework.
- `skills/dev`: the coding style, with a file per language and framework.
- `linter/`: ast-grep rules for the conventions clippy can't check, and TypeScript's, each with a
  test in `linter/tests/`. A hook (`hooks/linter/`) lints every Rust and TypeScript file and
  `Cargo.toml` Claude edits and hands the findings back to it. The skill holds only what no rule
  can check.
- `AGENTS.md`: the instructions every agent reads, pointing at the skill and the lint.
- `githooks/pre-commit`: the same lint on every commit, whichever agent or person wrote it.

## What it covers

| Area         | What it is                                                                        | Where                            |
| ------------ | --------------------------------------------------------------------------------- | -------------------------------- |
| Architecture | How a system is split: variant families, composition root, choke points, builders | `skills/engineer/`               |
| Engineering  | How code is written: structure, types, naming, errors, tests, layout              | `skills/dev/`                    |
| Linting      | The conventions checked by a tool, after each edit and on commit                  | `linter/`, `hooks/`, `githooks/` |
| Agents       | Instructions every agent reads                                                    | `AGENTS.md`                      |

| Language / framework     | Engineering | Linting                                                     |
| ------------------------ | ----------- | ----------------------------------------------------------- |
| Any language             | yes         | through each language's rules                               |
| Rust (and `Cargo.toml`)  | yes         | yes: clippy + 21 ast-grep rules in `linter/languages/rust/` |
| TypeScript, JavaScript   | yes         | yes: 20 ast-grep rules in `linter/languages/typescript/`    |
| React                    | yes         | yes: 8 ast-grep rules in `linter/frameworks/react/`         |
| React Router (framework) | yes         | yes: 3 ast-grep rules in `linter/frameworks/react-router/`  |
| React Native             | yes         | yes: 2 ast-grep rules in `linter/frameworks/react-native/`  |

`agents/` and `commands/` exist but are empty: no subagents or slash commands yet.

Rule ids name what they forbid: `no-<thing>`. A rule lives where the skill's file for it does:
`linter/languages/<language>/<id>.yml` or `linter/frameworks/<framework>/<id>.yml`, tested in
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
/plugin install llm@seaszn
```

The hook needs Node 22.18 or later, which runs TypeScript as it is. On first use it installs its own
ast-grep with npm, the version of `dependencies` its rules are tested with, so none has to be on the `PATH`. `/plugin marketplace update seaszn` picks up new pushes.

To try changes before pushing: `claude --plugin-dir <path to this repo>`.

### Codex

Once per machine:

```bash
codex plugin marketplace add seaszn/.llm
codex plugin add llm@seaszn
```

Codex reads the same `.claude-plugin/` manifests as Claude Code, and finds the skills in `skills/`.
The lint hook doesn't run there, since Codex edits files with `apply_patch`, not `Edit` or `Write`;
the pre-commit hook still lints every commit. `codex plugin marketplace upgrade` picks up new
pushes.

To try changes before pushing: `codex plugin marketplace add <path to this repo>`.

## Lint

From a project's root: `"$SEASZN_LLM/node_modules/.bin/ast-grep" scan -c "$SEASZN_LLM/sgconfig.yml"`, after a
`pnpm install` in the clone (the hooks install it themselves). Each package's versions come
from the catalog in `pnpm-workspace.yaml`. In this repo: `pnpm test`
runs the rules' tests.
