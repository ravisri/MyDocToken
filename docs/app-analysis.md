# MyDocToken: flow, routes and API analysis

## Context

The design has 44 pages (16 patient, 6 reception, 3 doctor, 9 owner, 6 admin, 4 shared), each for phone and desktop.

This document covers the application flow, routing and API. For what is built so far, see `docs/code-map.md`. First build target: **Batch 1, book a token**.

Design: https://claude.ai/code/artifact/e27d3b0a-8857-425f-9196-789e3c662a92

Routes, API paths and status names below are proposals. The behaviour comes from the mockups.

---

## 1. Application flow

```
Patient   S1 Sign in > P1 Home > P2 Doctors > P3 Profile > P4 Date/session
          > [seat held 10 min] > P5 Patient details
              |- pay at clinic -------------------------> P9 Token
              '- UPI: P6 Pay > P7 Proof > P8 Status ----> P9 Token
                                  ^          |
                                  '- rejected (1 retry)
          P9 > P10 Live queue > visit > P14 Feedback
          P11 My bookings > P12 Move (free) or Cancel > P13 Refund

Reception R3 approves/rejects UPI proof | R1 check-in, R2 walk-in, R4 booking
          R5 sends refunds | R6 closes a session, patients pick new date or refund
Doctor    D1 Next / Skip / Emergency / Complete > D2 Visit record | D3 Feedback
Owner     O1 > O2 > O3 (verification) > O4 home, O5-O9 manage
Admin     A2/A3 verify clinics | A4 approve UPI changes | A5/A6 complaints
```

### Status models (settle these before coding)

**Booking:**

| From | Event | To |
|---|---|---|
| (new) | Continue on P4 | `HELD` (token number assigned, 10 min) |
| `HELD` | P5 submitted, clinic takes cash | `CONFIRMED` |
| `HELD` | P7 proof sent (UPI) | `PAYMENT_PENDING` (timer stops) |
| `HELD` | 10 min pass | `EXPIRED` |
| `PAYMENT_PENDING` | R3 approve | `CONFIRMED` |
| `PAYMENT_PENDING` | R3 reject, 1st time | `PAYMENT_REJECTED` (seat kept for 30 minutes, one retry) |
| `PAYMENT_REJECTED` | 30 min pass, or the session starts | `RELEASED` |
| `PAYMENT_PENDING` | R3 reject, 2nd time | `RELEASED` |
| `EXPIRED` | "I have already paid" proof | `PAYMENT_PENDING` if a seat is free, else stays `EXPIRED` with the proof: a refund is due |
| `CONFIRMED` | cancel / doctor completes | `CANCELLED` / `COMPLETED` |

**Queue (confirmed bookings only):** `NOT_ARRIVED` > `CHECKED_IN` > `WITH_DOCTOR` > `DONE`; side paths `SKIPPED` > `RETURNED` (called after 2 more) and `NO_SHOW` (can still check in late).

**Refund:** `UPI_NEEDED` > `REQUESTED` > `SENT` > `CONFIRMED` or `DISPUTED`.
**Clinic:** `DRAFT` > `UNDER_VERIFICATION` > `VERIFIED`; also `BLOCKED`, or back to `DRAFT` with a reason. The first two are a row in `clinic_drafts`, without and with `sent_at`; the reason is its `sent_back_reason`, with the time in `sent_back_at`, until the owner sends it again. A row in `clinics` exists only after the check; the draft stays and points to it with `clinic_id`. A blocked draft has `blocked_reason` and `blocked_at`.
**Doctor:** `BEING_CHECKED` > `ACTIVE` <> `PAUSED`.

### Business rules the server must enforce

- Online booking stops 30 minutes before a session ends. A patient has one live hold at a time.
- Seats left = total - confirmed - pending - held. Walk-ins use the same limit.
- Full refund if cancelled at least 4 hours before the session; later, the clinic decides.
- Refund due within 3 working days (the mockups skip Sunday).
- Moving a booking costs nothing. The fee is copied onto the booking, so later fee changes do not affect it.
- Alert the patient at 3 people ahead. Remind reception about a payment after 30 minutes.
- The clinic's payment type decides the steps after P5: pay at clinic goes to P9, UPI goes to P6. The owner sets it on O2 and changes it on O8. Patients never choose it.
- A clinic UPI ID change needs admin approval; patients pay the old ID until then.
- Feedback: once per completed visit. Doctors can reply or report, never delete.
- Receptionists cannot see visit notes or reports, or change fee, timings or UPI ID.

