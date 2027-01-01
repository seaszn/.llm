# React Router (framework mode)

On top of `frameworks/react.md`.

## Boundaries

- The route module is the boundary between server and page: its `loader` is where data enters, its
  `action` where a change leaves, and the component renders what the loader shaped.
- An action is the choke point of a mutation: it validates the form, makes the change through the
  domain type and redirects.
- A concept's `server/` side is imported by route modules and other server code; its `client/`
  side by components. Each side has its own `index`.

## Composition root

- Request-wide infrastructure (the session, the database handle, the API client) is created in the
  server entry or a route middleware and set on the router context; loaders and actions read it
  with `context.get(…)`.
- A concern every route of a branch needs (authentication, locale, session) is a middleware on that
  branch's layout route, and the routes under it inherit it.
