# Rust

On top of `SKILL.md`. How its designs are written in Rust; `dev`'s `languages/rust.md` says how the
code itself is written.

## Variant families

- The interface is a trait, and the container a struct generic over it, bounded in a `where`
  clause:

  ```rust
  pub trait Backend: Sized {
      type Config;

      fn connect(config: Self::Config, pool: Arc<Pool>) -> Result<Self, Error>;
  }

  pub struct Store<B>
  where
      B: Backend,
  {
      backend: B,
  }
  ```

- A type each implementor has exactly one of is an associated type (`type Config`). A type an
  implementor works with in many forms is a generic parameter of the trait (`From<T>`,
  `Service<Request>`).
- A trait whose methods return `Self` by value, or in a `Result`, is bounded by `Sized`.
- Dispatch is static: a generic parameter, monomorphized into one copy per variant. A variant
  chosen at runtime, or a collection of several, is `Box<dyn Trait>` or `&dyn Trait`, with a trait
  that is dyn-compatible: methods without generic parameters, `Self` behind a reference.
- The container implements `Deref<Target = B>`, so the variant's API is the container's own. The
  container's own methods carry names its variants leave free, since a method of the container
  comes first.

## Owners, choke points and builders

- The choke point is a `pub(crate)` method of the owner that takes the finished operation:
  `pub(crate) async fn execute(&self, query: Query) -> Result<Rows, Error>`.
- A builder borrows its owner with a lifetime: `pub struct Select<'a> { store: &'a Postgres, … }`.
- A setter is `fn filter(mut self, …) -> Self`. Where it wraps a library's setter, it takes the
  same bounds as the library's, so it accepts what the library accepts.
- A deferred error lives in the library's builder where that keeps one; otherwise the builder keeps
  `Result<State, Error>` and the setters chain with `and_then`.
- The terminal operation is `async fn run(self)`; a decoding one is generic over the result,
  `fetch::<T>()`, bounded by the decoder's trait (`T: DeserializeOwned`).

## Middleware

- Middleware implements the trait it wraps, over the inner type's input, with the inner type's
  output and error: `std::io::Write` around a writer, `Iterator` around an iterator, the async
  ecosystem's `tower::Service` around a service.
- An async wrapper returns a boxed future (`Pin<Box<dyn Future<Output = …> + Send>>`) that awaits
  its concern and then the inner call.

## Module shape

- A family is a folder: its `mod.rs` declares the trait's module, the container's and each
  variant's, and re-exports the container, the trait and every variant with its config.
- A variant is a folder of the same files each: its `mod.rs` declares them and re-exports the
  variant and its config; the variant, its config and its trait impl sit in a file named for the
  variant's role in the family (the trait's name in lower case); each builder has a file of its own.
- A builder is re-exported `pub(crate)` when callers reach it through its factory alone, and `pub`
  when they name it in their own signatures.

## Errors

- The crate has one `Error` enum at its root; each foreign error is a `#[from]` case named for its
  source, so `?` converts it where it enters.
- A failure the remote side reports in its reply is a case with the remote side's data.

## Dependencies

- A dependency comes in with the features the crate uses, `default-features = false` where its
  defaults bring more.
- What only the tests need (a server to call, fixtures) is a dev-dependency.
