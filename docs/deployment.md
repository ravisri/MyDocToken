# Deployment and moving to another service

Every address and limit is a setting. Moving the database, the backend or the API address needs no code change.

The database must be PostgreSQL. Token numbers depend on its row locks.

## Settings

Locally, settings live in `.env` files (copy `.env.example`). On a host, add the same names on its settings page; those win over `.env`.

| Backend | Required | Default | Purpose |
|---|---|---|---|
| `DATABASE_URL` | Yes | | PostgreSQL address |
| `DATABASE_MIGRATION_URL` | No | `DATABASE_URL` | Direct (not pooled) address for migrations |
| `DATABASE_POOL_MAX` | No | 5 | Most database connections per running server |
| `GOOGLE_CLIENT_ID` | Yes | | Google sign-in ID |
| `GOOGLE_CLIENT_SECRET` | Yes | | Google sign-in secret. Never put it in the frontend |
| `CORS_ORIGINS` | No | empty | Sites that call the API directly, separated by commas |
| `UPI_BOOKING_ENABLED` | No | `false` | `true` lets patients book clinics that take UPI. Turn it on only when each UPI clinic has staff (see "Clinic staff"): otherwise nobody can confirm a paid booking |
| `DEV_SIGN_IN_ENABLED` | No | `false` | Development only. `true` lets anyone sign in as a sample person without Google (see "Sample data"). The server does not start with it when `NODE_ENV` is `production` |
| `NODE_ENV` | No | empty | Set it to `production` on a live host |
| `IMAGE_STORE_UPLOAD_URL` | No | empty | Image service for payment screenshots. Empty keeps them in the database |
| `IMAGE_STORE_KEY` | No | empty | API key of the image service |
| `IMAGE_STORE_SECRET` | No | empty | API secret of the image service. Never put it in the frontend |
| `PORT` | No | 4000 | Most hosts set this |

| Frontend | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/v1` | API address. Fixed at build time, so rebuild after changing it |
| `VITE_GOOGLE_CLIENT_ID` | | Needed for sign-in. Same value as `GOOGLE_CLIENT_ID`. Fixed at build time |
| `VITE_DIRECTIONS_URL` | | Map address for "Get directions", with `{lat}` and `{lng}` in it. Empty hides the button. See `.env.example`. Fixed at build time |
| `VITE_COUNCIL_URL_TELANGANA` | | Page where the Telangana medical council lists its doctors. Our admins open it to check a registration number. Empty hides the button. Fixed at build time |
| `VITE_COUNCIL_URL_ANDHRA_PRADESH` | | The same for Andhra Pradesh |
| `API_PROXY_TARGET` | `http://localhost:4000` | Backend used by `npm run dev` |

## Google sign-in

1. In Google Cloud Console, create a project and fill in the OAuth consent screen. Scopes: `openid`, `email`, `profile`.
2. While the app is in testing mode, add each tester's email as a test user.
3. Create an OAuth Client ID of type **Web application**.
4. Under **Authorised JavaScript origins**, add every address the website runs on, such as `http://localhost:5173` and your live address. Leave the redirect URIs empty.
5. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the backend, and `VITE_GOOGLE_CLIENT_ID` in the frontend.

When the website moves to a new address, repeat step 4. Otherwise sign-in stops working there.

## Payment screenshots

They are kept in the database until the three `IMAGE_STORE` settings are filled in. Set all three or none: otherwise the server does not start.

The server turns every picture into WebP before saving it, so the image service only stores it. No transformations are used.

To use Cloudinary:

1. Create an account, and find the cloud name, API key and API secret in its console.
2. Set `IMAGE_STORE_UPLOAD_URL` to `https://api.cloudinary.com/v1_1/<cloud name>/image/upload`, and set `IMAGE_STORE_KEY` and `IMAGE_STORE_SECRET`.
3. Restart the backend and send one test proof. In the console, the picture must be in `payment-proofs` with the type "authenticated". **This has not been tried with a real account yet.**

New pictures then go there. Older ones stay in the database and are still found, because each proof remembers its place.

## Clinic staff

Until owners can do it in the app, add staff with a command. The person must have signed in once.

`cd backend && npm run staff:add -- <email> <clinic ID> <RECEPTIONIST, DOCTOR or OWNER> [doctor ID]`

