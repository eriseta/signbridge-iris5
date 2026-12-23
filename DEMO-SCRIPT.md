# Demo video script (≤3:00, YouTube/Vimeo unlisted)
0:00 Problem: Deaf signer in a meeting; everyone else takes notes, signer can't sign and write at once.
0:25 SignBridge home; point at "Live Sign-Speak API configured (iris.5.view)".
0:40 Record/upload a consented ASL clip (1–2 sentences, landscape, natural speed).
1:20 Transcript regions appear with timestamps/confidence; enlarge text, toggle high contrast.
1:50 Copy/download meeting notes (.md); show the file.
2:20 How it works diagram: browser → server proxy (key hidden) → Sign-Speak v1 API (`POST /v1/files` → `POST /v1/sign/translations`, model `iris.5.view`, poll until completed). Verified live 18 Dec 2026 with the official sample clip ("How are you?" transcribed correctly); that sample clip is for integration testing only — public demo use needs a consented clip or explicit permission.
2:45 Close: who it's for, privacy (nothing stored), built during the hackathon window.
Needs: a real ASL clip with the signer's consent, live API key, screen recording. Do not fake the transcript.

## Update 23 Dec 2026 — Sign-Speak reply (Ryan Hait-Campbell, 09.58 WIB)
Ryan replied to the sample-clip permission email: use your own fictional/dummy data, or film a consenting signer; an unlisted or public demo video is fine. He did **not** explicitly grant use of the official "How are you?" sample clip or its signer's face. Treat that as no permission for the sample clip: Plan B is now locked, no need to wait until 27 Dec. Video = UI flow + verified transcript result, no sample signer face; or a consented/dummy clip of our own. Optional one-line clarification to Ryan if the user wants an explicit yes/no on the sample clip itself.
