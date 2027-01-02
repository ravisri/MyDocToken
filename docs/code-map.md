# Code map

What exists today. Read this first, then open only the files you need. Update it when a page is finished.

## Pages

| Page | Status | Files |
|---|---|---|
| S1 Sign in | Done | `frontend/src/pages/SignInPage.tsx`, `sign-in-text.ts` |
| P1 Home | Done | `frontend/src/pages/HomePage.tsx`, `home-text.ts`. With a booking it shows `TokenToday`: see `docs/pages/P9.md` |
| P2 Doctors | Done | `frontend/src/pages/DoctorsPage.tsx`, `doctors-text.ts`. Decisions: `docs/pages/P2.md` |
| P3 Doctor profile | Done | `frontend/src/pages/DoctorProfilePage.tsx`, `doctor-profile-text.ts`. Decisions: `docs/pages/P3.md` |
| P4 Date and session | Done | `frontend/src/pages/BookingPage.tsx`, `booking-text.ts`. Decisions: `docs/pages/P4.md` |
| P5 Patient details | Done | `frontend/src/pages/PatientDetailsPage.tsx`, `patient-details-text.ts`. Decisions: `docs/pages/P5.md` |
| P6 Pay by UPI | Done, off by default | `frontend/src/pages/PaymentPage.tsx`, `payment-text.ts`. Needs `UPI_BOOKING_ENABLED`. Decisions: `docs/pages/P6.md` |
| P7 Send proof | Done, off by default | `frontend/src/pages/PaymentProofPage.tsx`, `payment-proof-text.ts`. Needs `UPI_BOOKING_ENABLED`. Decisions: `docs/pages/P7.md` |
| P8 Payment status | Done, off by default | `frontend/src/pages/PaymentStatusPage.tsx`, `payment-status-text.ts`. Needs `UPI_BOOKING_ENABLED`. Decisions: `docs/pages/P8.md` |
| R1 Today's queue | Done | `frontend/src/pages/TodayQueuePage.tsx`, `today-queue-text.ts`. Staff start here. Decisions: `docs/pages/R1.md` |
| R2 Add walk-in | Done | `frontend/src/pages/WalkInPage.tsx`, `walk-in-text.ts`. Decisions: `docs/pages/R2.md` |
| R3 Payment checks | Done | `frontend/src/pages/PaymentChecksPage.tsx`, `payment-checks-text.ts`. The first staff page. Decisions: `docs/pages/R3.md` |
| R4 Booking details | Done | `frontend/src/pages/BookingDetailsPage.tsx`, `booking-details-text.ts`. Opens from the names on R1. Decisions: `docs/pages/R4.md` |
| D1 Doctor's queue | Done | `frontend/src/pages/DoctorQueuePage.tsx`, `doctor-queue-text.ts`. Doctors start here. Decisions: `docs/pages/D1.md` |
| D2 Visit record | Done | `frontend/src/pages/VisitRecordPage.tsx`, `visit-record-text.ts`. Opens from D1. Decisions: `docs/pages/D2.md` |
| P9 Token | Done | `frontend/src/pages/TokenPage.tsx`, `token-text.ts`. Decisions: `docs/pages/P9.md` |
| P10 Live queue | Done | `frontend/src/pages/LiveQueuePage.tsx`, `live-queue-text.ts`. Opens from P9 and Home on the day. Decisions: `docs/pages/P10.md` |
| O1 Start your clinic | Done | `frontend/src/pages/StartClinicPage.tsx`, `start-clinic-text.ts`. Opens from Home and the footer, through O3. Saves a draft only. Decisions: `docs/pages/O1.md` |
| O2 Complete your profile | Done | `frontend/src/pages/CompleteProfilePage.tsx`, `complete-profile-text.ts`. Opens after O1. Sends the draft for checking. Decisions: `docs/pages/O2.md` |
| O3 Verification status | Done | `frontend/src/pages/ClinicStatusPage.tsx`, `clinic-status-text.ts`. Home and the footer link here; it sends people to O1 or O2 when needed. Decisions: `docs/pages/O3.md` |
| A2 Clinics | Done | `frontend/src/pages/AdminClinicsPage.tsx`, `admin-clinics-text.ts`. Our super admins start here. Decisions: `docs/pages/A2.md` |
| A3 Clinic review | Done | `frontend/src/pages/ClinicReviewPage.tsx`, `clinic-review-text.ts`. Opens from A2. Decisions: `docs/pages/A3.md` |

