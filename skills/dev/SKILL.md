---
name: dev
model: claude-sonnet-5-5
description: The owner's coding style and conventions, independent of any project: folder and file structure, how types, members, constants and functions are declared, naming and whitespace, and that conventions live in the linter, not in comments: code has almost no comments (a short why the code can't show, generated API docs), and a convention the linter misses gets a lint rule in the same change. Each language (`languages/rust.md`, `languages/typescript.md`) and framework (`frameworks/react.md`, `frameworks/react-router.md`, `frameworks/react-native.md`) has a file of its own on top of this one. Use whenever writing, restructuring or reviewing code, in any repository; a project's own rules come on top of it.
---

# Coding style

How the owner writes code. Write new code so it already looks like this. This file holds what is
true in any language; the file of the language at hand gives its forms, and a framework's file
what the framework adds. A project's own rules (its `AGENTS.md` or `CLAUDE.md`) come on top of all
of them. What a lint rule checks is written in none of them: the rules run on each file you edit,
and each message says the fix.

## Languages and frameworks

Before writing, read the file of each language the change touches, and of each framework the code
uses:

| Code                      | Read                                                         |
| ------------------------- | ------------------------------------------------------------ |
| Rust                      | `languages/rust.md`                                          |
| TypeScript, JavaScript    | `languages/typescript.md`                                    |
| React components or hooks | `frameworks/react.md`                                        |
| React Router (framework)  | `frameworks/react.md`, then `frameworks/react-router.md`     |
| React Native              | `frameworks/react.md`, then `frameworks/react-native.md`     |

A framework's file builds on its language's: React's rules come on top of TypeScript's.

This skill comes from the `seaszn/.llm` repo: in Claude Code the `seaszn` plugin, installed at
`${CLAUDE_PLUGIN_ROOT}`; for any other agent a clone at `$SEASZN_LLM`. Where the files above say
`${CLAUDE_PLUGIN_ROOT}`, they mean that folder.

## Principles

- **A module is small and has one entry point.** Its index exports its main type and nothing else;
  whatever a caller needs is reached through that type.
- **Behaviour belongs to the type it acts on.** Loading, validating, building and running a thing
  are methods of that thing; a module is the home of one type, never a set of loose functions.
- **Build it properly now.** A domain concept gets its own type the first time it appears, not a
  bare string, set or tuple a later change has to replace. No "clean it up later".
- **Only what something uses exists.** No option, parameter or accessor for later.
- **What is no longer wanted is removed whole**: its files, exports, tests, fixtures and package
  entries in one go. Nothing stays deprecated or behind a flag.
- **The tools already at hand do the work**: the standard library, the platform's parsers and
  formatters, a dependency the project already has.

## Folder structure

- Each type has a file of its own, named after it in lower case: `project.ts` holds `Project`,
  `analysis.ts` holds `Analysis`.
- A concept with parts of its own is a folder: its `index` holds the main type, and each part is a
  file beside it, named for that part (`language/index.ts`, `language/writer.ts`,
  `language/virtual.ts`).
- A type lives next to what uses it; the language's file says where its shared declarations go.
- Files are nouns, the thing they hold, never a verb: an action is a method of the type it acts on.
- Utilities are types or traits in a `utils` file of the module that uses them, never stray
  functions at the bottom of an unrelated file.

## Types

- A type reads top down: its state, its construction, its accessors, its private helpers, its
  operations.
- State is private. Outside code reads it through an accessor of the same name, and only where
  something outside needs it.
- Construction that can fail, or that reads from outside, goes through a factory on the type that
  validates its input and fails with an error saying why (`Project.load(directory)`, `Ast::parse`).
- A constructor does the type's work when the type *is* that work's result: `new Analysis(files)`
  runs the analysis.
- A type with nothing to hold has only static or associated functions.
- A type that implements a framework's interface is named for what it is in that framework.
- Choices are enums, not strings, flags or lookup tables; a fixed table is declared once, at module
  level, in the language's form.
- Errors say in a full sentence what is missing and where:
  ``throw new Error(`No config in ${directory} or above it.`)``.

## Naming

The style is **intention-revealing, module-qualified naming**. Five conventions make it up; name
the one you mean when you ask for or explain a rename:

- **Intention-revealing names** (Martin, *Clean Code*): a name says what the thing is or does for its
  reader, never how it was produced or why it came to be (`fixed`, not `folded`; `exact`, not
  `written`; `Reader` for what reads, not `Encoded`). If a name needs explaining, it's the wrong
  name; one that is wrong for some of what it covers is a misnomer (`Prefix` over `na(x)`).
