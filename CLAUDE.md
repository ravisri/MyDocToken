# MyDocToken

## Where to look

- Start with `docs/code-map.md`: what is built and where. Open only the files the task needs; do not scan the whole app.
- Flow, routes, API and status models: `docs/app-analysis.md`. Grep for the page ID or heading and read only that part.
- One page's design and decisions: `docs/pages/<ID>.md`. To build a page, use the `build-page` skill.

## Frontend state management

Use Zustand for shared client state and TanStack Query for server data. Do not add Redux.

| Data | Where it lives |
|---|---|
| API data (doctors, availability, bookings, queue, `/me`) | TanStack Query |
| Doctor list filters (area, specialization, sort) | URL search params |
| Form input | React `useState` |
| Shared UI state (chosen area, active role/clinic) | Zustand |
| Theme | Existing `ThemeProvider` |

Rules:

- Never copy API data into Zustand. A second copy goes stale and can show wrong values, such as "seats left".
- Calculate the 10-minute hold timer from the server's `holdExpiresAt` and `serverNow`. Never keep the countdown in a store; it is lost on refresh.
- Never put the login token in a store or in `localStorage`. Sign-in uses an httpOnly cookie.
- Use the role in the frontend only to decide what to show. The server must check permission on every request.

## shadcn/ui

- Never edit files in `frontend/src/components/ui/`. Add new ones only with `npx shadcn add`.
- Put design changes in our own components in `frontend/src/components/app/`, which wrap the shadcn component and pass `className`.
- Set control heights with `h-(--control)`, not `h-control`. The class merger does not recognise `h-control`, so shadcn's own height would stay.

## How we build

Build one page at a time, backend and frontend together. Explain the code after each step and wait for the user before starting the next page.

Do not create temporary pages for steps that are not built. Show the state in a shared component, and extend existing files instead of replacing them.

## Settings

- Never write a service address, secret or hosting provider name in code. Add a setting instead.
- Read backend settings only through `backend/src/config/env.ts`, and the API address only through `frontend/src/lib/env.ts`.
- When adding a setting, also add it to `.env.example` and `docs/deployment.md`.
- The database must work on any PostgreSQL provider. Do not add provider-specific packages.
