# React

On top of `languages/typescript.md`. How a React app's parts connect, on the web or native.

## Data flow

- Data flows down through props and events flow up through callbacks.
- State lives in the lowest component that every reader of it shares. What the whole app reads is a
  context, with its provider near the root.

## Composition root

- The app's infrastructure (the API client, the query cache, the theme, the session) is created
  once at the root and handed down through providers.
- A component reaches it through the concept's `use<Thing>` hook.

## The data layer

- The data layer is the choke point: components call its hooks, the hooks call the client, and the
  client is the one place that talks to the network.
- A hook returns what the component shows, in the shape it shows it.

## Variants and composition

- A component's variants are `tv` variants, and its structure is composition: `children`, slots
  and `asChild`.
- A feature is a folder owning its components, hooks and types; another feature reaches it through
  its `index`.
