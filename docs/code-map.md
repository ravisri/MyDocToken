# Code map

What exists today. Read this first, then open only the files you need. Update it when a page is finished.

## Pages

| Page | Status | Files |
|---|---|---|
| S1 Sign in | Done | `frontend/src/pages/SignInPage.tsx`, `sign-in-text.ts` |
| P1 Home | Done | `frontend/src/pages/HomePage.tsx`, `home-text.ts` |
| P2 Doctors | Next | Spec: `docs/pages/P2.md` |

Not listed means not built. New routes go in `frontend/src/router.tsx`, inside `RequireSignIn` unless public.

## Frontend: `frontend/src/`

`components/app/`
- `PatientLayout`: menus around every patient page; uses `PatientHeader`, `PatientFooter`, `PatientBottomNav`, `patient-nav-text`
- `RequireSignIn`: route guard
- `AppButton` (also exports `appButtonSizes` for links), `AppInput`, `AppAutocomplete`: our sized controls
- `DoctorCard`: one doctor in a list, links to P3; text in `doctor-card-text`
- `NearYouToday`: P1's doctor list with its loading, empty and error cards
- `AreaSearchForm`: area box and "use my location"; saves to the location store
- `specializations`: icon, colour and name of each; also `specializationIds`
- `GoogleSignInButton`, `LogoutButton`, `LanguageButton`, `ThemeButton`, `TokenBird`, `ToothIcon`

`components/ui/` (shadcn, never edit): button, combobox, input-group, input, skeleton, textarea

`api/`: `auth` (`useCurrentUser`, `useSignIn`, `useSignOut`), `doctors` (`useAreas`, `useDoctorsToday`)

`stores/`: `language-store` (en/te), `location-store` (area or coordinates, never both)

`lib/`: `api-client` (`apiGet`, `apiPost`, `ApiError`), `doctor-list-path` (P2 address), `format-session` (times and days in both languages), `get-position`, `safe-next-path`, `query-client`, `env`

`index.css`: colours, sizes and `type-*` text classes. Each page keeps its English and Telugu words in `pages/<name>-text.ts`.

## Backend: `backend/src/`

- `app.ts`: registers the routes under `/api/v1`
- `modules/auth/`: `POST /auth/google`, `POST /auth/logout`, `GET /me`; `requireUser(req)` in `session.ts`
- `modules/doctors/`: `GET /areas`, `GET /doctors` (`area`, `lat`, `lng`, `today`, `limit`)
- `modules/health/`: `GET /health`, `GET /health/live`
- `lib/`: `app-error` (`AppError`), `india-time` (`getIndiaNow`, `addDays`)
- `middleware/errors.ts`: turns errors into responses
- `db/schema.ts`: `users`, `loginSessions`, `clinics`, `doctors`, `sessions`; sample data in `db/seed.ts`

Types used by both sides: `shared/` (`api-error`, `auth`, `doctors`, `health`).
