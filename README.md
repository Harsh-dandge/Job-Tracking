# Job Tracker

Job Tracker combines a personal application pipeline with a job discovery feed. The web, desktop, and mobile clients use the same API and Firebase account.

## Local development

1. Install Node.js 22 or newer and run `npm ci`.
2. Copy `.env.example` to `.env`. Add the Firebase web config values from Firebase Console. For resume parsing, configure `ANTHROPIC_API_KEY` and Firebase Admin credentials (`FIREBASE_SERVICE_ACCOUNT_JSON` or `GOOGLE_APPLICATION_CREDENTIALS`); the API verifies the signed-in user's Firebase token and limits each IP to five parses per hour. Adzuna is optional; Remote OK and Arbeitnow can provide jobs without it.
3. Run `npm run dev:full`. Vite runs at `http://localhost:5173`; the API runs at `http://localhost:3001` and is proxied by Vite.

The existing Firebase configuration uses `VITE_FIREBASE_*` variables. The server reads `ANTHROPIC_API_KEY`, `ADZUNA_APP_ID`, and `ADZUNA_APP_KEY`; keep these server-only. Set `CLIENT_ORIGIN` to comma-separated browser origins, including `http://tauri.localhost` and `tauri://localhost` for packaged desktop clients. `.env` is ignored by Git.

## Job discovery API

- `GET /api/jobs?query=backend%20engineer&city=Berlin` returns normalized jobs from Remote OK and Arbeitnow, plus Adzuna when its credentials are set.
- `GET /api/jobs?lat=52.52&lng=13.40&radiusKm=25` sorts and filters listings with coordinates. Remote listings remain visible. Sources without coordinates can still be filtered by manually entered city.
- `POST /api/resume/parse` accepts an authenticated `resume` PDF or DOCX multipart upload. The API extracts text, sends it to Anthropic for structured parsing, returns the profile, and discards the extracted text. Configure Firebase Admin credentials and an appropriate Anthropic key/model before enabling this route publicly.
- Job feeds are refreshed every 15 minutes, cached in SQLite, and deduplicated by source and external listing ID. Set `JOB_DATABASE_PATH` to a persistent volume path in production.

Use `npm run build` to type-check and build the web client and API. `npm run start:api` runs the compiled API. The included `Dockerfile` packages the API; deploy it with a persistent `/data` volume and set `CLIENT_ORIGIN`, API keys, and `ANTHROPIC_API_KEY` in the hosting environment.

## Resume profile and privacy

The signed-in user reviews and edits extracted fields before matching is enabled. Only that reviewed profile is saved to `users/{uid}/profiles/resume` in Firestore. Publish the included rules with `firebase deploy --only firestore:rules`. Resume files and extracted text are not stored by the app. Resume text is sent to Anthropic for parsing. For the Vercel web app, set `ANTHROPIC_API_KEY` and `FIREBASE_SERVICE_ACCOUNT_JSON` in the `job-tracking` project's server-side environment; parsing requires a verified Firebase ID token and is limited to five uploads per hour per function instance. A precise location is requested only after the user opts in and is sent only with a job search; the app does not keep location history. City search works without location permission.

Apply links open the listing's original URL directly in a browser. The app does not proxy the click or attach profile or location data to it.

## Desktop and mobile

The Vite client is wrapped with Tauri 2 for Windows, macOS, and Linux, and Capacitor 8 for Android and iOS. Both clients use `VITE_API_BASE_URL` to reach the same HTTPS API.

- Desktop development/build: install Rust plus the platform's Tauri prerequisites, then run `npm run desktop:dev` or `npm run desktop:build`.
- Android/iOS sync: set production Firebase variables and `VITE_API_BASE_URL`, then run `npm run mobile:sync`. Open the native IDE with `npm run mobile:android` or `npm run mobile:ios`.
- Native builds need Android Studio/SDK or macOS with Xcode. iOS builds and TestFlight distribution require Apple signing credentials and an App Store Connect/TestFlight setup.
- Release tags matching `v*` build desktop installers and an Android debug APK into a draft GitHub release. Configure repository variables `VITE_API_BASE_URL` and `VITE_FIREBASE_*` before tagging. Signing and TestFlight delivery are not configured in this repository.

## Marketing site

The Next.js landing and download site lives in `apps/marketing-site`. Run `npm ci --prefix apps/marketing-site` once to install its dependencies, then use `npm run marketing:dev` or `npm run marketing:build`. It reads published GitHub Release assets for desktop and Android downloads. The QR code resolves to that site's `/download` route. Deploy with `apps/marketing-site` as the Vercel root directory and set `NEXT_PUBLIC_IOS_TESTFLIGHT_URL` when a signed iOS beta is ready.

## Scripts

- `npm run dev:full` — Vite client and API in watch mode
- `npm run build` — client and API type checks/builds
- `npm run lint` — Oxlint
- `npm run mobile:sync` — build web bundle and sync Capacitor projects
- `npm run desktop:build` — build web bundle and Tauri installers
