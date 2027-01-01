# Code map

What exists today. Read this first, then open only the files you need. Update it when a page is finished.

## Pages

| Page | Status | Files |
|---|---|---|
| S1 Sign in | Done | `frontend/src/pages/SignInPage.tsx`, `sign-in-text.ts` |
| P1 Home | Done | `frontend/src/pages/HomePage.tsx`, `home-text.ts` |
| P2 Doctors | Done | `frontend/src/pages/DoctorsPage.tsx`, `doctors-text.ts`. Decisions: `docs/pages/P2.md` |
| P3 Doctor profile | Done | `frontend/src/pages/DoctorProfilePage.tsx`, `doctor-profile-text.ts`. Decisions: `docs/pages/P3.md` |
| P4 Date and session | Done | `frontend/src/pages/BookingPage.tsx`, `booking-text.ts`. Decisions: `docs/pages/P4.md` |
| P5 Patient details | Next | No spec yet. Design: `P5-mobile` and `P5-desktop` in the design link in `docs/app-analysis.md`. Until then its route shows `SeatHeldPage.tsx`, `seat-held-text.ts` |

Not listed means not built. New routes go in `frontend/src/router.tsx`, inside `RequireSignIn` unless public.

## Frontend: `frontend/src/`

`components/app/`
- `PatientLayout`: menus around every patient page; uses `PatientHeader`, `PatientFooter`, `PatientBottomNav`, `patient-nav-text`; `actionBar` replaces the bottom menu on phones
- `PhoneHeader`: back link, app name and language on phones; used by P2 and P3
- `RequireSignIn`: route guard
- `AppButton` (also exports `appButtonSizes` for links), `AppInput`, `AppAutocomplete`, `AppSelect`, `AppSwitch`: our sized controls
- `DoctorCard`: one doctor in a list, links to P3; `showClinic` adds the clinic name; text in `doctor-card-text`
- P3's cards: `SeatsCard`, `TimingsCard`, `ClinicCard`, `ReviewsCard`, `BookToken`; `ProfileCard` is the box around them, and also exports `CardError`
- Booking pages: `BookingHeader` (back, step and title), `DayPicker`, `SessionPicker`, `TokenTicket`, `BookingSummary`, `HoldTimer` (shows the 10-minute countdown)
- `LoadingActionBar`: grey place of the phone action bar; used by P3 and the booking pages
- `NearYouToday`: P1's doctor list
- `MessageCard` (empty and error), `LoadingCards`: shown in place of a doctor list
- `SpecializationFilter`: choose one type of doctor; pills on phone, list with counts on desktop
- `AreaSearchForm`: area box and "use my location"; saves to the location store; used by P1 and P2; on P1 "See doctors" opens P2 and "Use my location" stays on P1; text in `area-search-text`
- `specializations`: icon, colour and name of each; also `specializationIds`
- `GoogleSignInButton`, `LogoutButton`, `LanguageButton`, `ThemeButton`, `TokenBird`, `ToothIcon`

`components/ui/` (shadcn, never edit): button, combobox, input-group, input, native-select, skeleton, switch, textarea

`api/`: `auth` (`useCurrentUser`, `useSignIn`, `useSignOut`), `doctors` (`useAreas`, `useDoctorsToday`, `useDoctorList`, `useDoctor`, `useDoctorAvailability`, `useDoctorFeedback`), `bookings` (`useCreateBooking`, `useBooking`)

`stores/`: `language-store` (en/te), `location-store` (area or coordinates, never both)

`lib/`: `api-client` (`apiGet`, `apiPost`, `ApiError`), `doctor-list-path` (builds and reads P2's URL filters), `is-failed`, `is-same-area`, `format-session` (times, days and weekdays in both languages), `availability` (next open session, today's sessions), `booking-choice` (P4's day and session in the URL), `use-hold-time-left` (counts down with the server's clock), `doctor-link-state` (what a card passes to P3), `get-initial`, `get-position`, `safe-next-path`, `query-client`, `env`

`index.css`: colours, sizes and `type-*` text classes. Each page keeps its English and Telugu words in `pages/<name>-text.ts`.

## Backend: `backend/src/`

- `app.ts`: registers the routes under `/api/v1`
- `modules/auth/`: `POST /auth/google`, `POST /auth/logout`, `GET /me`; `requireUser(req)` in `session.ts`
- `modules/doctors/`: `GET /areas`, `GET /doctors` (`area`, `lat`, `lng`, `spec`, `today`, `sort`, `page`, `limit`); for P3, in `doctor-profile.service.ts`: `GET /doctors/:id`, `/doctors/:id/availability` (`from`, `days`), `/doctors/:id/feedback` (`page`, `limit`)
- `modules/bookings/`: `POST /bookings` (holds a seat), `GET /bookings/:id`; `seats.ts` is the only place for seat counts, the 30-minute cut-off and the time estimate
- `modules/health/`: `GET /health`, `GET /health/live`
- `lib/`: `app-error` (`AppError`), `india-time` (`getIndiaNow`, `addDays`, `toIndiaDate`)
- `middleware/errors.ts`: turns errors into responses
- `db/schema.ts`: `users`, `loginSessions`, `clinics`, `doctors`, `sessions`, `feedback`, `bookings`; sample data in `db/seed.ts`

Types used by both sides: `shared/` (`api-error`, `auth`, `bookings`, `doctors`, `health`).
