# CineVerse — Movie ticket booking

## Run on Windows — no npm installation required
1. Extract the ZIP once. Open the inner `cineverse` folder and double-click **START.bat**.
2. The prebuilt app opens at http://127.0.0.1:5181. Keep the terminal open (Node.js required).
3. Sign in using your existing app account. New and existing users must verify their email before entering the workspace. Use your own app password, not the Google account password.

Alternatively, stop the previous server and copy the extracted files into your existing project folder, choosing Replace. Keep the existing node_modules if you have it. The included dist is rebuilt, the Node server is dependency-free, and the port is unchanged. On VS Code, `npm start` also runs the built app. Only developers running the source on a fresh machine need `npm ci` once.

The existing Firebase project, fidaa-apps, and shared rules are unchanged. No new Firebase account, rules publication, or database migration is required if the v4 rules were already published. The other applications' records remain separate. Do not replace rules in Nexora or CivicFix.

## One-time Firebase console setup
- Enable Email/Password in Authentication > Sign-in method.
- Create the default Firestore Standard database in production mode, selecting your preferred location once.
- In Firestore > Rules, paste the included firestore.rules and publish it. These rules require a verified email as well as per-user ownership and apply to a dedicated shared demo database only; do not replace rules in NEXORA or elsewhere.
- Check Authentication > Settings > Authorized domains if required for local or deployed sign-in flows. Add localhost or 127.0.0.1 as appropriate, and deployed hostnames only when needed.
- Existing Firebase accounts remain valid. For a new account, click the emailed verification link, then click "I've verified my email". The live email and deployed project were not accessed during verification.
- Cloud data is one small document per user per project. This educational app is not suitable for sensitive data or real financial, hiring or booking operations. CareerHub's role switch is a demo, not a trusted recruiter authorization mechanism.

## Edit the React source
Requires Node 20.19+ or 22.12+.
Run in VS Code terminal:
```sh
npm ci
npm run dev
```
Stop with Ctrl+C. Run npm run build to update dist, then npm start to serve it. The Vite environment overrides in .env.example are optional; the supplied public web app config is already in src/common.jsx. Never put service-account credentials in a frontend.

Actual payment services, real inventory, real job posting distribution and back-end authorization for business operations require a trusted server.

## Structure

- `src/App.jsx` — project-specific functionality
- `src/common.jsx` — common components, theme and Firebase session
- `src/base.css` and `src/theme.css` — responsive UI
- `dist/` — prepared runnable application

## Features

Fictional movie catalogue, genre/search filters, watchlist, pagination, theatre/date/showtime selection, available and occupied seats, mock payment, cancellation and QR demo tickets. Real movie search: select Enable real movie search inside Movies and enter your own TMDB read-access token (stored only in your browser). Alternatively build with VITE_TMDB_READ_TOKEN. The search includes future release dates, and watchlist records for newly saved external movies are retained. TMDB titles are not live cinema inventory; all theatres and booking results are simulated. External poster images require internet access. The built-in fictional catalogue uses CSS poster artwork.

New cancelled bookings include a simulated refund amount, status, date and reference in ticket history. Older cancellations may not contain the original reference or timestamp. No money is transferred.


## Booking consistency and limits

- The app confirms a booking, watchlist change or cancellation only after a Firestore transaction commits. Changes use the latest per-account document; a second same-account/same-show booking cannot overwrite a conflicting seat. A failed cloud connection makes the workspace read-only; reconnect using Retry connection.
- New bookings use movie IDs, retain compatibility with old title-based tickets, reject past/invalid showtimes, validate seat counts and compute fees from the selected seats. A cancellation records its refund exactly once. Legacy ticket history is preserved.
- This is not a multi-customer cinema inventory. Seats held by different accounts are independent demo data. Prices, availability, payments, refunds and QR codes are simulated; do not use this app to sell real tickets.
- All actual test outcomes and unverified features are recorded in VERIFICATION.md. Optional reproducible emulator/browser tests are in verification/. No test instrumentation runs in the production build.