---

## 2. Routes

Once a seat is held, the booking has an ID. Every later step uses that ID, so refresh, back and sharing all work.

**Guards:** Public, User (signed in), Role (staff of the active clinic), Admin.

Only sign-in, privacy and terms are public. This differs from the mockups, where patients see doctors before signing in.

### Batch 1

| Page | Route | Guard | Goes to |
|---|---|---|---|
| P1 | `/` | User | P2, P3, O1 |
| P2 | `/doctors?area=&lat=&lng=&spec=&today=1&sort=nearest` | User | P3 |
| P3 | `/doctors/:doctorId` | User | P4 |
| S1 | `/sign-in?next=` | Guest | `next`, or S2 if several roles |
| P4 | `/doctors/:doctorId/book?date=&session=` | User | creates hold > P5 |
| P5 | `/bookings/:bookingId/details` | User, owner | P9 (clinic) or P6 (UPI) |
| P9 | `/bookings/:bookingId` | User, owner | P10, P12 |

- S1 leaves out the mockup's doctor summary, back link and "Not now" button. Doctors are visible only after sign-in, so a signed-out visitor has no doctor to show or page to return to.
- Keep P2 filters in the URL so Back from P3 restores the list.
- `next` must accept only internal paths starting with a single `/`; otherwise it is an open redirect.
- After a logout, everyone starts on their first page. When a session ends by itself, `next` brings back only the same person. Back and Forward never open a page from before the last sign-in.
- Owners can open every reception page, in the website and the API. (Chosen by the user.)
- Booking pages load the booking, then redirect by status. Example: opening `/details` on a `CONFIRMED` booking goes to P9.

### Later batches

| Page | Route | Batch |
|---|---|---|
| P6 / P7 / P8 | `/bookings/:bookingId/pay`, `/proof`, `/payment` | 2 |
| P10 | `/bookings/:bookingId/queue` | 3 |
| P11 | `/bookings?tab=upcoming&person=` | 5 |
| P12 / P13 | `/bookings/:bookingId/change`, `/refund` | 5 |
| P14 | `/bookings/:bookingId/feedback` | 6 |
| P15 / P16 | `/profile`, `/help` | 7 |
| S2 | `/choose-role` | 4 |
| S4 | `/privacy`, `/terms` (two tabs, one page) | 5 |
| S3 | Not a route: offline state, router error boundary, and `*` for not found | 5 |
| R1 / R2 | `/reception/queue`, `/reception/walk-in` | 3 |
| R3 | `/reception/payments` | 2 |
| R4 | `/reception/bookings/:bookingId` | 3 |
| R5 / R6 | `/reception/refunds`, `/reception/unavailable` | 5 |
| D1 / D2 | `/doctor/queue`, `/doctor/visits/:bookingId` | 3 |
| D3 | `/doctor/feedback` | 6 |
| O1 / O2 / O3 | `/clinic/new`, `/clinic/setup`, `/clinic/status` | 4 |
| O7 | `/clinic/staff` | 4 |
| O4 / O5 / O6 | `/clinic`, `/clinic/doctors`, `/clinic/doctors/:doctorId` | 6 |
| O8 / O9 | `/clinic/payments`, `/clinic/reports` | 6 |
| A2 / A3 | `/admin/clinics`, `/admin/clinics/:clinicId` | 4 |
| A1 / A4 | `/admin`, `/admin/upi-changes` | 7 |
| A5 / A6 | `/admin/complaints`, `/admin/complaints/:complaintId` | 7 |

### Layouts

| Layout | Used by | Shape |
|---|---|---|
| `PatientLayout` | P, S, O1-O3 | Desktop header and footer; phone bottom nav (Home, Bookings, Profile) |
| `BookingFlowLayout` | P4-P7 | Patient layout plus booking summary, hold timer and sticky action bar |
| `StaffLayout` | R, D, O4-O9, A | Desktop side menu, phone menu sheet; menu items passed in per role |

---

## 3. API

Base `/api/v1`, JSON. Money as integer rupees, times as ISO 8601, all date logic in `Asia/Kolkata`.
Error shape: `{ "error": { "code": "SEAT_FULL", "message": "...", "fields": {} } }`

### Batch 1, in detail

