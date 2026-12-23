# SignBridge — ASL meeting notes (IRIS 5 Hackathon)

Deaf professionals sign in ASL during a meeting; hearing teammates who don't sign
often leave with the notes, the Deaf signer leaves with nothing written down.
SignBridge flips that: record or upload a short ASL clip, get timestamped English
transcript regions from the Sign-Speak IRIS 5 API, then copy/download them as
meeting notes. Large-text and high-contrast modes, keyboard-focusable controls,
live-region announcements for screen readers.

## How it uses Sign-Speak
Browser records/uploads video → this server (API key stays server-side) →
Sign-Speak **v1 API** (`Authorization: Bearer <key>`): upload via
`POST https://api.sign-speak.com/v1/files` (`purpose=input`),
create job `POST /v1/sign/translations` `{model: "iris.5.view",
input: {file_id}}`, poll `GET /v1/sign/translations/{id}`
until `completed` → `result.segments` rendered as timestamped notes.
Docs: https://docs.sign-speak.com (legacy `/recognize-sign` + `X-api-key`
rejects v1 keys with 401 — verified 18 Dec 2026).

## Run
```bash
SIGN_SPEAK_API_KEY=... node server.mjs   # http://localhost:8787
MOCK=1 node server.mjs                   # UI test only, clearly labelled, no API call
node test/server.test.mjs
```
Never commit or expose the API key. Hackathon credits: 100 free minutes; do not
upgrade to a paid plan.
