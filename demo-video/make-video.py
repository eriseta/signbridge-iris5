#!/usr/bin/env python3
"""SignBridge demo video (Plan B): real UI screenshot + verified live result.
No Sign-Speak sample-clip signer is shown (organizer guidance, 23 Dec 2026:
use own dummy/consented data). Transcript shown is the actual live result
from 18 Dec 2026. Output: signbridge-demo.mp4 (<= 3:00, 1280x720)."""
from PIL import Image, ImageDraw, ImageFont
import subprocess, os

W, H = 1280, 720
BG, INK, ACC, CARD, MUT = (247,245,239), (23,32,42), (11,110,79), (255,255,255), (90,100,110)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def f(p, s): return ImageFont.truetype(p, s)
def wrap(d, text, font, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines
def slide(title, body, caption, img=None):
    im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 14], fill=ACC)
    y = 56
    for ln in wrap(d, title, f(FB, 52), W - 160):
        d.text((80, y), ln, font=f(FB, 52), fill=INK); y += 64
    y += 14
    if img:
        shot = Image.open(img).crop((0, 0, 1280, 560)).resize((760, 333))
        im.paste(shot, (80, y)); d.rectangle([80, y, 840, y + 333], outline=INK, width=3)
        x, yy = 880, y
        for para in body:
            for ln in wrap(d, para, f(FR, 27), 330):
                d.text((x, yy), ln, font=f(FR, 27), fill=INK); yy += 36
            yy += 16
    else:
        for para in body:
            for ln in wrap(d, para, f(FR, 33), W - 160):
                d.text((80, y), ln, font=f(FR, 33), fill=INK); y += 46
            y += 20
    d.rectangle([0, H - 92, W, H], fill=INK)
    cy = H - 92 + 14
    for ln in wrap(d, caption, f(FR, 26), W - 120)[:2]:
        d.text((60, cy), ln, font=f(FR, 26), fill=(255,255,255)); cy += 34
    return im

here = os.path.dirname(os.path.abspath(__file__))
scenes = [
 (18, slide("SignBridge", ["Sign in ASL. Leave with readable meeting notes.",
    "In a meeting, a Deaf signer cannot sign and take notes at the same time. Hearing teammates leave with notes — the signer often leaves with nothing written down.",
    "SignBridge flips that."],
   "SignBridge — ASL meeting notes, built with the Sign-Speak IRIS 5 API.")),
 (24, slide("1 · Capture signing", ["Record with the camera, or upload a short ASL clip.",
    "Landscape, signer centred, natural speed, 1–2 sentences first.",
    "The interface confirms the live API is configured: iris.5.view."],
   "The real SignBridge interface. Live Sign-Speak API configured (iris.5.view).", img=os.path.join(here, "ui-home.png"))),
 (22, slide("2 · Transcribe with IRIS 5", [
    "Browser sends the clip to the SignBridge server — the API key never reaches the browser.",
    "Server uploads via POST /v1/files (purpose=input), creates POST /v1/sign/translations with model iris.5.view, then polls until completed."],
   "Server-side proxy keeps the API key hidden. Free hackathon credits only.")),
 (28, slide("Verified live result — 18 Dec 2026", [
    "Official Sign-Speak sample clip (2.9 s), integration test only:",
    "Transcript:  \"How are you?\"   0.3–1.6 s",
    "Model iris.5.view · job slrtx_1bb34dedf0414aee912283a4fb2dbae1 · usage 2.9 input seconds.",
    "Per the organizer's guidance, the sample signer is not shown here — judges can try it with their own consented clip."],
   "Actual live API result, not a mock-up. No third-party signer is shown.")),
 (22, slide("3 · Meeting notes you can keep", [
    "Timestamped transcript regions appear as readable notes.",
    "Copy them, or download as a Markdown file.",
    "Large-text mode, high-contrast mode, keyboard-focusable controls, and screen-reader live announcements are built in."],
   "Accessible by design: large text, high contrast, keyboard and screen-reader support.")),
 (22, slide("How it works", [
    "Browser  →  SignBridge server (key stays server-side, rate-limited)  →  Sign-Speak v1 API (IRIS 5)",
    "Nothing is stored by SignBridge. Video goes only to the recognition API.",
    "Built new during the hackathon submission period."],
   "Privacy: SignBridge stores nothing. The key is never exposed to the browser.")),
 (16, slide("For Deaf professionals, first", [
    "Sign in the meeting. Leave with the notes — like everyone else.",
    "SignBridge — try the live demo link in our submission."],
   "SignBridge. Thank you.")),
]
total = sum(d for d, _ in scenes)
assert total <= 180, total
inputs, filt = [], []
for i, (dur, im) in enumerate(scenes):
    p = os.path.join(here, f"scene{i}.png"); im.save(p)
    inputs += ["-loop", "1", "-t", str(dur), "-i", p]
    filt.append(f"[{i}:v]fps=30,format=yuv420p[v{i}]")
concat = "".join(f"[v{i}]" for i in range(len(scenes))) + f"concat=n={len(scenes)}:v=1:a=0[v]"
out = os.path.join(here, "signbridge-demo.mp4")
subprocess.run(["ffmpeg", "-y", *inputs, "-f", "lavfi", "-t", str(total),
    "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
    "-filter_complex", ";".join(filt + [concat]), "-map", "[v]",
    "-map", f"{len(scenes)}:a", "-c:v", "libx264", "-preset", "medium",
    "-c:a", "aac", "-shortest", out], check=True, capture_output=True)
print(f"OK {out} duration={total}s scenes={len(scenes)}")
