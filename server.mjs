// SignBridge Meeting Notes — IRIS 5 Hackathon prototype
// Server proxy: keeps the Sign-Speak API key off the browser.
// Env: SIGN_SPEAK_API_KEY (required for live recognition), PORT (default 8787)
// Optional: SIGN_SPEAK_MODEL (default iris.5.view), MOCK=1 (UI test only, clearly labelled)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const PORT = Number(process.env.PORT || 8787);
const MODEL = process.env.SIGN_SPEAK_MODEL || 'iris.5.view';
const API_BASE = 'https://api.sign-speak.com/v1';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };

export function buildPayload(fileId, model = MODEL) {
  if (!fileId || typeof fileId !== 'string') throw new Error('file_id wajib ada');
  return { model, input: { file_id: fileId }, response_format: 'json' };
}

export function extractTranscript(data) {
  // v1 completed job: { result: { text, segments: [{start,end,text}] } }
  const result = data?.result ?? data;
  if (Array.isArray(result?.segments) && result.segments.length) {
    return result.segments.filter(seg => seg?.text).map(seg => ({
      text: seg.text, start: seg.start ?? null, end: seg.end ?? null, confidence: null,
    }));
  }
  if (result?.text) return [{ text: result.text, start: 0, end: result.duration ?? null, confidence: null }];
  return [];
}

async function recognize(base64Video, contentType = 'video/mp4', fileName = 'clip.mp4') {
  if (process.env.MOCK === '1') {
    return { mock: true, regions: [{ text: '[MOCK — bukan hasil API] Hello, thank you for joining the meeting.', start: 0, end: 3, confidence: null }] };
  }
  const key = process.env.SIGN_SPEAK_API_KEY;
  if (!key) { const e = new Error('SIGN_SPEAK_API_KEY belum diatur di server'); e.status = 503; throw e; }
  const auth = { Authorization: `Bearer ${key}` };
  const fail = async (res, stage) => {
    const data = await res.json().catch(() => ({}));
    const e = new Error(`Sign-Speak API ${stage} ${res.status}${data?.error?.code ? ' ' + data.error.code : ''}${data?.error?.message ? ': ' + data.error.message : ''}`);
    e.status = 502; throw e;
  };
  const getJson = async (url, stage) => {
    let lastErr;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const res = await fetch(url, { headers: auth });
        if (!res.ok) await fail(res, stage);
        return await res.json();
      } catch (e) {
        if (e.status) throw e; // API error, not transient network
        lastErr = e;
        await new Promise(r => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
    const e = new Error(`Sign-Speak ${stage} fetch gagal berulang: ${lastErr?.cause?.code || lastErr?.message || 'network'}`);
    e.status = 502; throw e;
  };
  // 1) Upload file (purpose must precede file), supports MP4/WebM/MOV.
  const form = new FormData();
  form.append('purpose', 'input');
  form.append('file', new Blob([Buffer.from(base64Video, 'base64')], { type: contentType }), fileName);
  const up = await fetch(`${API_BASE}/files`, { method: 'POST', headers: auth, body: form });
  if (!up.ok) await fail(up, 'files');
  let uploaded = await up.json();
  // 1b) Wait until the uploaded file is ready.
  const fileDeadline = Date.now() + 5 * 60 * 1000;
  while (uploaded.status && uploaded.status !== 'ready') {
    if (['failed', 'error', 'canceled'].includes(uploaded.status)) { const e = new Error(`Sign-Speak file ${uploaded.status}`); e.status = 502; throw e; }
    if (Date.now() > fileDeadline) { const e = new Error(`Sign-Speak file belum ready dalam 5 menit (status ${uploaded.status})`); e.status = 504; throw e; }
    await new Promise(r => setTimeout(r, 2000));
    uploaded = await getJson(`${API_BASE}/files/${uploaded.id}`, 'files/poll');
  }
  // 2) Create translation job.
  const created = await fetch(`${API_BASE}/sign/translations`, {
    method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify(buildPayload(uploaded.id)),
  });
  if (!created.ok) await fail(created, 'sign/translations');
  let job = await created.json();
  // 3) Poll until terminal status.
  const deadline = Date.now() + 10 * 60 * 1000;
  while (!['completed', 'failed', 'canceled'].includes(job.status)) {
    if (Date.now() > deadline) { const e = new Error(`Sign-Speak job ${job.id} belum selesai dalam 10 menit (status ${job.status})`); e.status = 504; throw e; }
    await new Promise(r => setTimeout(r, 3000));
    job = await getJson(`${API_BASE}/sign/translations/${job.id}`, 'poll');
  }
  if (job.status !== 'completed') {
    const e = new Error(`Sign-Speak job ${job.status}${job.error?.code ? ' ' + job.error.code : ''}${job.error?.message ? ': ' + job.error.message : ''}`);
    e.status = 502; throw e;
  }
  return { mock: false, model: MODEL, job_id: job.id, usage: job.usage ?? null, regions: extractTranscript(job), raw_status: 200 };
}

// Abuse guard for the public judge demo: the free API credits must survive
// the judging period, so cap recognitions per IP and clip size.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now(), win = 60 * 60 * 1000, max = Number(process.env.RATE_LIMIT_PER_HOUR || 12);
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  if (list.length >= max) return true;
  list.push(now); hits.set(ip, list); return false;
}
const server = http.createServer(async (req, res) => {
  const send = (code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' }); res.end(body); };
  try {
    if (req.url === '/api/health') return send(200, JSON.stringify({ ok: true, live_api_configured: Boolean(process.env.SIGN_SPEAK_API_KEY), mock: process.env.MOCK === '1', model: MODEL }));
    if (req.url === '/api/recognize' && req.method === 'POST') {
      if (rateLimited(req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown')) { const e = new Error('Terlalu banyak permintaan dari alamat ini — coba lagi dalam sejam. / Too many requests from this address — please try again within the hour.'); e.status = 429; throw e; }
      let raw = ''; for await (const c of req) { raw += c; if (raw.length > 36_000_000) { const e = new Error('Video terlalu besar (maks ±25 MB). Rekam klip pendek 1–2 kalimat. / Video too large (max ~25 MB). Record a short 1–2 sentence clip.'); e.status = 413; throw e; } }
      const { payload, content_type, file_name } = JSON.parse(raw || '{}');
      if (!payload) throw new Error('payload video wajib ada');
      return send(200, JSON.stringify(await recognize(payload, content_type, file_name)));
    }
    const path = normalize(join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]));
    if (!path.startsWith(root)) return send(403, 'Forbidden', 'text/plain');
    return send(200, await readFile(path), types[extname(path)] || 'application/octet-stream');
  } catch (e) { return send(e.status || 500, JSON.stringify({ error: e.message })); }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(PORT, '0.0.0.0', () => console.log(`SignBridge http://localhost:${PORT} model=${MODEL} live=${Boolean(process.env.SIGN_SPEAK_API_KEY)}`));
