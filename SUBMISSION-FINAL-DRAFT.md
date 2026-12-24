# IRIS 5 submission — paste-ready draft (DO NOT SUBMIT without user approval)
# Entries are final once submitted. Deadline 31 Dec 2026 23:59 ET
# (= 1 Jan 2027 11:59 WIB). Target: submit before 29 Dec 2026 (Slapjam).
# Only two placeholders remain: [LIVE LINK] and [VIDEO LINK].

## Project name
SignBridge — ASL meeting notes

## One-line pitch
Sign in ASL, leave with readable meeting notes.

## Description
Deaf professionals sign in ASL during a meeting; hearing teammates who don't
sign often leave with the notes, while the Deaf signer leaves with nothing
written down — you cannot sign and take notes at the same time. SignBridge
flips that: record or upload a short ASL clip, get timestamped English
transcript regions from the Sign-Speak IRIS 5 API, then copy or download
them as meeting notes (Markdown). Built for Deaf and hard-of-hearing
professionals first, with large-text and high-contrast modes,
keyboard-focusable controls, and screen-reader live announcements. Nothing
is stored by SignBridge; video is sent only to the Sign-Speak recognition
API through the app's server.

## What is new
Everything: SignBridge was built new during the submission period
(16–23 Dec 2026) — interface, server proxy, IRIS 5 integration, demo video.

## How it uses the Sign-Speak API
Browser records/uploads video → SignBridge server (API key stays
server-side, never in the browser; recognitions rate-limited to protect the
free credits) → Sign-Speak v1 API with model `iris.5.view`: upload via
`POST /v1/files` (purpose=input, wait until ready), create
`POST /v1/sign/translations` {model, input:{file_id}}, poll
`GET /v1/sign/translations/{id}` until completed, render `result.segments`
as timestamped notes. Live-verified 18 Dec 2026: the official sample clip
"How are you?" was transcribed correctly (0.3–1.6 s) using free hackathon
credits only.

## Judge access
[LIVE LINK] — free, no sign-up. Note: free-tier hosting sleeps when idle,
so the first load may take about a minute to wake. Then record or upload a
short ASL clip (landscape, signer centred, 1–2 sentences) and press
transcribe. Stays available through the judging period (to 5 Jan 2027).

## Demo video (≤3 min, unlisted)
[VIDEO LINK]

## Technical verification
Public repository: https://github.com/eriseta/signbridge-iris5 — full source, run/test instructions, and
the API integration. SignBridge's API usage is also visible in Sign-Speak's
own records under the entrant's account.
