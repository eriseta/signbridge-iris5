// Uji live SignBridge: baca API key dari ~/.sign-speak/api-key (tidak dicetak),
// jalankan server prototipe, kirim satu klip contoh, cetak transkrip.
// Pakai: node test-live.mjs <path-klip>
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const clip = process.argv[2];
if (!clip) { console.error('pakai: node test-live.mjs <path-klip>'); process.exit(2); }
const key = (await readFile(join(homedir(), '.sign-speak', 'api-key'), 'utf8')).trim();
if (!key) { console.error('api-key kosong'); process.exit(2); }
const video = await readFile(clip);
const here = dirname(fileURLToPath(import.meta.url));
const port = 8791;
const srv = spawn('node', ['server.mjs'], { cwd: here, env: { ...process.env, PORT: String(port), SIGN_SPEAK_API_KEY: key }, stdio: ['ignore', 'pipe', 'pipe'] });
try {
  for (let i = 0; i < 50; i++) {
    try { const h = await fetch(`http://localhost:${port}/api/health`); if (h.ok) { console.log('health:', await h.text()); break; } } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  const res = await fetch(`http://localhost:${port}/api/recognize`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload: video.toString('base64'), content_type: clip.endsWith('.mov') ? 'video/quicktime' : clip.endsWith('.webm') ? 'video/webm' : 'video/mp4', file_name: clip.split('/').pop() }),
  });
  console.log('status:', res.status);
  console.log(await res.text());
} finally { srv.kill(); }