| Method and path | Page | Purpose |
|---|---|---|
| `GET /areas` | P1 | All areas with doctors, most doctors first. The browser filters this short list |
| `GET /doctors?area=&lat=&lng=&spec=&today=1&sort=&page=&limit=` | P1, P2 | Cards. With a location: within 25 km. `sort`: `nearest` (by name without a location), `fee`, `tokens` |
| `GET /doctors/:id` | P3 | Profile, clinic, timings, rating |
| `GET /doctors/:id/feedback?page=` | P3 | Reviews and replies |
| `GET /doctors/:id/availability?from=&days=8` | P3, P4 | Sessions, seats left, next token, estimate |
| `POST /auth/google` | S1 | Swaps the one-time code from Google's popup for the user's name and email, sets an httpOnly cookie |
| `GET /me` / `POST /auth/logout` | all | User, roles, language |
| `GET /me/family` | P5 | People to choose from |
| `POST /bookings` | P4 | Creates the 10-minute hold |
| `GET /bookings?tab=upcoming` | P1 | From today on, the next visit first, at most 5 each: `{ "bookings": [], "payments": [] }`. `bookings` are confirmed; `payments` are UPI payments without a token: being checked, rejected, paid too late, or ended before a proof was sent |
| `GET /bookings/:id` | P5, P9 | Booking, token, status |
| `POST /bookings/:id/extend` | P5 | "I need more time" |
| `PUT /bookings/:id/patient` | P5 | Saves the patient; confirms if pay at clinic, keeps the hold if UPI |
| `POST /me/push-subscriptions` | P9 | Not built: the alert works while P10 is open, see `docs/pages/P10.md` |

The 8 specializations are fixed values in `shared/doctors.ts`, so they need no endpoint. Their icons and names live in the frontend.

```jsonc
// GET /doctors  item. The list comes with "serverDate" (today's date in India),
// "total" and "specializationCounts", which ignore "page"; the counts also ignore "spec".
// "nearestArea": { "name", "city" } of the closest clinic, or null without a location
{ "id": "d1", "name": "Dr. Lakshmi Rao", "specialization": "GENERAL",
  "clinic": { "id": "c1", "name": "Sri Sai Clinic" }, "distanceKm": 1.2,
  "fee": 300, "paymentMode": "CLINIC",
  "today": { "start": "17:00", "end": "20:00", "seatsLeft": 19 },
  "nextAvailable": null } // when today is full or closed: { "date": "2027-01-01", "type": "MORNING" }

// GET /doctors/:id/availability  item of "days". The answer also has "serverNow" and "serverDate".
// "status" is OPEN, FULL, CLOSED (running, but too late to book) or ENDED. A closed day has no sessions.
// "nextToken" and "estimatedAt" are null unless OPEN.
{ "date": "2026-12-31", "sessions": [
  { "id": "s1", "type": "EVENING", "start": "17:00", "end": "20:00", "status": "OPEN",
    "capacity": 40, "confirmed": 18, "pending": 3, "held": 0, "seatsLeft": 19,
    "nextToken": 22, "estimatedAt": "2026-12-31T18:35:00+05:30" } ] }

// POST /bookings        request: { "sessionId": "s1" }   the same session again returns the same hold
// 201, and the same shape from GET /bookings/:id
{ "id": "b1", "ref": "MDT-2231", "status": "HELD", "token": 22,
  "estimatedAt": "...", "holdExpiresAt": "...", "serverNow": "...",
  "canExtend": true, // "I need more time" works once per hold
  "fee": 300, "paymentMode": "CLINIC", "patient": null, "doctor": {},
  "patientForm": null, // during a hold: { "familyMemberId", "problems", "note" }, to fill in P5 again
  "upi": null, // during a hold with a patient: { "id": "name@bank", "payeeName": "Sri Sai Clinic" }
  "clinic": { "id": "c1", "name": "Sri Sai Clinic", "address": "Main Road", "area": "Hanamkonda",
              "city": "Warangal", "latitude": 18.0072, "longitude": 79.5584, "phone": null }, // "address" and "phone" can be null
  "payment": null } // the latest proof: { "utr", "sentAt", "rejection" }. "rejection" is null,
                    // UTR_NOT_FOUND, AMOUNT_DIFFERENT or SCREENSHOT_UNCLEAR

// GET /me/family   the user comes first; "id", "age" and "phone" are null before their first booking
{ "members": [ { "id": "f1", "relation": "SELF", "name": "Anitha Reddy", "age": 34, "phone": "9876543210" } ] }

// PUT /bookings/:id/patient   answers with the booking
// A new person has no "familyMemberId"; "relation" can be null. The user is always "relation": "SELF".
{ "familyMemberId": null, "relation": "SELF", "name": "Anitha Reddy", "age": 34, "phone": "9876543210",
  "problems": ["FEVER"], "note": "" } // FEVER, COUGH_COLD, PAIN, FOLLOW_UP
```

