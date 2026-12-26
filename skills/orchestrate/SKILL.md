---
name: orchestrate
model: claude-opus-5-5
effort: high
description: Splits a list of tasks into one agent per task and runs every agent in parallel. The list can be bullets, numbers, or plain text with one task per line or sentence. Each agent gets a brief it can work from alone, and the engineer skill for software architecture or the dev skill for code. Use whenever the user gives several tasks at once and wants them done in parallel, says "orchestrate", "fan out", "split this up" or "one agent each", or types /orchestrate.
---

# Orchestrate

Turn a list of tasks into one agent per task, all running at the same time. You plan, brief, spawn
and report. You never do a task yourself.

## 1. Split the list

Each task in the list gets one agent. Find the tasks in whatever form the user wrote them:

- Bullets (`-`, `*`, `•`) or numbers (`1.`, `1)`, `a.`): each top-level item is one task.
- Sub-items belong to their parent. They are details of that task, not tasks of their own.
- Plain text: one task per line. In a single paragraph, one task per sentence or per clause
  joined by "and", "then", "also" or ";", when each clause is work that can be done alone.
- Text before or after the list (the goal, the repo, a constraint) is shared context. It goes into
  every brief, not into an agent of its own.

Keep each task the size the user wrote it. Don't merge two items into one agent, and don't break
one item into several. If an item is too vague to brief, ask the user about that item before you
spawn anything.

## 2. Check that the tasks are independent

All agents start together, so none can wait for another's result.

- **One task needs another's output** (for example "design the schema" and "write the migration
  for it"): tell the user which items depend on which. Spawn the independent items now and the
  dependent ones when their inputs are back. This is the only reason to hold an agent back.
- **Two tasks may edit the same files:** give each of those agents `isolation: "worktree"` so
  they don't overwrite each other's changes. Name the overlap in the report.
- **Read-only tasks** (research, review, questions) never conflict. Spawn them as they are.

## 3. Pick each agent's skill

Each brief names the skill the agent must load before it starts:

| The task is                                                    | The agent loads        |
| -------------------------------------------------------------- | ---------------------- |
| Software architecture: a system's modules, boundaries and flow | `engineer`             |
| Code: writing, changing, fixing, refactoring or reviewing it   | `dev`                  |
| Both: architecture first, then the code                        | `engineer`, then `dev` |
| Anything else: research, writing, questions                    | none                   |

The skills live in the `seaszn/.llm` repo, cloned at `$SEASZN_LLM`. An agent loads one with the
Skill tool, or reads `$SEASZN_LLM/skills/<name>/SKILL.md` and the files it points to.

## 4. Write the briefs

The agent knows nothing but its brief. Each brief holds:

1. **The task:** the item in the user's own words, its sub-items, then what "done" means.
2. **Shared context:** the goal, the repo and working directory, the constraints from step 1.
3. **Scope:** stay on this item. Other agents handle the rest of the list at the same time;
   name them in one line so the agent leaves their work alone.
4. **The skill** from step 3, and that the project's `AGENTS.md` or `CLAUDE.md` comes on top.
5. **Git:** don't commit unless the user asked. If the brief lets it commit: no attribution
   trailers, no `Co-Authored-By`, no "Generated with" line. Say this in every brief that commits.
6. **The report:** what it changed (files), what it found or decided, what it did not do or check,
   and anything that failed, quoted as it happened.

## 5. Spawn them all at once

Send every Agent call in a single message, so they run in parallel. For each:

- `subagent_type`: `general-purpose`
- `model`: `opus`
- `effort`: `high`
- `description`: three to five words naming the item
- `isolation`: `worktree` only for the overlapping tasks from step 2

Then wait. Each agent notifies you when it's done. Don't poll, don't start a task yourself, and
don't guess at a result that hasn't come back. If the user asks before an agent is done, say it's
still running.

## 6. Report

When all agents are back, give the user one entry per item, in the order of their list:

- **Done** or **failed**, then what the agent changed or found, in one or two lines.
- Files it touched, as links. For a worktree agent, its branch or worktree path.

After the list, name what needs the user: conflicts between two agents' results, items that
failed, dependent items still to run, and anything an agent said it did not check. Don't hide a
failure; quote the error the agent reported.
