---
"llm": patch
---

The plugin lists no runtime packages of its own, so Claude Code no longer reports packages it couldn't install: each hook is a workspace package with its own dependencies, versioned from the catalog in `pnpm-workspace.yaml`, and a session-start hook installs them with pnpm.
