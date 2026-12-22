# Rust

On top of `SKILL.md`. Formatting is rustfmt's; clippy runs with `-D warnings`.

## Modules and files

- `mod.rs` exposes the module's main type; implementation details stay in private submodules.
- A type lives in the file of what uses it: an options struct next to the function that takes it,
  an error enum in the module whose operations fail with it. No `options.rs` full of structs, and no
  20-line file for a concept that won't grow.
- Split a file when it holds two responsibilities (`parser/mod.rs` keeps `Ast`, `outline.rs` the
  outliner).
- Utilities go in a `utils.rs` as traits or structs. A macro names what it expands to by absolute
  path (`$crate::module::Type`), and its module re-exports each (`pub(super) use options;`).
- A crate is named for its role, in one word (`parser`, `runtime`, `reporter`), not abbreviated. A
  crate depends only on its layer's neighbour, and re-exports the crates its API hands out as
  modules (`pub use qbit_analyzer as analyzer;`).

## Types

- Enums over strings, consts and lookup tables. Names that cross into text are `strum` enums
  (`EnumString`, `IntoStaticStr`, `EnumIter`), their casing set once with `serialize_all`.
- Model a case generically, not as a special variant: an instance of a class is
  `Instance(Class)`, not a `Source` next to a `Persistent`.
- An id is a plain `usize` (`id: usize`, `node_id: usize`). It gets a type of its own only when it
  carries behaviour that would otherwise be repeated wherever it is used (`NodeId` as an
  `oxc_index` type indexing an `IndexVec`), never just to tell ids apart.
- Every `impl` of a generic struct repeats the bounds of its definition.
- Borrow with lifetimes when the data lives elsewhere (`Ast<'a>` references its source), instead of
  cloning or owning.
- Struct fields are private; an accessor named for the field (`span()`, `graph()`) exists only when
  something outside needs it. Nothing is `pub` "just because".

## Errors

- One enum per module, read through its path (`parser::Error`, `ratio::Error`); a crate's main
  error at its root. Each variant is a case named for what went wrong, with its data (`Malformed`,
  `OffGrid`, `LoopCap { id, bar }`).

## Traits, not loose functions

- Implement the std trait where one fits, never a custom method:

  | Trait                    | For                                          | Not                 |
  | ------------------------ | -------------------------------------------- | ------------------- |
  | `Display`                | human-readable text                          | `render`, `to_text` |
  | `FromStr`                | parsing names                                | `parse_name`        |
  | `Index`                  | `graph[id]`, `bindings["x"]`                 | getter methods      |
  | `IntoIterator`           | iterating over `&Graph`                      | `iter_nodes`        |
  | `From`                   | conversions                                  | `into_report()`     |
  | `Extend`, `FromIterator` | collections                                  | `add_all`           |
  | `Serialize`              | JSON                                         | `to_json`           |

- A trait impl lives in the file of the type it is for. A conversion the target's file can't hold,
  because the target can't see the source, is written from the source's side as `impl Into<Target>`
  (clippy's `from_over_into` allowed for the workspace).
- Entry points are associated functions or methods on the domain type (`Ast::parse`,
  `Linter::new(&ast)`), not free functions.
- To add behaviour to a foreign type, write a small local trait (`Normalize` for `Path`).
- Modularize with traits; no central `match` over kinds. Each kind is its own type implementing
  small, focused traits, so adding a kind touches no shared code, and its state lives in the type,
  not in a side table.

## Naming

- Context comes from the path: `source::Field`, `plot::LineOpts`, `intrinsic.kind() -> Kind`, not
  `SourceField` or `LinePlotOpts`. Only names that leave Rust (into TypeScript, JSON) spell their
  context out.
- Functions read as English: `is_declared`, `contains`, `recursion_cycle`; not `declares()` or
  `bindings_in()`. Repeating the module's name in an item's is what clippy's
  `module_name_repetitions` calls stutter.
- Least astonishment in Rust is the Rust API Guidelines' naming and std's own names:
  - conversions (C-CONV): `as_` a cheap view, `to_` one that computes or copies (`to_f64`), `into_`
    one that consumes (`into_owned`); between two types `From` / `TryFrom`, never an `into_x()`;
  - an accessor is the field's name, no `get_` (C-GETTER); a count is `len` or `<thing>_len`
    (`state_len`); a raw pointer out of `&mut self` is `<thing>_mut_ptr`, as `as_mut_ptr`;
  - a test is `is_` / `has_`; a method that returns the value with one part replaced is
    `with_<part>` (`with_time`, `with_count`);
  - an operator is its `std::ops` trait (`impl BitOr for Axes`, not `union`), and what std already
    does keeps std's verb (`contains`, `extend`, `checked_*`, `div_rem`).
- Alias an overly long foreign name at the import: `ImportDeclarationSpecifier as Specifier`.

## Layout

- A function body is written in steps with a blank line between them, as `SKILL.md` says; the
  owner reformats Rust written without them.
- A type's `impl` blocks follow its definition directly, its inherent `impl` first, then its trait
  impls, before the next type is defined: `struct Buffer`, `impl Buffer`, `impl Default for Buffer`,
  `impl From<Vec<u8>> for Buffer`, then `struct Columns` and its impls. Never all the types first
  and all their impls after.

## Tests

- Each crate has one integration-test target (`[[test]]`) in `test/`, laid out like its `lib/`,
  through the public API only; what only its tests share in `test/utils.rs`.
- A crate tests only its own code.

## Linters: clippy and ast-grep

- rustfmt and `cargo clippy --workspace --all-targets -- -D warnings` clean, and the ast-grep
  rules: the plugin's hook runs them on each file Claude edits; for the whole project run
  `ast-grep scan -c "${CLAUDE_PLUGIN_ROOT}/sgconfig.yml"` from its root.
- A convention clippy can check is set under `[workspace.lints]` in the root `Cargo.toml`, as
  `"deny"`; one it can't is a `clippy.toml` setting (`disallowed-names`, `disallowed-methods`,
  `disallowed-types`) with a `reason` that says the fix.
- One neither can express is an ast-grep rule, `severity: error`, its `message` and `note` saying
  what is wrong, which convention it breaks and the fix with the real names, and a test of what it
  catches and lets through. A rule for every project goes in the `seaszn/.llm` repo
  (`linter/rust/no-<thing>.yml`, a Cargo manifest's too, its test in
  `linter/tests/<id>-test.yml`), never in the installed copy under `${CLAUDE_PLUGIN_ROOT}`, which an
  update overwrites. A rule for one project goes in that project's own `sgconfig.yml` rule dirs.
- A clippy suppression is an `#[expect(clippy::<lint>, reason = "…")]` on the narrowest item, never
  a bare `#[allow]` (a rustdoc lint can't be expected: `#![allow(…, reason = "…")]`). An ast-grep
  exception in one project is a `// ast-grep-ignore: <id>` on the line above, with the reason; one
  true in every project is an `ignores` entry in the rule's file.