Not listed means not built. New routes go in `frontend/src/router.tsx`, inside `RequireSignIn` unless public, staff pages also inside `RequireStaff`, and admin pages inside `RequireAdmin`.

## Frontend: `frontend/src/`

`components/app/`
- `PatientLayout`: menus around every patient page; uses `PatientHeader`, `PatientFooter`, `PatientBottomNav`, `patient-nav-text`; `actionBar` replaces the bottom menu on phones
- `PhoneHeader`: back link, app name and language on phones; used by P2 and P3
- `RequireSignIn`: route guard; also replaces a page from before the last sign-in with the user's first page
- `RequireStaff`: route guard for clinic staff; the page gets its clinic with `useStaffClinic`
- `RequireAdmin`: route guard for our super admins
- `StaffLayout`: menus around every staff and admin page (leave out `clinic` on admin pages) (dark side menu; on phones a dark top area and `StaffBottomNav`); pass `page`, `counts`, and the main button as `actionBar` for phones and `titleAction` for desktop; `back` adds a back link on phones, and with `desktopLabel` also on desktop. Menu items in `reception-nav`, `doctor-nav` and `admin-nav` (`getStaffNav` chooses by page), text in `staff-nav-text`
- `StaffAccountMenu`: on phones, the initial that opens name, role and settings; its `StaffAccount` is also in the side menu
- R3's parts: `PaymentCheckList` (with search), `PaymentCheckCard`, `PaymentScreenshot`, `RejectReasons`, `UndoBanner` ("Undo" for 10 seconds)
- A2's parts: `AdminClinicList` (cards, below 1280px), `AdminClinicTable` (from 1280px)
- A3's parts: `ReviewSection` (numbered card with its check), `CertificateView`, `ReviewDecision` (progress and buttons), `ReviewReasons`, `ReviewResult` (also `UndoDecision`)
- `ClinicTimings`: days and hours of a clinic; used by A3 and `ClinicSummary`
- `FilterPills`: pills to show a part of a list, with optional counts; used by A2 and `QueueFilter`
- D1's parts: `CurrentPatientCard`, `CallActions` (next, complete, skip, emergency), `EmergencyPicker`, `WaitingCard` (also `SkippedCard` and `NotArrivedCard`)
- D2's parts: `VisitForm` (weight, BP, notes), `QuickNotes`, `VisitActions` (save, save and call), `VisitSummary` (read-only), `PastVisits`, `VisitSaved` (bird after the call)
- R1's parts: `CurrentTokenCard`, `QueueFilter`, `QueueList` (cards, below 1280px), `QueueTable` (from 1280px), `QueueActions` (buttons of one patient), `QueueChips` (`QueueStatusChip`, `FeeDueChip`, R4's `BookingChip`, and D1's `CallChip`), `PatientLink` (a name that opens R4)
- R4's parts: `FeeCard` (due or paid), `ClinicPatientCard`, `BookingHistory`, `ChangeBookingCard` (edit, move or cancel), `EditPatientForm`, `MoveBookingForm` (uses P4's pickers)
- R2's parts: `WalkInForm`, `PatientFields` (phone, name and age; also used by R4), `PhoneInput` (only digits, adds the space while typing), `KnownPatients` (came before with this number), `PaymentPicker` (cash, UPI, later; R4 shows the first two), `TokensLeft`, `WalkInToken` (the given token, with "Undo")
- O1's parts: `StartClinicForm`, `ClinicLocation` (position, drawn map and map link; also on O2), `ClinicSaved` (card in place of the form; also on O2); `ClinicSetupHeader` (steps, status, title and bird) is also for O2 and O3
- O3's parts: `ClinicSummary` ("Your clinic" with its details), `ClinicLive` (link for patients and today's queue), `ClinicStatusChip` (also on A2 and A3) and `ClinicName` (both also in O2's `ClinicProgress`)
- O2's parts: `ClinicProgress` ("Your clinic" and the progress), `ProfileSection` (numbered card; also `ReadyChip`), `DoctorDetailsSection`, `TimingsSection`, `PaymentSection`, `CertificatePicker` (uploads at once), `WeekdayPicker`, `SessionTimes` (one usual morning or evening), `NumberStepper`, `PaymentModePicker`
- `FileBox`: large box to choose a file; used by `ScreenshotPicker` and `CertificatePicker`
- `ChoicePicker`: a question with a few answers side by side, each with an icon; used by O1 and `PaymentPicker`
- `AppButton` (also exports `appButtonSizes` for links), `AppInput`, `AppAutocomplete`, `AppSelect`, `AppSwitch`, `AppTextarea`: our sized controls
- `FormField`: label, optional hint beside it, input, error message and optional note below, connected for screen readers
- `FieldErrorText`: icon and words of a field's problem; used by `FormField` and `FileBox`
- `DoctorCard`: one doctor in a list, links to P3; `showClinic` adds the clinic name; text in `doctor-card-text`
- P3's cards: `SeatsCard`, `TimingsCard`, `ClinicCard`, `ReviewsCard`, `BookToken`; `ProfileCard` is the box around them, and also exports `CardError`
- Booking pages: `BookingHeader` (back, step and title), `DayPicker`, `SessionPicker`, `TokenTicket`, `BookingSummary`, `HoldTimer` (shows the 10-minute countdown), `MoreTimeButton` ("I need more time"; words in `hold-text`), `BookingTicket` (token of a saved booking), `BookingMessage` (whole page for loading, released, cancelled, not found or failed; text in `booking-message-text`)
- P5's form: `PersonPicker`, `ProblemPicker`
- P6's parts: `UpiPayment` (payment card), `UpiQrCode`, `CopyButton`
- P7's parts: `PaymentProofForm` (UTR and screenshot, without the timer), `UtrInput` (groups of four digits), `UtrExample`, `ScreenshotPicker`, `SeatSafeCard`
- P8's parts: `StatusChip` (Pending, Rejected, Expired), `SentPayment`, `CallClinicCard`
- `StepList`: steps joined by a line, with optional longer text; used by P6, P8, P9, R4, D2 and O3
- `DetailRows`: labels with values; used by `BookingDetails`, `BookingSummary`, `SentPayment`, `ClinicPatientCard`, `VisitSummary`, `ClinicSummary` and A3
- P10's parts: `QueueTicket` (token, numbers, refresh), `QueueLine` (circles), `QueueAdvice` (what to do, and the alert), `ClinicContactCard` (directions and call)
- `TokenStub`: the yellow part of the ticket; used by P9 and P10
- P9's parts: `LeaveHomeCard` (link to P10), `TokenReceipt` (large ticket), `NextSteps`, `BookingDetails` (rows, Save and Share)
- `DirectionsLink`: opens the clinic in a map; used by P3, P9 and P10; text in `directions-link-text`
- `LoadingActionBar`: grey place of the phone action bar; used by P3 and the booking pages
- `NearYouToday`: P1's doctor list
- `TokenToday`: P1's ticket with the next booking (live numbers on the day), and links to the others
- `PaymentToday`: P1's card for a UPI payment without a token yet, links to P8
- `MessageCard` (empty and error), `LoadingCards`: shown in place of a doctor list
- `SpecializationFilter`: choose one type of doctor; pills on phone, list with counts on desktop
- `AreaSearchForm`: area box and "use my location"; saves to the location store; used by P1 and P2; on P1 "See doctors" opens P2 and "Use my location" stays on P1; text in `area-search-text`
- `specializations`: icon, colour and name of each; also `specializationIds`
- `SampleSignIn`: development only, signs in as a sample person of each role; see "Sample accounts" in `docs/deployment.md`
- `GoogleSignInButton`, `LogoutButton`, `LanguageButton`, `ThemeButton`, `TokenBird`, `ToothIcon`

`components/ui/` (shadcn, never edit): button, combobox, input-group, input, native-select, skeleton, switch, textarea

`api/`: `auth` (`useCurrentUser`, `useSignIn`, `useSampleAccounts`, `useSampleSignIn`, `useSignOut`), `doctors` (`useAreas`, `useDoctorsToday`, `useDoctorList`, `useDoctor`, `useDoctorAvailability`, `useDoctorFeedback`, `findAreaNear` for O1), `bookings` (`useCreateBooking`, `useBooking`, `useUpcomingBookings`, `useSavePatient`, `useExtendHold`, `useSendPaymentProof`), `live-queue` (`useLiveQueue`, for P10, P9 and Home), `clinic-draft` (`useClinicDraft`, `useSaveClinicDraft`, `useSaveClinicProfile`, `useUploadCertificate`, `useSendClinic`), `family` (`useFamily`), `payment-checks` (`usePaymentChecks`, `useReviewPayment`, `useUndoReview`, `getScreenshotUrl`), `queue` (`useClinicQueue`, `useChangeQueue`), `doctor-queue` (`useDoctorQueue`, `useCallPatient`), `visits` (`useVisit`, `useSaveVisit`), `clinic-bookings` (`useClinicBooking`, `useChangeBooking`), `walk-ins` (`useWalkInSessions`, `useKnownPatients`, `useAddWalkIn`, `useUndoWalkIn`), `admin-clinics` (`useAdminClinics`, `useAdminClinic`, `useDecideClinic`, `useUndoDecision`, `useCheckAgain`, `getCertificateUrl`)

`stores/`: `language-store` (en/te), `location-store` (area or coordinates, never both), `payment-store` (booking whose UPI app was opened, for this browser tab)

`lib/`: `api-client` (`apiGet`, `apiPost`, `apiPostForm`, `apiPut`, `toApiUrl` for images, `ApiError`), `staff-clinic` (where the user works, and with which role; paths of R1, R2, R3 and D1; `findWorkplace` says where staff start, `getStartPath` where anyone starts; `toSessionPage` opens one with a session, `toBookingPage` opens R4, `toVisitPage` D2), `queue-filter` (R1's filter and search), `admin` (paths of A2 and A3), `clinic-filter` (A2's filter, search and days waiting), `council-link` (where A3 looks up a doctor), `clinic-details` (A2's place, doctors and date in words), `format-token` (-1 is shown as "E1"; use it wherever staff see a token), `format-problems`, `get-queue-name` (D1's name of a patient, or "New patient"), `doctor-list-path` (builds and reads P2's URL filters), `is-failed`, `is-same-area`, `format-session` (times, days and weekdays in both languages), `availability` (next open session, today's sessions), `booking-choice` (P4's day and session in the URL; `toSessionPath` goes back to it), `booking-rows` (date, session and fee for `BookingSummary`; `formatFee`, `formatSession`), `phone` (clean, check and show mobile numbers), `age` (check a typed age), `patient-errors` (checks phone, name and age on R2 and R4), `visit-errors` (checks and converts what is typed on D2), `quick-notes` (adds and removes a sentence), `use-unsaved-warning` (asks before leaving a page with unsaved changes), `use-hold-time-left` (counts down with the server's clock), `use-hold` (that countdown with "I need more time"; use this one on booking pages), `utr` (clean and show UTR numbers), `payment-status` (which bookings belong on P8, and who can send a proof again), `upi-link` (opens a UPI app with the amount filled in), `doctor-link-state` (what a card passes to P3), `get-initial`, `get-first-name`, `token-details` (words on P9's ticket, picture and message), `token-image` (saves the PNG), `share-booking`, `visit-stage` (before, during or after the visit, by the server's clock), `queue-stage` (what the patient should do now, `hasLiveQueue`, path of P10), `queue-advice` (its words, also on P9, Home and in the alert), `queue-alert` (sound, vibration and notification while P10 is open), `get-position` (rounded for patients, `isExact` for a clinic), `clinic-setup` (paths of O1, O2 and O3; checks and cleans the draft), `clinic-profile` (O2's new form, times and tokens; where to correct a problem), `safe-next-path`, `page-owner` (who opened each page in the tab's history, and in which sign-in), `query-client`, `env`

`index.css`: colours, sizes and `type-*` text classes. Each page keeps its English and Telugu words in `pages/<name>-text.ts`.

## Backend: `backend/src/`

- `app.ts`: registers the routes under `/api/v1`
- `modules/auth/`: `POST /auth/google`, `POST /auth/logout`, `GET /me`; `requireUser(req)` in `session.ts`; development only: `GET /auth/sample-accounts`, `POST /auth/sample`, with the people in `sample-accounts.ts`
- `modules/doctors/`: `GET /areas`, `GET /doctors` (`area`, `lat`, `lng`, `spec`, `today`, `sort`, `page`, `limit`); for P3, in `doctor-profile.service.ts`: `GET /doctors/:id`, `/doctors/:id/availability` (`from`, `days`), `/doctors/:id/feedback` (`page`, `limit`)
- `modules/bookings/`: `POST /bookings` (holds a seat), `GET /bookings?tab=upcoming` (confirmed, and payments without a token; from today on), `GET /bookings/:id`, `PUT /bookings/:id/patient` (confirms, or keeps the hold for UPI), `POST /bookings/:id/extend`; `online-booking.ts` decides if a clinic can be booked online; `seats.ts` is the only place for seat counts, the 30-minute cut-off and the time estimate; `same-patient.ts` stops a second token for the same person; `move-booking.ts` gives a booking the next token of another session
- `modules/clinics/`: `requireClinicRole(req, clinicId, roles)` in `clinic-members.ts`, for every route under `/clinics/:clinicId`; `requireDoctor(req, clinicId)` for D1 and D2, also for an owner who is the doctor
- `modules/schedules/make-sessions.ts`: adds the coming sessions from `schedules`, at start, every hour and when a clinic is verified
- `modules/payments/`, for R3 in `payment-checks.service.ts`: `/clinics/:clinicId/payment-proofs`, and there `/:proofId/screenshot`, `/approve`, `/reject`, `/undo`
- `modules/payments/`, for patients: `POST /bookings/:id/payment-proof` (first, second and late proofs; gives a late one a seat if one is free); `screenshot-image.ts` turns pictures into WebP; `screenshot-store.ts` is the only place that saves and reads them, in the database or an image service
- `modules/queue/`, for R1: `GET /clinics/:clinicId/queue` (`sessionId`), and `/clinics/:clinicId/bookings/:bookingId/check-in`, `/no-show`, `/return`, `/undo-queue`; `queue-order.ts` is the only place for the order in which patients are called
- `modules/live-queue/`, for P10: `GET /bookings/:id/queue`, only for the patient who booked
- `modules/doctor-queue/`, for D1: `GET /clinics/:clinicId/doctor-queue` (`sessionId`), and `/clinics/:clinicId/sessions/:sessionId/next`, `/complete`, `/skip`, `/emergency`, `/undo-call`; only for the doctor linked with `doctors.user_id`
- `modules/visits/`, for D2: `GET` and `PUT /clinics/:clinicId/visits/:bookingId`, only for the doctor of the session; `past-visits.ts` is the only place that finds earlier visits of a patient, also for D1
- `modules/walk-ins/`, for R2: `GET` and `POST` under `/clinics/:clinicId`: `/walk-ins/sessions`, `/patients` (`phone`), `/walk-ins`, `/walk-ins/:bookingId/undo`
- `modules/clinic-bookings/`, for R4: `GET /clinics/:clinicId/bookings/:bookingId`, and there `/mark-paid`, `/patient` (PUT), `/move`, `/cancel`, `/undo`
- `modules/family/`: `GET /me/family`; `saveFamilyMember` is used when a booking is confirmed
- `modules/clinic-drafts/`, for O1, O2 and O3: `GET` and `PUT /me/clinic-draft`, and there `/profile` (PUT), `/certificate`, `/send`; one draft per user, which stays after A3 makes it a clinic. `certificate-file.ts` decides if a file is a PDF or a picture
- `modules/admin/`, for A2: `GET /admin/clinics`; for A3, in `clinic-review.service.ts`: `/admin/clinics/:clinicId`, and there `/certificate`, `/verify`, `/send-back`, `/block`, `/undo`, `/check-again`; `requireAdmin(req)` in `require-admin.ts`, for every route under `/admin`
- `modules/health/`: `GET /health`, `GET /health/live`
- `lib/`: `app-error` (`AppError`), `india-time` (`getIndiaNow`, `addDays`, `toIndiaDate`), `undo` (`canStillUndo`), `patient-fields` (checks name, age and phone)
- `middleware/errors.ts`: turns errors into responses
- `db/add-staff.ts`: `npm run staff:add` gives someone a role at a clinic, and links a doctor to their account
- `db/set-admin.ts`: `npm run admin:add` makes someone a super admin, or takes it away
- `db/schema.ts`: `users` (with `is_admin`), `loginSessions`, `clinics`, `clinicDrafts` (O1 and O2), `clinicCertificates`, `clinicReviews` (what our admins decided), `clinicMembers`, `doctors`, `schedules` (their usual week), `sessions`, `feedback`, `familyMembers`, `bookings`, `bookingEvents` (what staff did, by `kind`), `visits` (the doctor's record of a booking), `paymentProofs`, `paymentScreenshots`; sample data in `db/seed.ts`, its people in `db/sample-queue.ts`
- `db/demo-queue.ts`: `npm run db:demo-queue` puts today's queue of the sample doctor back to the start, to show D1 and D2

Types used by both sides: `shared/` (`admin-clinics`, `api-error`, `auth`, `bookings`, `clinic-bookings`, `clinic-draft`, `clinic-profile` (also checks what O2 misses), `clinic-review`, `doctor-queue`, `doctors`, `family`, `health`, `live-queue`, `payment-checks`, `queue`, `undo`, `visits`, `walk-ins`).
