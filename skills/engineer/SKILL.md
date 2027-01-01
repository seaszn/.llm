---
name: engineer
model: claude-opus-5-5
effort: high
description: The owner's software architecture, independent of any project: how a system splits into modules and types, where its boundaries and extension points are, and how work flows through it. A family of variants (transports, backends, stores, formats) is one interface with a type per variant behind a generic container; shared infrastructure is built once at the composition root and injected; every operation passes one choke point; an owner hands out borrowing builders through factory methods; reuse is composition; a part plugs into its ecosystem's extension points. Each language (`languages/rust.md`, `languages/typescript.md`) and framework (`frameworks/react.md`, `frameworks/react-router.md`, `frameworks/react-native.md`) has a file of its own on top of this one. Use when designing, restructuring or reviewing a system, crate, package or module: its parts, boundaries, extension points, dependencies or data flow. The dev skill then says how the code is written.
---

# Software architecture

How the owner shapes a system: where code goes, what owns what, and how a call travels through it.
The `dev` skill says how each line is written; this one decides the parts it is written in. Read it
first when a change adds a module, a family of variants, a boundary or a dependency between parts,
then `dev` for the code. A project's own rules (its `AGENTS.md` or `CLAUDE.md`) come on top.

The examples use one running case: a `Store` over storage backends (`Postgres`, `Sqlite`,
`Memory`).

## Languages and frameworks

Before designing, read the file of each language the system is written in, and of each framework it
uses:

| Code                      | Read                                                         |
| ------------------------- | ------------------------------------------------------------ |
| Rust                      | `languages/rust.md`                                          |
| TypeScript, JavaScript    | `languages/typescript.md`                                    |
| React components or hooks | `frameworks/react.md`                                        |
| React Router (framework)  | `frameworks/react.md`, then `frameworks/react-router.md`     |
| React Native              | `frameworks/react.md`, then `frameworks/react-native.md`     |

## Principles

- **The design follows what varies.** What every variant has in the same shape is the abstraction;
  what differs is a type of its own per variant.
- **Each concern has one owner and one place.** A limit, a credential or a log line is applied in
  one spot, in the type that owns the resource it needs.
- **A new variant is a new module** (the open/closed principle): it implements the interface, and
  the shared code stays as it is.
- **The types carry the rules.** What belongs together is tied in the types, so a wrong
  combination is a compile error.
- **Every abstraction has a caller.** A method is on an interface because generic code calls it; a
  layer exists for what it adds.

## Variant families

The strategy pattern, also called policy-based design.

- A concept with several variants is an interface the variants implement, one type per variant in
  a module of its own, and a generic container over it: `Store<Postgres>`, `Store<Memory>`.
- The interface holds what every variant has in the same shape: its construction and the types
  tied to it, such as its config. Operations whose inputs differ per variant live on the variant's
  own type, each with the signature its variant needs.
- The types a variant brings with it are tied to the variant, so a variant's config only fits that
  variant.
- The container exists for what it adds: the infrastructure it builds and the behaviour that is the
  same for every variant.
- The container presents its variant's API as its own, so a `Store<Postgres>` is used as the
  Postgres store, with its variant's full, typed surface.

## Composition root and injection

- Shared infrastructure (a connection pool, a limiter, a cache, a runtime handle, a metrics sink)
  is built in one place: the container's constructor or the program's entry point. Its settings
  come from config.
- It reaches each part through that part's constructor (dependency injection).
- Construction that reads config, parses input or opens a connection is fallible, in the interface
  as well, so every variant can report why it failed.

## One choke point per resource

- Every operation on a resource goes through one method that applies the cross-cutting concerns:
  limits, credentials, logging, metrics, status checks, retries. It is the only place that sends,
  writes or calls out.
- What an operation needs to run (the connection, the limiter) belongs to the long-lived owner; the
  operation refers to its owner and asks it to run.
- A variant built on another goes through that variant's choke point, and inherits its concerns.

## Factories and builders

- An operation starts at a factory method on its owner, named for the operation (`select`,
  `insert`, `delete`), which returns a builder.
- The builder refers to its owner and holds the operation's own settings.
- Each setter takes the builder and returns it (a fluent interface). Invalid input is kept and
  reported by the terminal operation (deferred validation), so a chain always reads to its end.
- The terminal operation (`fetch`, `run`) finishes the operation and hands it to the owner's choke
  point. Decoding variants are built on it.
- Builders of sibling variants use one name for one setting.

## Reuse by composition

- A variant that is another one with more on top holds it: a `Cached` backend holds the backend it
  caches, and its operations wrap the inner one's (an adapter).
- Middleware wraps the interface it decorates and implements that same interface (the decorator
  pattern), so everything built for the inner part fits the outer one.

## Extension points of the ecosystem

- Where a library owns the call path (generated clients, a framework's router, a runtime), a part
  plugs in through the extension point the library offers: its service or middleware interface, its
  context, its hooks.
- A part's own API, where one is worth having, goes through that same extension point, so every
  path shares the same concerns.
- A variant takes the shape its ecosystem gives it; the family is alike wherever the shapes match.

## Module shape

- Every variant's module has the same files with the same roles, so a reader who knows one knows
  them all. The language's file names them.
- A module's entry point declares its parts and re-exports what callers reach: the variant and its
  config. Helpers and the choke point are private to the package.
- Dependencies point one way: each variant depends on the shared interface (and on the variant it
  builds on, if any), and the interface depends on no variant.

## Boundaries and errors

- Each foreign failure the system takes in (a transport error, a remote status, a decoding error)
  becomes a case of the module's error where it enters, with its data.
- A failure the remote side reports inside its reply (an error list, a status) is a case of its
  own, carrying the remote side's data.

## Naming the design

Name the pattern you mean when you ask for or explain a design:

| Term                                     | What it is                                                        |
| ---------------------------------------- | ----------------------------------------------------------------- |
| Strategy, policy-based design            | A generic container over an interface: `Store<Postgres>`          |
| Open/closed principle                    | A new variant is a new module; shared code stays as it is         |
| Interface segregation                    | The interface holds what every variant shares                     |
| Composition root                         | The one place infrastructure is built and wired                   |
| Dependency injection                     | Infrastructure passed in through the constructor                  |
| Cross-cutting concern                    | What every operation needs: limits, credentials, logging          |
| Choke point                              | The one method every operation passes through                     |
| Factory method                           | The owner's method that starts an operation: `store.select(…)`    |
| Builder, fluent interface                | Chained setters that take and return the operation                |
| Terminal operation                       | The call that ends the chain and runs it: `fetch()`               |
| Deferred validation                      | Bad input is kept and reported by the terminal operation          |
| Adapter                                  | One interface mapped onto another: a cache over a backend         |
| Decorator, middleware                    | A wrapper with the interface it wraps                             |
| Composition                              | Reuse by holding a part                                           |

## Review

A design is done when each answer is yes:

- Does adding a variant take a new module and, at most, a new re-export?
- Is every method of the interface called by generic code?
- Is each piece of infrastructure built once, at the composition root, from config?
- Does every operation pass the one choke point?
- Do builders refer to their owner and report bad input at the terminal operation?
- Does a part that builds on another hold it, and go through its choke point?
- Where a library owns the call path, does the part plug into its extension point?
- Does every variant's module have the same shape, with dependencies pointing one way?
- Does construction that reads config or opens a connection report why it failed?
