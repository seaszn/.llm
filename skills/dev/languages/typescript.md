# TypeScript

On top of `SKILL.md`. Biome formats JSON and CSS but not TypeScript, whose shape Biome's formatter
can't keep: it is written by hand as **Layout** says, and ast-grep rules check it. 4-space
indentation, TS and JSON alike (`package.json` and `tsconfig` too), double quotes, 120 columns;
YAML 2 spaces.

## Folder structure

- Shared type aliases and option interfaces of a module live together in its `types.ts`; ambient
  declarations are a `.d.ts` named for what they describe.
- An entry point with subcommands is a folder: its `index` dispatches, its `types` holds the shared
  types, and `commands/<name>` holds one command each.
- Imports within a package go through a root alias (`~/project`), never `../`.

## Classes

- A class reads top down: its fields, its constructor, its getters, its private helpers, its
  operations, and last its static factory.
- Every member states its visibility: `public`, `private`, `public static`, `public readonly`.
- State is declared as fields at the top of the class and assigned in the constructor body, one
  assignment per line, together in one block.
- Private state and private helpers carry a leading underscore (`_directory`, `_spawn()`). What
  outside code may read is a getter of the same name without it (`get directory()`).
- A getter also stands for anything derived on demand: `get files()` reads them when asked,
  `get errors()` counts them.
- Construction that can fail is a `private constructor(…)` with a `public static load(directory)`
  that validates and throws.
- A type with nothing to hold is a class of statics (`Prelude.patch(options)`), not an object of
  functions or loose exports.
- Methods a framework calls detached from their object are arrow-function fields.

## Constants and tables

- A fixed table is a module-level constant in SCREAMING_CASE, written as a `Map` of `[key, value]`
  tuples, one entry per line.
- A fixed object of settings is a constant with its type stated: `const COPIED: Options = { … }`.

## Functions and expressions

- A value that must fit a type without being widened to it states it with `satisfies`.
- To change one method of an object it doesn't own, code wraps it in a `Proxy` whose `get` handles
  that key and hands every other to `Reflect.get`.
- A record built from a list is a `reduce` with its result type given
  (`reduce<Record<string, string>>(…, {})`).
- Results are object literals with named fields (`{ report, errors, binary }`). Options arrive as
  one destructured object with its defaults in place (`build({ out, pretty, release = false })`).
- No nested function declarations: a helper is a private method, or lives in the module's `utils`.

## Commands

- A command is a default-exported async function of one argument object (`{ cwd, args }`). It
  parses its flags with `node:util`'s `parseArgs` and an options object, calls the domain type,
  writes what it reports and exits with the code the result says.
- An entry script keeps its process-wide values as `__`-prefixed constants (`__cwd`, `__cmd`) and
  its commands in a `Map` from name to command.

## Imports

- Type-only imports are marked as such (`import type`); a mixed import marks its types inline
  (`import { analyze, type Diagnostic } from "…"`).
- A library used as a namespace is imported as its default (`import ts from "typescript"`), and its
  type, where it is passed around, is an alias in the `types` file (`type TypeScript = typeof ts`).

## Layout

- A callback that opens a call's arguments starts on the call's line, and the arguments after it
  close it on its last line: `useCallback((from, to) => {` … `}, [pointed]);`,
  `reduce<Record<string, Field>>((fields, [name]) => {` … `}, {});`.
- No trailing commas: the last item of an object, array, argument, parameter, import or type list
  has none, on one line or many. A single type parameter of an arrow function in TSX keeps it
  (`<TData,>`), to tell it from a tag.
- A ternary whose first branch is a block and whose second a value, not code (`null`, `undefined`,
  `[]`, `{}`, `() => {}`, a literal or a name), opens the block on the condition's line:
  `traded ? [` … `] : []`. Where the second is code too, both break before `?` and `:`.
- No line ends in spaces or tabs, blank lines included.
- An options object passed to a call is broken onto its own lines, one property per line.
- A predicate that doesn't fit one line is wrapped in parentheses on lines of its own:
  `.filter((diagnostic) => (\n    diagnostic.severity === "error"\n))`.

## Linter: Biome

- Prefer a built-in Biome rule, with its options set to this style. Those that match it:
  `useConsistentMemberAccessibility`, `useImportType`, `useNamingConvention` (the `_` prefix on
  private members), `useFilenamingConvention` and `noRestrictedImports` (`~/` over `../`).
- Otherwise, write a GritQL plugin: one `.grit` file per convention, listed under `plugins` in
  `biome.json`.
- A rule is set to `"error"`. A suppression is a `// biome-ignore lint/<group>/<rule>: <reason>`.
- `biome check --write` applies the safe fixes, and `ast-grep scan --update-all` the fixes of the
  layout rules (`no-unhugged-callback`, `no-unhugged-ternary`, `no-trailing-comma`,
  `no-trailing-whitespace`), again until it changes nothing; run both on what changed before calling
  it done.
