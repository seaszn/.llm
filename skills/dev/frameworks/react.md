# React

On top of `languages/typescript.md`. What any React code follows, on the web or native.

## Components

- A component is named for what it is (`Button`), one per file.
- Its props are an exported `<Name>Props` interface, extending the element's
  (`ComponentProps<"button">`) and its variants' (`VariantProps<typeof Button.variant>`). They are
  destructured in the signature with their defaults in place (`asChild = false`), and the rest is
  spread onto the element.
- What belongs to a component hangs off it as a static (`Button.variant = tv({ … })`), not a loose
  export beside it.
- A component renders; the work it needs is done by the domain types and the framework's data
  functions, not in the component body.
- Common components (buttons, inputs, dialogs) live together in `components/common/`; a component
  with parts of its own is a folder like any concept (`data-chart/index.ts`, `data-chart/hooks/`).

## Hooks and context

- A hook `use<Thing>` lives in the concept's `hook.ts` (or `hooks/`).
- An effect lists every value it reads and returns its cleanup (`return () => events.close()`).
- A value read outside render (in a handler or a guard) is a `ref`, not state.
- A context, `createContext<Thing>(…)`, has a `<Thing>Provider` component and a `use<Thing>` hook
  beside it in the concept's `index`; its type in `types.ts`.

## Styling

- Tailwind classes, merged with the project's `cn`. Variants are `tailwind-variants`' `tv`.
- Design values (colours, z-indices, radii) are the CSS variables the root stylesheet defines.