Error codes: `SEAT_FULL` 409, `SESSION_CLOSED` 409, `UPI_NOT_READY` 409 (UPI booking is off, or the clinic has no UPI ID), `HOLD_EXPIRED` 410, `EXTEND_LIMIT` 409, `IMAGE_NOT_VALID` 413 (too large) or 422, `ALREADY_REVIEWED` 409 (someone else checked this payment, or it is too late to undo), `QUEUE_CHANGED` 409 (a colleague changed this patient first, or it is too late to undo), `DOCTOR_NOT_LINKED` 409 (the account has the role DOCTOR, but is not linked to a doctor), `ALREADY_IN_QUEUE` 409 (this patient has a token for the session), `QUEUE_NOT_OPEN` 409 (this booking is not confirmed, already completed, or not for today), `BOOKING_CHANGED` 409 (a colleague changed this booking first, or it is too late to undo), `UNAUTHENTICATED` 401, `FORBIDDEN` 403, `VALIDATION` 422.

**The hard part is `POST /bookings`.** Lock the session row in one database transaction, recount seats, assign the next token, insert the hold. Without the lock, two patients can get the same token. Treat a hold past `holdExpiresAt` as expired when counting; do not depend on a cleanup job. Run the countdown from `holdExpiresAt - serverNow`, not the phone clock.

### Later batches

Staff paths start with `/clinics/:cid`. The server checks membership and role on every call.

| Batch | Endpoints |
|---|---|
| 2 UPI | `POST /bookings/:id/payment-proof` (exists: form data with `utr` and `screenshot`, answers with the booking; also for the second try and a late proof) · `GET /clinics/:cid/payment-proofs?status=pending` · `GET .../payment-proofs/:id/screenshot` · `POST .../payment-proofs/:id/approve` · `.../reject` `{reason}` · `.../undo` (all exist) |
| 3 Clinic day | `GET /bookings/:id/queue` (exists: asked every 15 seconds, so there is no stream) · `GET /clinics/:cid/queue?sessionId=` · `POST .../bookings/:id/check-in`, `/no-show`, `/return`, `/undo-queue` (these five exist) · `GET .../bookings/:id` · `POST .../bookings/:id/mark-paid` `{paidWith}`, `/cancel`, `/move` `{sessionId}`, `/undo` `{change}` · `PUT .../bookings/:id/patient` (these six exist) · `GET .../walk-ins/sessions` · `POST .../walk-ins` · `POST .../walk-ins/:id/undo` · `GET .../patients?phone=` (these four exist) · `GET .../doctor-queue?sessionId=` · `POST .../sessions/:id/next`, `/skip`, `/complete`, `/emergency` `{currentId, callId}`, `/undo-call` `{id}` (these six exist, for the doctor of the session only) · `GET`/`PUT .../visits/:bookingId` (both exist, for the doctor of the session only) |
| 4 Clinic joins | `GET`/`PUT /me/clinic-draft` · `PUT /me/clinic-draft/profile` · `POST /me/clinic-draft/certificate` (form data with `name` and `certificate`), `/send` (these five exist, for O1, O2 and O3) · `GET`/`PATCH /clinics/:cid` · `GET`/`POST .../staff` · `POST .../staff/:id/resend` · `DELETE .../staff/:id` · `GET /admin/clinics` (exists; the browser filters and searches the list) · `GET /admin/clinics/:id`, `/certificate` · `POST .../verify` (turns the draft into a clinic), `/send-back`, `/block`, `/undo`, `/check-again` (these exist, for A3) |
| 5 Changes | `GET /bookings?tab=&personId=` (`tab=upcoming` exists) · `POST /bookings/:id/move`, `/cancel` · `GET /bookings/:id/refund` · `PUT .../refund/upi` · `POST .../refund/confirm`, `/dispute` · `GET /clinics/:cid/refunds` · `POST .../refunds/:id/sent` `{utr}` · `POST .../sessions/:id/close` `{reason}` |
| 6 Run clinic | `GET /clinics/:cid/dashboard` · `GET`/`POST .../doctors` · `PUT .../doctors/:id/settings` · `POST .../doctors/:id/pause`, `/resume` · `PATCH .../payment-mode` · `POST`/`DELETE .../upi-change` · `GET .../reports?period=` · `GET .../reports/export` · `GET .../feedback` · `PUT .../feedback/:id/reply` · `POST .../feedback/:id/report` · `PUT /bookings/:id/feedback` |
| 7 Support | `PATCH`/`DELETE /me` · `POST`/`PATCH`/`DELETE /me/family/:id` · `GET`/`PUT /me/alerts` · `GET`/`POST /complaints` · `POST /complaints/:id/solved` · `GET /admin/summary` · `GET /admin/upi-changes` · `POST .../approve`, `/reject` · `GET /admin/complaints` · `POST /admin/complaints/:id/decision` |

