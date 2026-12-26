# React Native

On top of `frameworks/react.md`. What differs from React on the web.

## Components

- Built from the platform's primitives (`View`, `Text`, `Pressable`), never DOM elements. Text is
  always inside a `Text`.
- Props extend the primitive's (`ComponentProps<typeof Pressable>`), as on the web they extend the
  element's.

## Styling

- Styles are one module-level `StyleSheet.create` constant per component file, below the component;
  no inline style objects. Design values are the theme's, never literals.

## Screens

- A screen is a route of the project's navigator; what it loads comes through the data layer's
  hooks, not a fetch in the component.
