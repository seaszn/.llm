# React Native

On top of `frameworks/react.md`. What differs from React on the web.

## Components

- Built from the platform's primitives (`View`, `Text`, `Pressable`), never DOM elements. Text is
  always inside a `Text`.
- Props extend the primitive's (`ComponentProps<typeof Pressable>`), as on the web they extend the
  element's.
- What differs per platform is a file per platform (`button.ios.tsx`, `button.android.tsx`) when the
  component differs, and a `Platform.select` when a value does; never `Platform.OS` checks spread
  through a body.

## Styling

- Styles are one module-level `StyleSheet.create` constant per component file, below the component;
  no inline style objects. Design values are the theme's, never literals.

## Lists and screens

- A list of unknown length is a `FlatList` (or the project's virtualized list) with a stable
  `keyExtractor`, never a `map` inside a `ScrollView`.
- A screen is a route of the project's navigator; what it loads comes through the data layer's
  hooks, not a fetch in the component.
