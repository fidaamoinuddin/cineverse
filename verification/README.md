# Reproduction for developers (optional)
Use only disposable localhost emulators for these tests. They are not needed to run the app. The normal Firebase configuration remains unchanged.

Model checks: `node --test verification/model.test.mjs`.

Run the official Firebase CLI, with Java installed:
```
firebase emulators:start --only auth,firestore --project demo-cineverse --config firebase.emulator.json
```
In another terminal: `node verification/firestore-emulator.mjs` against an empty emulator.

Restart empty emulators before browser tests. In PowerShell:
```powershell
$env:VITE_CINEVERSE_LOCAL_TEST="true"
npm run dev -- --host 127.0.0.1 --strictPort
```
Use Python Playwright with Chromium installed and set CHROMIUM_PATH to its executable in the test terminal. Run `python verification/browser-e2e.py`. The script intercepts external calls; only localhost requests and deterministic TMDB fixtures are allowed. Password verification/reset use emulator-generated codes. Restart empty emulators for each run.

Stop the local servers and remove the temporary environment variable before normal development:
```powershell
Remove-Item Env:VITE_CINEVERSE_LOCAL_TEST -ErrorAction SilentlyContinue
```
