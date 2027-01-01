# Agent instructions

The owner's instructions for every project, read by every agent. This file lives in the
`seaszn/.llm` repo, cloned at `$SEASZN_LLM`; each agent's global instructions file points here.

- Before designing or restructuring a system's modules, boundaries or extension points, read
  `$SEASZN_LLM/skills/engineer/SKILL.md` and the language and framework files it points to.
- Before writing or reviewing code, read `$SEASZN_LLM/skills/dev/SKILL.md` and the language and
  framework files it points to.
- After editing a Rust or TypeScript file or a `Cargo.toml`, lint it from the project root and fix
  every finding: `"$SEASZN_LLM/node_modules/.bin/ast-grep" scan -c "$SEASZN_LLM/sgconfig.yml" <files>`. The repo's
  `githooks/pre-commit` runs the same check on the Rust files of every commit.

A project's own `AGENTS.md` or `CLAUDE.md` comes on top of this file, and wins where they differ.