With a wrong ID it lists all clinics. A DOCTOR also needs the doctor ID, because doctors see only their own queue. Leave it out to list the doctors of the clinic. Run it again with another role to change the role. It uses the database in `DATABASE_URL`. To take access away, delete the row in `clinic_members`.

## Super admins

Super admins check the clinics that owners send, and verify, send back or block them. A verified clinic gets its booking days from the timings its owner filled in. The server adds them when it starts and every hour, so no scheduled job is needed.
 The person must have signed in once.

`cd backend && npm run admin:add -- <email>`

It works at once, and only for that Google account. To take it away, add `--remove` at the end. It uses the database in `DATABASE_URL`.

## Backend commands

Use Node 22 or later. The host needs the whole repository, because the backend also reads `shared/`.

| Step | Command, from the repository root |
|---|---|
| Build | `cd backend && npm ci --include=dev && npm run build` |
| Start | `cd backend && npm start` |
| Health check path | `/api/v1/health/live` |

`--include=dev` is needed because TypeScript is a development package, and some hosts skip those.

Use `/api/v1/health` yourself to confirm the database is connected. Do not give it to the host for repeated checks: it queries the database each time, which can keep a free database awake and use up its hours.

## Sample data

`cd backend && npm run db:seed` adds sample clinics, doctors, accounts, clinics that wait for a check, reviews, two weeks of sessions and some bookings for today. Run `npm run db:migrate` first. Run the seed again when its dates run out.

Use it only on a development database. It stops if it finds a clinic it did not add itself, but an empty live database would still get the sample doctors.

### Sample accounts

They have no passwords. Set `DEV_SIGN_IN_ENABLED=true` in `backend/.env`, run the seed, and start the frontend with `npm run dev`. The sign-in page then has a button for each role. Production builds of the frontend never show them.

| Role | Name | Email | Opens after sign-in |
|---|---|---|---|
| Patient | Sample Patient | patient@example.com | Home |
| Receptionist | Sample Receptionist | receptionist@example.com | Today’s queue |
| Doctor | Dr. Imran Khan | doctor@example.com | Their own queue |
| Clinic owner | Sample Owner | owner@example.com | Today’s queue, until the owner pages are built |
| Super admin | Kavitha | admin@example.com | Clinics to check |

To see a full queue on the doctor's page, run `npm run db:demo-queue` in `backend/`. It lists what it would change in today's session of Dr. Imran Khan. `npm run db:demo-queue -- --yes` makes the change, and can be repeated. Bookings of real accounts stay, but one who is with the doctor goes back to "checked in". Emergencies without a token are cancelled.

The staff work at Little Stars Clinic, which has payments to check.

## Change the database

1. Create the new PostgreSQL database, in the same region as the backend.
2. Stop bookings, then copy the data with `pg_dump` and `pg_restore`.
3. Set `DATABASE_URL`, and `DATABASE_MIGRATION_URL` if the provider gives a separate direct address.
4. Restart the backend and open `/api/v1/health`.

SSL options go at the end of the address:

| Case | Ending |
|---|---|
| Most hosted databases | `?sslmode=verify-full` |
| Provider gives its own certificate file | `?sslmode=verify-full&sslrootcert=/path/to/ca.pem` |
| Database on your own computer | `?sslmode=disable` |

Do not use `sslmode=no-verify` for real patient data. It accepts any server, including a fake one.

Keep `DATABASE_POOL_MAX` x number of running servers below the provider's connection limit.

## Change the backend host

1. Connect the repository to the new host and use the commands above.
2. Add the same settings.
3. Open `/api/v1/health` on the new address.
4. Point the frontend to it (next section), then turn off the old host.

## Change the API address

**Option A, forwarding (recommended).** The frontend host forwards `/api/*` to the backend. Change the address in that rule. The browser sees one site, so `VITE_API_BASE_URL` and `CORS_ORIGINS` stay empty.

**Option B, direct.** Set `VITE_API_BASE_URL` to the full address, such as `https://api.example.com/api/v1`, and rebuild the frontend. Add the website's address to `CORS_ORIGINS` and restart the backend.

Sign-in uses a cookie that browsers send only over HTTPS (or on `localhost`). With option B, browsers may block it when the website and API are on two unrelated free domains. Use option A, or one domain of your own, such as `example.com` and `api.example.com`.

## Speed

- Keep the backend and database in the same region. Distance is added to every query.
- Free hosts and databases sleep when idle, so the first request after a quiet period is slow. Paid plans usually avoid this.
