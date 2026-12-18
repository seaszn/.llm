# React Router (framework mode)

On top of `frameworks/react.md`.

## Layout

- The app directory holds `root.tsx`, `routes.ts`, the entries and the stylesheet; under it, `app/`
  holds the pages (`app/routes/`, file-based) and their components, and `core/` the app's machinery,
  one folder per concept (`core/theme`, `core/session`, `core/i18next`).
- A concept that has both sides splits them: `client/` (provider, hook) and `server/` (cookie,
  what loaders read), each with its `index` and `types`. Its resource route, if any, is its
  `route.ts`.
- `routes.ts` assembles the routes: the file-based ones under `app/routes` and each concept's
  `route.ts` by an explicit `route()`. It ends in `satisfies RouteConfig`.
- `root.tsx` exports `Layout`, the default `App` (an `<Outlet />`) and `ErrorBoundary`.

## Route modules

- A route exports the framework's functions by their names (`loader`, `action`, `meta`,
  `shouldRevalidate`) as function declarations, typed with the generated `Route.*Args` from
  `./+types/<route>`; `react-router typegen` runs before `tsc`.
- What a request needs comes from the router context (`context.get(sessionContext)`), never a
  module-level singleton.
- A loader returns an object of named fields: what the page shows, shaped for it.
- An action validates `request.formData()` with a schema (`zod`'s `safeParse`) before using it,
  and answers bad input with `throw data(…, { status: 400 })` or a `Response`; it never trusts a
  header such as `Referer` without parsing it.
- After a change, an action redirects (`redirect(to, { headers })`), setting cookies through the
  cookie's `serialize`.

## Cookies and sessions

- A cookie is a `createCookie` instance in the concept's `server/cookie.ts`, named for what it holds
  (`themeCookie`); its name on the wire is `__<app>_<thing>`.
- A page that must follow the server's state revalidates through `useRevalidator`, from a hook that
  listens for it (server-sent events), not by polling.
