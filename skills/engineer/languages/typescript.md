# TypeScript

On top of `SKILL.md`. How its designs are written in TypeScript; `dev`'s `languages/typescript.md`
says how the code itself is written.

## Variant families

- The interface is an `interface` the variants' classes `implements`, and the container a class
  generic over it: `class Store<B extends Backend>`.
- The types a variant brings with it are generic parameters of the interface
  (`interface Backend<Config>`), read back through the variant where the container needs them.
- A variant is built by a `public static connect(config, pool)` on its class, the fallible
  construction `dev` describes; the container receives the class and calls it.

## Owners, choke points and builders

- The choke point is one method of the owner (`execute(query)`), and it is the only place that
  calls the transport.
- A builder holds its owner in a `readonly` field, and each setter returns `this`.
- Bad input is collected in the builder and thrown by the terminal operation, `run(): Promise<T>`.

## Middleware

- Middleware is a class that implements the interface it wraps and holds the inner implementation,
  applying its concern around the inner call.

## Module shape

- A family is a folder: its `index.ts` exports the container and the interface; each variant is a
  folder of the same files, with its own `index.ts` exporting the variant and its config.
