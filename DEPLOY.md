# Deploy SignBridge for judges — Render free tier (no credit card)

Prepared 23 Dec 2026. **Nothing is published yet** — every step below runs
only after the user's explicit approval.

## Why Render free
- Free web service, no credit card, HTTPS URL judges can open.
- Catch: spins down after ~15 min idle; first visit wakes it in ~1 minute.
  The submission text warns judges about the cold start.
- The Sign-Speak API key lives only in Render's environment variables
  (`SIGN_SPEAK_API_KEY`, `sync: false` in render.yaml) — never in the repo,
  never in the browser. Server rate-limits recognitions (12/hour/IP) and
  caps clips at ~25 MB so the free credits survive the judging period
  (1–5 Jan 2027).

## Steps (after approval)
1. Push this folder to a new public GitHub repo under `eriseta`
   (e.g. `signbridge`). Verified 23 Dec: the API key string appears in
   **no** repo file. This repo doubles as the technical verification.
2. render.com → sign up with GitHub (free, no card) → New → Blueprint →
   pick the repo. Render reads `render.yaml`.
3. When prompted for `SIGN_SPEAK_API_KEY`, paste the key from
   `~/.sign-speak/api-key` into the Render dashboard only.
4. Deploy. Open the `https://signbridge-*.onrender.com` URL, confirm
   "Live Sign-Speak API configured (iris.5.view)", and run one short
   consented/dummy clip end-to-end before putting the link in the entry.
5. Keep the service up through 5 Jan 2027 (judging period), then it can be
   deleted; rotate/delete the API key afterwards. Also delete the spare
   key ending 21a1 in the Sign-Speak portal.

## Local check (already done 23 Dec 2026)
- `node test/server.test.mjs` → OK 4 tests
- Mock mode: `/api/health` OK, `/api/recognize` returns labelled mock,
  path traversal → 403.
- Live-key health check: `live_api_configured: true`, model iris.5.view
  (no credits spent — health does not call the API).
