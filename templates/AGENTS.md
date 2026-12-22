# Agent instructions

The owner's coding style and lint rules live in the `seaszn/.llm` repo: in Claude Code, the
`seaszn` plugin; for any other agent, a clone of it at `$SEASZN_LLM`.

- Before writing or reviewing code, read `$SEASZN_LLM/skills/develop/SKILL.md` and the language
  and framework files it points to.
- After editing a Rust file or a `Cargo.toml`, lint it from the project root and fix every finding:
  `ast-grep scan -c "$SEASZN_LLM/sgconfig.yml" <files>`. The pre-commit hook in `.githooks/` runs
  the same check on every commit.

This project's own rules come below, and win over the shared ones.
