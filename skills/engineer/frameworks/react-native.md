# React Native

On top of `frameworks/react.md`. What a native app's design adds.

## Platforms as variants

- A part that differs per platform is a variant family: one interface, one file per platform
  (`storage.ios.ts`, `storage.android.ts`), and callers import the neutral name (`storage`).
- A value that differs per platform is `Platform.select({ ios, android })`, at the one place it is
  defined.

## Native capabilities

- A native capability (camera, storage, notifications) sits behind a typed module of the app, and
  screens reach it through that module's hooks.

## Navigation

- The navigator is the app's route registry: each screen is registered there, and deep links
  resolve through it.