- **Command–query naming** (Meyer's command–query separation, carried into names): a verb for a
  command that changes something (`build`, `run`, `write`, `move_to`), a question for a test
  (`isScript`, `is_declared`), a noun or a preposition for a query or a selection (`declaration`,
  `of(file)`: the diagnostics of a file). A query is never a verb (`declares()`), a command never a
  noun (`numbers()` that appends).
- **Least astonishment**: where the language's standard library or the field already names a
  concept, take that name and its trait (`contains`, `extend`, `div_rem`, `gcd`; operators and
  conversions through their traits). The language's file lists its conventions.
- **Ubiquitous language** (Evans, *Domain-Driven Design*): one term for one concept, the same in
  code, docs and the domain (`digits` and `scale` as in SQL's `DECIMAL(p, s)`; one `Grid`, not a
  table, a slab and a grid in one file). Twins are named alike (`DECODERS` beside `EMITTERS`).
- **Module-qualified names, no stutter**: a name takes its context from where it lives and never
  repeats it: `source.Field`, not `SourceField`; `binary::Operator` beside `unary::Operator`.
  Callers keep the context in the path.

Then, whatever the convention:

- Files and folders: one lower-case word for the thing they hold.
- Types: the domain noun, singular for one thing (`Project`, `Analysis`) and plural for a collection
  (`Diagnostics`).
- Variables: full words naming what they hold, often the past participle of what produced them
  (`typechecked`, `named`, `found`, `started`). A loop or callback parameter is the singular of its
  collection (`diagnostic` in `diagnostics`). Abbreviations only where the platform itself uses them
  (`ts`, `cwd`, `args`).
- A rename covers everything: paths, docs, tests, labels and local variables. Grep for leftovers.

## Whitespace and layout

- A body is written in steps: each step is a group of lines, with one blank line between groups.
  The declarations that feed one action sit together, and the action follows after a blank line.
- A guard (a check that throws or returns early) stands alone, with a blank line after it.
- The final `return` is set off by a blank line.
- Top-level declarations are separated by one blank line, and groups of them (the imports, the
  constants, the types) by two.

## Tests

- A test checks logic that must be right (values, state, what a rule decides), not trivia such as
  a missing option being reported. Before writing one, check it isn't covered already.
- A test survives reformatting of its fixtures: it finds positions by searching the source, never
  by hard-coded lines and columns.
- If a test exposes a bug in a message, fix the message, never the test.

## Conventions live in the linter, not in comments

Why: comments go stale without anyone noticing. A lint rule is checked on every run and points at
the exact line that is wrong.

- **Almost no comments in code.** A name, a type, a test or a lint rule says it instead. Two kinds
  stay:
  - a why the code can't show and nothing else can carry: an outside constraint or a workaround
    (`// Closed however the run ends, so the next build can write its file again.`), about the
    code as it is now, never the history of a decision;
  - a comment that is the product itself, such as doc comments a project generates its API docs
    from. The project's own rules decide there.
- **When code breaks a convention the linter misses, add the rule in the same change**, then fix
  the code until the lint passes. Prefer the language's own linter (clippy for Rust); what it
  can't express is an ast-grep rule.
- **An ast-grep rule** is one file in the `seaszn/.llm` repo for every project, laid out like this
  skill: `linter/languages/<language>/no-<thing>.yml` or `linter/frameworks/<framework>/…`, with
  a test of what it catches and lets through in `linter/tests/<id>-test.yml`; never in the installed copy under `${CLAUDE_PLUGIN_ROOT}`, which an update overwrites. A rule for
  one project goes in that project's own `sgconfig.yml` rule dirs.
- **Rule messages let an agent fix the code without any other context**: what is wrong, which
  convention it breaks and the fix, using the real names from the code. If a message needs
  explaining, rewrite the message.
- **Every rule is an error, not a warning.** Prefer rules with a safe automatic fix.
- **A suppression is a comment too.** Each one names its rule and gives a reason: an ast-grep
  exception is a `// ast-grep-ignore: <id>` on the line above, with the reason; one true in every
  project is an `ignores` entry in the rule's file. If a rule needs suppressing often, change it.
- **Before calling code done, lint what changed** and fix the code, not the rule, unless the rule
  itself is wrong: the hook runs the ast-grep rules on each file Claude edits; for a whole project
  run `"${CLAUDE_PLUGIN_ROOT}/hooks/linter/node_modules/.bin/ast-grep" scan -c "${CLAUDE_PLUGIN_ROOT}/sgconfig.yml"`
  from its root (the session-start hook installs that ast-grep), and with
  `--update-all` to apply the rules' fixes, again until it changes nothing.
