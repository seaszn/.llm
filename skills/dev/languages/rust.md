# Rust

On top of `SKILL.md`. Formatting is rustfmt's; clippy runs with `-D warnings`. What clippy or the
ast-grep rules in `linter/languages/rust/` check isn't listed here.

## Modules and files

- Split a file when it holds two responsibilities (`parser/mod.rs` keeps `Ast`, `outline.rs` the
  outliner), but no 20-line file for a concept that won't grow.
- A macro names what it expands to by absolute path (`$crate::module::Type`), and its module
  re-exports each (`pub(super) use options;`).
- A crate is named for its role, in one word (`parser`, `runtime`, `reporter`), not abbreviated. A
  crate depends only on its layer's neighbour, and re-exports the crates its API hands out as
  modules (`pub use qbit_analyzer as analyzer;`).

## Types

- Enums over strings, consts and lookup tables. Names that cross into text are `strum` enums
  (`EnumString`, `IntoStaticStr`, `EnumIter`).
- Model a case generically, not as a special variant: an instance of a class is
  `Instance(Class)`, not a `Source` next to a `Persistent`.
- An id is a plain `usize` (`id: usize`, `node_id: usize`). It gets a type of its own only when it
  carries behaviour that would otherwise be repeated wherever it is used (`NodeId` as an
  `oxc_index` type indexing an `IndexVec`), never just to tell ids apart.
- Borrow with lifetimes when the data lives elsewhere (`Ast<'a>` references its source), instead of
  cloning or owning.
- Struct fields are private; an accessor named for the field (`span()`, `graph()`) exists only when
  something outside needs it. Nothing is `pub` "just because".

## Traits, not loose functions

- Implement the std trait where one fits, never a custom method:

  | Trait                    | For                          | Not            |
  | ------------------------ | ---------------------------- | -------------- |
  | `FromStr`                | parsing names                | `parse_name`   |
  | `Index`                  | `graph[id]`, `bindings["x"]` | getter methods |
  | `IntoIterator`           | iterating over `&Graph`      | `iter_nodes`   |
  | `Extend`, `FromIterator` | collections                  | `add_all`      |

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
  - a count is `len` or `<thing>_len` (`state_len`); a raw pointer out of `&mut self` is `<thing>_mut_ptr`, as `as_mut_ptr`;
  - a test is `is_` / `has_`; a method that returns the value with one part replaced is
    `with_<part>` (`with_time`, `with_count`);
  - an operator is its `std::ops` trait (`impl BitOr for Axes`, not `union`), and what std already
    does keeps std's verb (`contains`, `extend`, `checked_*`, `div_rem`).
- Alias an overly long foreign name at the import: `ImportDeclarationSpecifier as Specifier`.

## Layout

- A function body is written in steps with a blank line between them, as `SKILL.md` says; the
  owner reformats Rust written without them.
- A type's `impl` blocks follow its definition directly, before the next type is defined:
  `struct Buffer` and its impls, then `struct Columns` and its. Never all the types first and all
  their impls after.

## Tests

- A crate's `test/` is laid out like its `lib/`, through the public API only; what only its tests
  share is in `test/utils.rs`.
- A crate tests only its own code.

## Linter: clippy

- rustfmt and `cargo clippy --workspace --all-targets -- -D warnings` clean, besides the ast-grep
  rules `SKILL.md` describes.
- A convention clippy can check is set under `[workspace.lints]` in the root `Cargo.toml`, as
  `"deny"`; one it can't is a `clippy.toml` setting (`disallowed-names`, `disallowed-methods`,
  `disallowed-types`) with a `reason` that says the fix. Only one neither can express is an
  ast-grep rule.
- A clippy suppression is an `#[expect(clippy::<lint>, reason = "…")]` on the narrowest item, never
  a bare `#[allow]` (a rustdoc lint can't be expected: `#![allow(…, reason = "…")]`).