### Main tables

`users`, `family_members`, `clinics`, `clinic_drafts` and `clinic_certificates` (O1 and O2; they stay as the record of what was checked), `clinic_reviews` (each decision of our admins), `clinic_members` (role), `doctors`, `schedules` (weekly; per-day overrides come with O6), `sessions` (one per doctor, date and morning/evening), `bookings`, `payment_proofs`, `refunds`, `visits`, `feedback`, `complaints`, `upi_changes`, `push_subscriptions`, `booking_events` (history for R4).

Walk-ins need a booking with no `user_id`. Put a unique index on `(session_id, token_number)`.

---

## 4. Gaps and conflicts in the mockups

| # | Finding | Suggested answer |
|---|---|---|
| 1 | O5 shows a new doctor "Being checked", but no admin page checks doctors, only clinics | Add a doctor check to A2/A3 |
| 2 | Reception pages show one doctor; O5 allows several | Add a doctor/session picker to R1, R2, R6 |
| 3 | R4 says cancelled token 15 "is free for another patient", but new tokens are issued in order | Free the seat, never reuse the number |
| 4 | "I need more time" has no limit, so a seat can be held forever | Allow one extension |
| 5 | After a rejection the seat is kept, with no time limit for the retry | 30 minutes, or session start if sooner |
| 6 | Undo on approve, reject and cancel, but the patient is told at once | Delay those alerts about 10 seconds |
| 7 | P5 says "Step 2 of 2", P6 says "Step 3 of 4" | Count steps from the clinic's payment mode |
| 8 | P3 shows "3 payment pending" for a pay-at-clinic doctor | Hide that line for those clinics |
| 9 | No mockup for: clinic public page, doctor's Visit records list | Design before Batches 3 and 4. R4's edit and move are built without one, see `docs/pages/R4.md` |
| 10 | S2 offers Doctor, Owner and Patient, not Receptionist | Add it |

Batch 1 is affected by #3, #4, #7 and #8.

---

## 5. Build order for Batch 1

**Frontend**
1. Theme: put the design tokens (`project/ds/mydoctoken/tokens.json`) into `frontend/src/index.css`, keeping the shadcn names and adding `turn`, `feather`, `dusk`, `success`, `warning`, `info` and the `-soft` colours. Radius 14px. Replace Inter with Geist and Noto Sans Telugu.
2. 48px and 64px buttons: use `frontend/src/components/app/AppButton.tsx`, which wraps the shadcn button. Never edit `components/ui/`.
3. `frontend/src/components/theme-provider.tsx`: remove the "d" shortcut that switches to dark mode.
4. Install `react-router`; add the route table, layouts and a not-found page.
5. Build P1 > P2 > P3 > S1 > P4 > P5 > P9 with typed sample data in the response shapes above. Use one responsive page per route, not separate phone and desktop pages.

**Backend**
1. Choose the stack. I suggest Express and PostgreSQL, because token numbers need row locks.
2. Tables and seed data from the mockups, then the public doctor endpoints.
3. Google sign-in and `/me`.
4. `POST /bookings`, then extend, patient and read.
5. Replace the sample data with real calls, one page at a time.

UPI doctors can be booked only with `UPI_BOOKING_ENABLED=true`. Turn it on for real patients only when the clinic has staff who check payments (R3).

---

## Verification

Checks for the Batch 1 build:
- Signed out, open a P3 link: sign-in comes first, then returns you to the same doctor. Continue to P9.
- Send 50 parallel `POST /bookings` for a session with 10 seats: exactly 10 succeed, with 10 different tokens.
- Let a hold expire: the seat returns and P5 shows the expired message.
- Refresh on P5 and P9; open another user's booking ID and get 403.
- Check 320px, 360px and 1440px widths, keyboard focus, and `npm run typecheck`, `lint` and `build`.
