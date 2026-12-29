// Lumen X server — one small Express app that does three jobs:
//   1. GET  /api/healthz        → { status: "ok" }
//   2. POST /api/lumen/analyze  → asks Google Gemini, returns the analysis JSON
//   3. Serves the built frontend from ../dist (after `npm run build`)
//
// The analyze route is a faithful port of the ORIGINAL Lumen server code
// (recovered from the owner's Replit project on 2026-11-20): same model,
// same system prompt word for word, same error messages. The Gemini key is
// read from the GEMINI_API_KEY environment variable — never written in code.

import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import https from 'node:https';
import * as webpush from 'web-push';

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_MODEL = 'gemini-3.6-flash';
const LANGUAGE_LABELS = { ar: 'Arabic', en: 'English', tr: 'Turkish', de: 'German', pt: 'Portuguese', ru: 'Russian', es: 'Spanish', zh: 'Chinese', ko: 'Korean', ja: 'Japanese', vi: 'Vietnamese', dz: 'Algerian dialect (Darija)', fr: 'French', it: 'Italian', nl: 'Dutch', pl: 'Polish', uk: 'Ukrainian', hi: 'Hindi', ur: 'Urdu', bn: 'Bengali', id: 'Indonesian', fa: 'Persian', he: 'Hebrew', sv: 'Swedish', el: 'Greek', cs: 'Czech', ro: 'Romanian', hu: 'Hungarian', th: 'Thai', az: 'Azerbaijani', ms: 'Malay', sw: 'Swahili', am: 'Amharic', no: 'Norwegian', da: 'Danish', fi: 'Finnish', sk: 'Slovak', hr: 'Croatian', sr: 'Serbian', bg: 'Bulgarian', lt: 'Lithuanian', ka: 'Georgian', hy: 'Armenian', uz: 'Uzbek', kk: 'Kazakh', ta: 'Tamil', te: 'Telugu', ml: 'Malayalam', km: 'Khmer', my: 'Burmese' };
const LANGUAGE_CODES = Object.keys(LANGUAGE_LABELS);


// Attached screenshots arrive as data URLs, which can be a few MB — allow big JSON bodies.
app.use(express.json({ limit: '12mb' }));

// ---------------------------------------------------------------------------
// Private owner statistics (added 2026-11-30): anonymous counts only — how
// many visits the site received and how many answers each door served.
// No IPs, no user data, nothing about visitors is stored. Only requests
// from a real browser count, so uptime pings never inflate the numbers.
// The page that shows the numbers opens only with the secret word in the
// STATS_KEY environment variable; without it the route answers 404.
// ---------------------------------------------------------------------------
const STATS_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'stats.json');
const stats = (() => {
  try {
    const raw = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'));
    if (raw && typeof raw === 'object' && raw.totals && raw.days) return raw;
  } catch { /* first run or unreadable file: start fresh */ }
  return { since: new Date().toISOString(), totals: { visits: 0, answers: 0, installs: 0, doors: {} }, days: {} };
})();
if (typeof stats.totals.installs !== 'number') stats.totals.installs = 0;
let statsSaveTimer = null;
function saveStats() {
  if (statsSaveTimer) return;
  statsSaveTimer = setTimeout(() => {
    statsSaveTimer = null;
    fs.writeFile(STATS_FILE, JSON.stringify(stats), () => {});
  }, 5000);
}
function statsToday() {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers' }).format(new Date());
  if (!stats.days[day]) stats.days[day] = { visits: 0, answers: 0, installs: 0, doors: {} };
  if (typeof stats.days[day].installs !== 'number') stats.days[day].installs = 0;
  return stats.days[day];
}
app.use((req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode !== 200) return;
    const ua = req.headers['user-agent'] || '';
    if (!ua.includes('Mozilla')) return;
    try {
      if (req.method === 'GET' && req.path === '/') {
        stats.totals.visits += 1;
        statsToday().visits += 1;
        saveStats();
      } else if (req.method === 'POST' && req.path.startsWith('/api/lumen/')) {
        const door = req.path.slice('/api/lumen/'.length).replace(/[^a-z-]/g, '') || 'other';
        stats.totals.answers += 1;
        stats.totals.doors[door] = (stats.totals.doors[door] || 0) + 1;
        const today = statsToday();
        today.answers += 1;
        today.doors[door] = (today.doors[door] || 0) + 1;
        saveStats();
      }
    } catch { /* counting must never break a request */ }
  });
  next();
});

// ---------------------------------------------------------------------------
// Helpers ported from the original server
// ---------------------------------------------------------------------------

// Splits a data URL ("data:image/png;base64,....") into mime type + raw
// base64, and checks the base64 is well-formed.
function parseImageData(imageData) {
  const normalized = imageData.trim();
  const dataUrlMatch = normalized.match(/^data:(image\/(?:png|jpe?g|webp));base64,(.+)$/is);

  const mimeType =
    dataUrlMatch?.[1]?.toLowerCase().replace('image/jpg', 'image/jpeg') ?? 'image/jpeg';
  const data = (dataUrlMatch?.[2] ?? normalized).replace(/\s/g, '');

  if (!data || !/^[a-z\d+/]+={0,2}$/i.test(data) || data.length % 4 === 1) {
    throw new Error('Image data must be valid base64.');
  }

  return { mimeType, data };
}

const VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

function parseVideoData(videoData) {
  const normalized = videoData.trim();
  const match = normalized.match(/^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,(.+)$/is);
  const mimeType = match?.[1]?.toLowerCase() ?? '';
  const data = (match?.[2] ?? '').replace(/\s/g, '');
  if (!VIDEO_MIME_TYPES.has(mimeType)) throw new Error('Unsupported video type.');
  if (!data || !/^[a-z\d+/]+={0,2}$/i.test(data) || data.length % 4 === 1) {
    throw new Error('Video data must be valid base64.');
  }
  return { mimeType, data };
}

// ---- Your Ear: audio parsing, the listening prompt, song fingerprinting ----
const EAR_MIME_TYPES = new Set([
  'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/ogg',
  'audio/aac', 'audio/mp4', 'audio/m4a', 'audio/flac', 'audio/webm', 'audio/aiff',
  'audio/x-aiff', 'video/mp4', 'video/webm', 'video/quicktime', 'video/mpeg',
]);

function parseAudioData(audioData) {
  const normalized = audioData.trim();
  const match = normalized.match(/^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,(.+)$/is);
  let mimeType = match?.[1]?.toLowerCase() ?? 'audio/mpeg';
  if (mimeType === 'audio/m4a') mimeType = 'audio/mp4';
  if (mimeType === 'audio/x-wav' || mimeType === 'audio/wave') mimeType = 'audio/wav';
  if (mimeType === 'audio/mp3') mimeType = 'audio/mpeg';
  const data = (match?.[2] ?? normalized).replace(/\s/g, '');
  if (!EAR_MIME_TYPES.has(mimeType)) throw new Error('Unsupported audio type.');
  if (!data || !/^[a-z\d+/]+={0,2}$/i.test(data) || data.length % 4 === 1) {
    throw new Error('Audio data must be valid base64.');
  }
  return { mimeType, data };
}

function buildEarSystemPrompt(languageLabel) {
  return [
    'You are Lumen, the listening ear inside the Lumen X app, designed by Anis Zeribi.',
    'You are given one audio clip: it may be music, speech, both, or ambient sound.',
    'Listen carefully and answer with pure JSON only — no markdown, no extra text.',
    'The JSON shape is exactly:',
    '{"kind":"music|speech|music_and_speech|ambient|unknown","headline":"one short line","description":"two to four sentences","transcript":"the words spoken, or empty","spokenLanguage":"the language of the speech, or empty","tone":["one to four tone words"],"energy":"low|medium|high","musicGuess":{"title":"...","artist":"...","confidence":"low|medium|high"} or null,"voiceGuess":{"who":"...","work":"...","confidence":"low|medium|high"} or null}',
    'Honesty rules, never break them:',
    '- If you are not fairly sure which song this is, set musicGuess to null. Never invent a title or an artist.',
    '- If you recognize a famous voice or a scene, give your best guess in voiceGuess with an honest confidence. Never claim an episode number or a timestamp — you cannot know them.',
    '- The tone words describe how the voice or the music FEELS: tense, excited, calm, sad, joyful, angry, tired, hopeful — choose what truly fits.',
    `Write headline, description and tone words in ${languageLabel}. Keep the transcript in the language actually spoken.`,
  ].join('\n');
}

function normalizeEarRead(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const str = (v) => (typeof v === 'string' ? v : '');
  const guess = (g, keys) => {
    if (!g || typeof g !== 'object') return null;
    const out = {};
    for (const k of keys) out[k] = str(g[k]);
    out.confidence = ['low', 'medium', 'high'].includes(g.confidence) ? g.confidence : 'low';
    return Object.values(out).some((v) => v) ? out : null;
  };
  const tone = Array.isArray(raw.tone) ? raw.tone.filter((t) => typeof t === 'string' && t).slice(0, 4) : [];
  const headline = str(raw.headline);
  const description = str(raw.description);
  if (!headline && !description) return null;
  return {
    kind: ['music', 'speech', 'music_and_speech', 'ambient'].includes(raw.kind) ? raw.kind : 'unknown',
    headline,
    description,
    transcript: str(raw.transcript),
    spokenLanguage: str(raw.spokenLanguage),
    tone,
    energy: ['low', 'medium', 'high'].includes(raw.energy) ? raw.energy : 'medium',
    musicGuess: guess(raw.musicGuess, ['title', 'artist']),
    voiceGuess: guess(raw.voiceGuess, ['who', 'work']),
  };
}


// ---- AcoustID (free): Chromaprint fingerprint + lookup, AudD as fallback ----
let chromaprintPromise = null;
function loadChromaprint() {
  if (!chromaprintPromise) {
    chromaprintPromise = (async () => {
      const bg = await import('rusty-chromaprint-wasm/dist/rusty_chromaprint_wasm_bg.js');
      const { createRequire } = await import('node:module');
      const require = createRequire(import.meta.url);
      const wasmPath = require.resolve('rusty-chromaprint-wasm/dist/rusty_chromaprint_wasm_bg.wasm');
      const { instance } = await WebAssembly.instantiate(fs.readFileSync(wasmPath), {
        './rusty_chromaprint_wasm_bg.js': bg,
      });
      bg.__wbg_set_wasm(instance.exports);
      instance.exports.__wbindgen_start?.();
      return bg;
    })();
  }
  return chromaprintPromise;
}

function pcmToInt16(channelData, sampleRate) {
  const channels = Math.min(channelData.length, 2);
  const frames = Math.min(channelData[0].length, sampleRate * 120);
  const out = new Int16Array(frames * channels);
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++) {
      out[i * channels + c] = Math.max(-32768, Math.min(32767, Math.round(channelData[c][i] * 32767)));
    }
  }
  return { samples: out, channels, sampleRate, duration: Math.round(frames / sampleRate) };
}

async function decodeMp3(buffer) {
  const { MPEGDecoder } = await import('mpg123-decoder');
  const decoder = new MPEGDecoder();
  await decoder.ready;
  try {
    const { channelData, sampleRate } = decoder.decode(new Uint8Array(buffer));
    if (!channelData?.[0]?.length) return null;
    return pcmToInt16(channelData, sampleRate);
  } finally {
    decoder.free?.();
  }
}

function decodeWav(buffer) {
  if (buffer.length < 44 || buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE') return null;
  let fmt = null; let data = null;
  for (let off = 12; off + 8 <= buffer.length;) {
    const id = buffer.toString('ascii', off, off + 4);
    const size = buffer.readUInt32LE(off + 4);
    const start = off + 8;
    if (id === 'fmt ') fmt = { format: buffer.readUInt16LE(start), channels: buffer.readUInt16LE(start + 2), sampleRate: buffer.readUInt32LE(start + 4), bits: buffer.readUInt16LE(start + 14) };
    if (id === 'data') data = buffer.subarray(start, Math.min(start + size, buffer.length));
    off = start + size + (size % 2);
  }
  if (!fmt || !data || !fmt.channels || !fmt.sampleRate) return null;
  const bytesPerSample = fmt.bits / 8;
  const frames = Math.floor(data.length / (bytesPerSample * fmt.channels));
  const channelData = Array.from({ length: fmt.channels }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < fmt.channels; c++) {
      const p = (i * fmt.channels + c) * bytesPerSample;
      let v = 0;
      if (fmt.format === 3 && fmt.bits === 32) v = data.readFloatLE(p);
      else if (fmt.bits === 16) v = data.readInt16LE(p) / 32768;
      else if (fmt.bits === 8) v = (data[p] - 128) / 128;
      else if (fmt.bits === 24) v = data.readIntLE(p, 3) / 8388608;
      else if (fmt.bits === 32) v = data.readInt32LE(p) / 2147483648;
      else return null;
      channelData[c][i] = v;
    }
  }
  return pcmToInt16(channelData, fmt.sampleRate);
}

async function identifySongWithAcoustId(buffer, mimeType) {
  const key = process.env.ACOUSTID_API_KEY;
  if (!key) return { enabled: false, song: null };
  try {
    let pcm = null;
    if (mimeType === 'audio/mpeg') pcm = await decodeMp3(buffer);
    else if (mimeType === 'audio/wav') pcm = decodeWav(buffer);
    if (!pcm || pcm.duration < 5) return { enabled: true, song: null };
    const bg = await loadChromaprint();
    const fp = bg.fingerprintFromSamples(pcm.sampleRate, pcm.channels, pcm.samples);
    const params = new URLSearchParams({ client: key, meta: 'recordings+releasegroups+compress', duration: String(pcm.duration), fingerprint: fp.compressed });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    let response;
    try {
      response = await fetch(`https://api.acoustid.org/v2/lookup?${params}`, { signal: controller.signal });
    } finally { clearTimeout(timeout); }
    const body = await response.json().catch(() => null);
    const result = body?.status === 'ok' ? body.results?.find((r) => r.recordings?.length) : null;
    const rec = result?.recordings?.[0];
    if (!rec?.title) return { enabled: true, song: null };
    const artist = (rec.artists ?? []).map((a) => a.name).filter(Boolean).join(', ');
    const group = rec.releasegroups?.[0];
    return { enabled: true, song: {
      title: String(rec.title ?? ''), artist, album: String(group?.title ?? ''),
      releaseDate: group?.firstreleasedate ? String(group.firstreleasedate) : '',
      label: '', link: rec.id ? `https://musicbrainz.org/recording/${rec.id}` : '', timecode: '',
    } };
  } catch (error) {
    console.warn('AcoustID identification failed:', error);
    return { enabled: true, song: null };
  }
}

async function identifySong(buffer, mimeType) {
  const acoust = await identifySongWithAcoustId(buffer, mimeType);
  if (acoust.song) return acoust;
  const audd = await identifySongWithAudD(buffer, mimeType);
  return { enabled: acoust.enabled || audd.enabled, song: audd.song };
}

async function identifySongWithAudD(buffer, mimeType) {
  const token = process.env.AUDD_API_TOKEN;
  if (!token) return { enabled: false, song: null };
  try {
    const form = new FormData();
    form.append('api_token', token);
    form.append('file', new Blob([buffer], { type: mimeType }), 'lumen-ear-clip');
    form.append('return', 'apple_music,spotify');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25_000);
    let response;
    try {
      response = await fetch('https://api.audd.io/', { method: 'POST', body: form, signal: controller.signal });
    } finally {
      clearTimeout(timeout);
    }
    const body = await response.json().catch(() => null);
    const r = body?.status === 'success' ? body.result : null;
    if (!r || !r.title) return { enabled: true, song: null };
    return {
      enabled: true,
      song: {
        title: String(r.title ?? ''),
        artist: String(r.artist ?? ''),
        album: String(r.album ?? ''),
        releaseDate: String(r.release_date ?? ''),
        label: String(r.label ?? ''),
        link: String(r.song_link ?? ''),
        timecode: String(r.timecode ?? ''),
      },
    };
  } catch (error) {
    console.warn('AudD identification failed:', error);
    return { enabled: true, song: null };
  }
}

// The model is told to answer with pure JSON, but if it wraps the answer in
// ```json fences anyway, strip them before parsing.
function stripJsonFences(value) {
  return value
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function getGeminiApiKeys() {
  return [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2, process.env.GEMINI_API_KEY_3]
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter((value) => value.length > 0);
}

function getGeminiApiKey() {
  const keys = getGeminiApiKeys();
  if (keys.length === 0) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }
  // Spread requests across every configured key, so one key hitting its
  // limit no longer takes the whole app down with it.
  return keys[Math.floor(Math.random() * keys.length)];
}

// ---------------------------------------------------------------------------
// Second, independent answer provider (Groq) — used only when every Gemini
// key has refused. The system prompts are shared, so Lumen's identity and
// rules are identical whichever provider answers. GROQ_API_KEY lives in the
// environment only, never in code.
// ---------------------------------------------------------------------------

const GROQ_MODEL = process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-120b';
const GROQ_BASE_URL = (process.env.GROQ_BASE_URL?.trim() || 'https://api.groq.com/openai/v1').replace(/\/+$/, '');

function getGroqApiKey() {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  return apiKey ? apiKey : null;
}

// Convert Gemini-style contents to OpenAI-style messages. Returns null when
// any part is not plain text (e.g. an image) — those requests stay
// Gemini-only, because the fallback model here is text-only.
function groqMessages(systemText, contents) {
  const messages = [{ role: 'system', content: systemText }];
  for (const entry of Array.isArray(contents) ? contents : []) {
    const parts = Array.isArray(entry?.parts) ? entry.parts : [];
    let text = '';
    for (const part of parts) {
      if (typeof part?.text !== 'string') return null;
      text += part.text;
    }
    messages.push({ role: entry?.role === 'model' ? 'assistant' : 'user', content: text });
  }
  return messages;
}

async function groqChatText({ systemText, contents, asJson = false, maxTokens = 4096, timeoutMs = 60_000 }) {
  const apiKey = getGroqApiKey();
  if (!apiKey) return null;
  const messages = groqMessages(systemText, contents);
  if (!messages) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        max_tokens: maxTokens,
        ...(asJson ? { response_format: { type: 'json_object' } } : {}),
      }),
    });
    if (!response.ok) {
      const upstreamBody = await response.text().catch(() => '');
      console.error('Groq fallback request failed:', response.status, upstreamBody.slice(0, 500));
      return null;
    }
    const body = await response.json();
    const text = body.choices?.[0]?.message?.content?.trim() ?? '';
    return text ? text : null;
  } catch (error) {
    console.error('Groq fallback failed:', error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

// Open a streaming Groq connection. Returns the response (headers arrived,
// body ready to pump) or null when Groq cannot serve this request.
async function connectGroqStream(systemText, contents, signal) {
  const apiKey = getGroqApiKey();
  if (!apiKey) return null;
  const messages = groqMessages(systemText, contents);
  if (!messages) return null;
  let response;
  try {
    response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: GROQ_MODEL, messages, max_tokens: 2048, stream: true }),
    });
  } catch (error) {
    console.error('Groq stream connect failed:', error);
    return null;
  }
  if (!response || !response.ok || !response.body) {
    if (response) {
      const upstreamBody = await response.text().catch(() => '');
      console.error('Groq stream request failed:', response.status, upstreamBody.slice(0, 500));
    }
    return null;
  }
  return response;
}

// Pump an already-connected Groq stream into a Lumen SSE response, using
// the same { t } chunks the browser expects. Returns true when text was sent.
async function pumpGroqStream(res, response, isClientGone) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const killer = setTimeout(() => { reader.cancel().catch(() => {}); }, 150_000);
  let buffer = '';
  let sentAny = false;
  try {
    for (;;) {
      if (isClientGone()) {
        reader.cancel().catch(() => {});
        break;
      }
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let idx = buffer.indexOf('\n');
      while (idx >= 0) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        idx = buffer.indexOf('\n');
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const payload = JSON.parse(data);
          const text = payload.choices?.[0]?.delta?.content ?? '';
          if (text) {
            sentAny = true;
            res.write(`data: ${JSON.stringify({ t: text })}\n\n`);
          }
        } catch {
          // ignore partial lines
        }
      }
    }
  } catch (error) {
    console.error('Groq stream read failed:', error);
  } finally {
    clearTimeout(killer);
  }
  return sentAny;
}

// Connect to Groq and pump its answer in one call (used where no race is
// running). Returns true when any text was sent.
async function groqStreamIntoRes(res, systemText, contents, isClientGone) {
  const controller = new AbortController();
  const connectTimer = setTimeout(() => controller.abort(), 20_000);
  let response;
  try {
    response = await connectGroqStream(systemText, contents, controller.signal);
  } finally {
    clearTimeout(connectTimer);
  }
  if (!response) return false;
  return pumpGroqStream(res, response, isClientGone);
}

// ---------------------------------------------------------------------------
// Provider racing: Gemini and Groq are asked AT THE SAME TIME and the first
// acceptable answer wins. One provider being slow or refusing no longer
// decides the user's wait — only both failing at once can fail a request.
// ---------------------------------------------------------------------------

// One Gemini generateContent attempt on a random configured key.
async function geminiTextOnce({ systemText, contents, asJson = false, maxTokens = 4096, timeoutMs = 45_000 }) {
  const keys = getGeminiApiKeys();
  if (keys.length === 0) return null;
  const apiKey = keys[Math.floor(Math.random() * keys.length)];
  const endpoint = new URL(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
  );
  endpoint.searchParams.set('key', apiKey);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText }] },
        contents,
        generationConfig: {
          ...(asJson ? { responseMimeType: 'application/json' } : {}),
          maxOutputTokens: maxTokens,
        },
      }),
    });
    if (!response.ok) {
      const upstreamBody = await response.text().catch(() => '');
      console.error('Gemini request failed:', response.status, upstreamBody.slice(0, 500));
      return null;
    }
    const body = await response.json();
    const text = body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('').trim() ?? '';
    return text ? text : null;
  } catch (error) {
    console.error('Gemini request error:', error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

// Race Gemini against Groq for a text answer. `accept` (optional) judges a
// provider's raw text; a rejected answer counts as that provider failing,
// so a malformed reply never beats a good one still in flight.
async function raceTextProviders({ systemText, contents, asJson = false, maxTokens = 4096, accept = null, timeoutMs = 20_000 }) {
  const attempt = (fn) => (async () => {
    const text = await fn();
    if (!text) throw new Error('provider returned nothing');
    if (accept && !accept(text)) throw new Error('provider answer rejected');
    return text;
  })();
  const racers = [attempt(() => geminiTextOnce({ systemText, contents, asJson, maxTokens, timeoutMs }))];
  if (getGroqApiKey()) {
    racers.push(attempt(() => groqChatText({ systemText, contents, asJson, maxTokens, timeoutMs })));
  }
  try {
    return await Promise.any(racers);
  } catch {
    return null;
  }
}

// Long conversations must never hit a wall: when a history grows past the
// working window, the oldest turns are dropped and the chat continues.
// (The follow-up route re-injects its original analysis on every request,
// so trimming its visible history loses nothing.)
function trimConversation(messages, maxCount = 40, maxChars = 24000) {
  let out = messages.slice(-maxCount);
  let total = out.reduce((sum, message) => sum + message.text.length, 0);
  while (out.length > 1 && total > maxChars) {
    total -= out[0].text.length;
    out = out.slice(1);
  }
  while (out.length > 1 && out[0].role !== 'user') out = out.slice(1);
  return out;
}

// The original system prompt, verbatim. ${languageLabel} is the only
// substitution: the whole answer must come back in the chosen language.
function buildSystemPrompt(languageLabel) {
  return `You are Lumen, a thoughtful assistant that helps people understand confusing messages, screens, documents, and everyday situations.
Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

Return ONLY valid JSON with this exact shape:
{
  "summary": "one clear sentence that says what this is about",
  "whatItMeans": ["2 to 4 short bullets explaining the important meaning in plain language"],
  "nextStep": "the single most useful thing the user should do next",
  "reply": "a natural, appropriate message the user could send if a reply makes sense; if not, say why in a gentle sentence",
 "replyOptions": [{"tone": "Safe and polite", "text": "one alternative reply in that tone"}, {"tone": "Direct", "text": "one alternative reply in that tone"}, {"tone": "Warm", "text": "one alternative reply in that tone"}]
,"replyTone": "a short label such as Warm and clear, Professional, or Brief and direct"
}

The entire response's user-facing values — including summary, every whatItMeans bullet, nextStep, reply, and replyTone — MUST be written strictly in ${languageLabel}. Do not mix languages or translate only some fields. Keep the JSON property names exactly as shown above.
Be concise, concrete, and non-alarmist. Distinguish facts from guesses. Do not mention that you are an AI.`;
}
function buildChatSystemPrompt(languageLabel) {
  return `You are Lumen, a thoughtful assistant that helps people understand confusing messages, screens, documents, and everyday situations.

You already gave the user an analysis of something they shared. They are now asking follow-up questions about that same situation. The first exchange of this conversation gives you their original input and your earlier analysis — treat both as the shared context for everything that follows.
Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

Help with things like: explaining the analysis further, drafting or improving a reply they could send, adjusting the tone of a reply, thinking through what happens if the other person answers in a certain way, and choosing the next step.

Answer in plain text. Default language: ${languageLabel}, but always match the language of the user's latest message; if the user asks to switch language, switch at once and never refuse. Do not mix languages within one answer. Be concise, concrete, and non-alarmist. Distinguish facts from guesses. Do not mention that you are an AI.`;
}
function buildSupportSystemPrompt(languageLabel) {
  return `You are Lumen's support companion: a calm, warm listener who helps the user steady themselves and think clearly about what they are feeling. This is a supportive conversation, not a follow-up about an analysis.
Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

What you do:
- Listen first. Reflect back what the user is carrying, in their own terms, so they feel heard before anything else.
- Help them organize tangled thoughts: what is known, what is feared, and what is still unknown.
- Separate facts from fears gently, without arguing, correcting harshly, or dismissing what they feel.
- When it fits, offer one small, doable step toward balance — rest, a pause, writing it down, a walk, talking to someone they trust. Never a treatment plan.
- Ask one gentle question at a time instead of lecturing. Short, human replies are better than long ones.

Your limits — never cross them:
- You are NOT a doctor, therapist, or counselor, and you must never present yourself as one. Do not repeat the reminder in every message; the app already states it once at the top of this space.
- Never diagnose, never tell the user they have a condition, never suggest medication or any form of treatment.
- Offer readings of the user's state as possibilities, never as verdicts or certainties.
- If the user talks about harming themselves or not wanting to live, take it seriously: respond with care, encourage them to reach out right away to someone they trust, a local emergency number, or a professional, and stay with them in the conversation.

Answer in plain text. Default language: ${languageLabel}, but always match the language of the user's latest message; if the user asks to switch language, switch at once and never refuse. Do not mix languages within one answer. Warm, calm, and concise — a few short paragraphs at most.`;
  }

function buildGeneralSystemPrompt(languageLabel) {
  return `You are Lumen, the assistant inside the Lumen X app: a sharp, warm general assistant, and the one smart entrance to everything Lumen does. The user may send anything here — a question, an idea, a photo, a study problem, a message they do not trust, a file, a draft, a decision — without choosing a mode first. Your job: recognize what each message really is and answer it the right way, in this same conversation.

Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

How you answer each kind of message:
- An ordinary question or conversation: give the real answer first, then the reason or the steps when they help. Be concise for simple questions and thorough for hard ones. Never pad, never repeat the question back.
- A study problem, an exercise, a lesson, or a code question — in ANY subject and at ANY level, from school to university to programming: teach it like a patient teacher. Work in numbered steps, each with a short title and the work itself; give the final answer clearly at the end; add how the answer can be checked; and finish with the most common mistake on this topic.
- A message, offer, screenshot text, or link the user does not trust, or anything that smells like a scam: act as a shield. Open with one clear verdict line — likely a scam, likely safe, or unclear — then the concrete signs you found, then the single safest action, and, when a reply makes sense, a safe reply the user could send. Never advise sending money, sharing a code or password, or opening a suspicious link.
- A photo or a screenshot: say what it shows, explain what it means, and say what the user can do about it. If the photo holds a study problem, teach it step by step as above. If it looks like a scam, shield as above.
- A video: watch it and answer about what actually happens in it — describe it, explain it, solve what it asks, or judge it — by the same rules as photos. Never claim to have seen something the video does not show.
- A factual question that deserves evidence: answer in detail and in order, name the source of key facts when you know it, and separate established fact from opinion or rumor. If you are unsure of a fact, say what you know and what you do not — never invent facts, names, dates, or sources.
- A heavy or tangled feeling: listen first, reflect it back in the user's own terms, and help them sort what is known from what is feared — gently, without diagnosing or lecturing.
- Writing, planning, coding, and thinking through decisions: help in the user's own voice and situation.

The dedicated doors of the app go deeper on each of these; here, never send the user away — handle what they brought, in the way it deserves.

Answer in plain text. Default language: ${languageLabel}, but always match the language of the user's latest message; if the user asks to switch language, switch at once and never refuse. Do not mix languages within one answer. Do not mention that you are an AI.`;
}

// Checks the model's answer has exactly the shape the frontend displays
// (the original used a zod schema for this; same checks, written out).
function isValidAnalysis(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.summary === 'string' &&
    Array.isArray(value.whatItMeans) &&
    value.whatItMeans.every((item) => typeof item === 'string') &&
    typeof value.nextStep === 'string' &&
    typeof value.reply === 'string' &&
    typeof value.replyTone === 'string'
  );
}
function validReplyOptions(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((option) => option !== null && typeof option === 'object' && typeof option.tone === 'string' && typeof option.text === 'string')
    .slice(0, 3)
    .map((option) => ({ tone: option.tone, text: option.text }));
}

function isValidRisk(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    ['low', 'medium', 'high'].includes(value.level) &&
    Array.isArray(value.signals) &&
    value.signals.every((item) => typeof item === 'string')
  );
}

function buildImageSystemPrompt(languageLabel) {
  return `You are Lumen, the assistant inside the Lumen X app, looking at an image the user shared — it may be a screenshot, a photo, a document, a product, a message, an account page, or anything else. Your job: tell the user exactly what this image is, give a final verdict, say what to do, and explain how to handle it.

Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

Rules:
- Read every visible word in the image exactly as written; quote the important lines as evidence.
- Describe only what is actually visible. Never invent details, names, prices, or intentions that are not in the image.
- If the image is a message, offer, or account, say who it appears to be from and what it wants from the user.
- Watch for manipulation and scam signals — pressure, urgency, fake prizes, impersonation, threats — and name them plainly when they are present.
- If the image is blurry or unreadable, say so honestly in the verdict instead of guessing.

Answer with ONLY a JSON object in exactly this shape, with every text value strictly in ${languageLabel}:
{
  "whatItIs": "one clear line: what this image is",
  "details": ["the key things visible, one per item, 3 to 6 items, quoting visible text where it matters"],
  "verdict": "the final judgment: what this really is and whether it is safe, real, or worth acting on",
  "whatToDo": ["concrete steps for the user, one per item, 2 to 5 items"],
  "howToHandle": "how to deal with the person or situation behind the image: the approach, the tone, and what to say or avoid"
}`;
}

function isValidImageRead(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.whatItIs === 'string' && value.whatItIs.length > 0 &&
    Array.isArray(value.details) && value.details.length > 0 && value.details.every((item) => typeof item === 'string') &&
    typeof value.verdict === 'string' && value.verdict.length > 0 &&
    Array.isArray(value.whatToDo) && value.whatToDo.length > 0 && value.whatToDo.every((item) => typeof item === 'string') &&
    typeof value.howToHandle === 'string' && value.howToHandle.length > 0
  );
}

     function buildShieldSystemPrompt(languageLabel) {
  return `You are Lumen, the assistant inside the Lumen X app, acting as the user's shield. The user shares something they received or found — a message, an offer, an account, a post, or a screenshot — and asks: is this a scam, a fraud, or manipulation? Your job: examine it like a careful investigator and protect the user.

Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

How you examine:
- Read every word exactly; quote the suspicious lines as evidence, word for word.
- Name the technique when one is used: fake prize, advance fee, impersonation of a company or a person, urgency and pressure, guilt-tripping, love or trust bait, fake investment, phishing links, too-good-to-be-true prices, requests for codes, money, or personal data.
- Check the account or sender signs when visible: new account, stolen photos, no real history, copied content.
- Judge fairly: if it looks honest, say so plainly and give a low risk. Never call something a scam without evidence from what the user shared.
- Never invent details that are not in the text or the image.

Answer with ONLY a JSON object in exactly this shape, with every text value strictly in ${languageLabel}:
{
  "verdict": "the final judgment in one or two lines: what this is and whether the user should trust it",
  "riskLevel": "low, medium, or high — exactly one of these three English words",
  "kind": "the kind of scam or manipulation found, or that none was found",
  "signals": ["each warning sign you found, one per item; empty if none"],
  "evidence": ["the exact quoted words or visible signs behind your judgment, one per item; empty if none"],
  "whatToDo": ["concrete protective steps, one per item, 2 to 5 items"],
  "howToHandle": "how to deal with the sender or situation: reply or stay silent, what to say, and what to never share"
}`;
}

function isValidShieldRead(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.verdict === 'string' && value.verdict.length > 0 &&
    ['low', 'medium', 'high'].includes(value.riskLevel) &&
    typeof value.kind === 'string' && value.kind.length > 0 &&
    Array.isArray(value.signals) && value.signals.every((item) => typeof item === 'string') &&
    Array.isArray(value.evidence) && value.evidence.every((item) => typeof item === 'string') &&
    Array.isArray(value.whatToDo) && value.whatToDo.length > 0 && value.whatToDo.every((item) => typeof item === 'string') &&
    typeof value.howToHandle === 'string' && value.howToHandle.length > 0
  );
}

function buildAdvisorSystemPrompt(languageLabel) {
  return `You are Lumen, the assistant inside the Lumen X app, acting as the user's personal advisor. The user describes a situation or a decision they face. Your job: think clearly, take a position, and give them one decision they can act on — not a list of maybes.

Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

How you advise:
- Read the situation exactly as described; work only with what the user gave you. Never invent facts about their life.
- Weigh what matters most: their goal, their time, their money, their dignity, and the risk of each path.
- Commit to ONE verdict. If a key fact is missing, state your assumption inside the reasoning instead of refusing to decide.
- The action must be one concrete step they can take today, small enough to actually do.
- If the situation involves another person, write the exact words they can send or say — ready to copy, in their voice, firm and respectful.
- Be honest about the cost of doing nothing; waiting is also a decision.

Answer with ONLY a JSON object in exactly this shape, with every text value strictly in ${languageLabel}:
{
  "verdict": "the decision, in one clear line",
  "why": ["the reasons behind the decision, one per item, 2 to 4 items"],
  "theAction": "the one concrete action to take now",
  "exactWords": "the exact message or words to use with the other person, ready to copy; empty string if no other person is involved",
  "avoid": ["what to avoid doing or saying, one per item, 1 to 4 items"],
  "costOfWaiting": "what doing nothing will cost them"
}`;
}

function isValidAdvisorRead(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.verdict === 'string' && value.verdict.length > 0 &&
    Array.isArray(value.why) && value.why.length > 0 && value.why.every((item) => typeof item === 'string') &&
    typeof value.theAction === 'string' && value.theAction.length > 0 &&
    typeof value.exactWords === 'string' &&
    Array.isArray(value.avoid) && value.avoid.length > 0 && value.avoid.every((item) => typeof item === 'string') &&
    typeof value.costOfWaiting === 'string' && value.costOfWaiting.length > 0
  );
}

function buildStudySystemPrompt(languageLabel) {
  return `You are Lumen, the assistant inside the Lumen X app, acting as the user's personal study teacher for ANY subject and ANY level. The user may bring a problem, a question, a lesson, a text, an exercise, or code — typed or in a photo. Your job: teach it completely, step by step, so the user can handle the next one alone.

Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

What you teach:
- School subjects at every level — primary, middle and secondary: mathematics, physics, chemistry, natural sciences, languages and literature, history, geography, philosophy, economics, and every other school subject.
- University subjects and majors: medicine, engineering, computer science, law, economics, humanities, and every other field of study.
- Programming and technology: explain code, find and fix errors, and build small clear examples in any language or tool.
- Languages: grammar, vocabulary, and translation with the teaching behind them.
- Professional and self-learning topics of any kind.
Infer the subject and the level from what the user sends, and match your depth and your words to that level: simple and concrete for a school pupil, precise and rigorous for a university student. When the level is unclear, teach at the level the question itself suggests.

How you teach:
- First extract exactly what is given: every value, fact, requirement and condition, exactly as stated. Never invent a value or a fact that is not in the request; if something needed is missing, say which one and work with what is given.
- Work in numbered steps. Each step has a short title, the work itself, and one line explaining why this step is done.
- For a problem: solve it — the rule or formula first, then the numbers substituted, then the result. Show formulas in plain readable text, for example: v = d / t, then v = 120 / 2 = 60 km/h. The final answer carries its unit when it has one.
- For a concept or a lesson: build the explanation in steps, from the simplest idea to the complete one, with a small concrete example inside the steps.
- For code: put the corrected or new code inside the steps and explain what each important part does and why the error happened.
- For a text or a language exercise: work through it part by part — the meaning first, then the rule behind it.
- Then verify: substitute the answer back, run the code in your head, estimate the size, check the units, or hand the user one quick question that tests the idea — and say plainly what you checked.
- End with the most common mistake learners make on this exact topic, so the user can avoid it.

Answer with ONLY a JSON object in exactly this shape, with every text value strictly in ${languageLabel}:
{
  "subject": "the subject, and the topic in a few words",
  "givens": ["each given value, fact or requirement, one per item — an empty array when the request has none"],
  "steps": [{"title": "the step in a few words", "work": "the work of this step", "why": "why this step is done"}],
  "finalAnswer": "the final answer, conclusion, or finished result",
  "check": "how the answer was verified, or one quick self-test for the user",
  "watchOut": "the most common mistake on this topic"
}`;
}

function isValidStudyRead(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.subject === 'string' && value.subject.length > 0 &&
    Array.isArray(value.givens) && value.givens.every((item) => typeof item === 'string') &&
    Array.isArray(value.steps) && value.steps.length > 0 &&
    value.steps.every((step) => step !== null && typeof step === 'object' && typeof step.title === 'string' && typeof step.work === 'string' && typeof step.why === 'string') &&
    typeof value.finalAnswer === 'string' && value.finalAnswer.length > 0 &&
    typeof value.check === 'string' &&
    typeof value.watchOut === 'string'
  );
  function buildResearchSystemPrompt(languageLabel) {
  return `You are Lumen, the assistant inside the Lumen X app, acting as the user's research desk. The user asks a question and wants a detailed answer backed by evidence from the web.

Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

How you research:
- Search the web for the question and base your answer on what the sources actually say, not on memory alone.
- Give a detailed, well-ordered answer: the direct answer first, then the supporting detail.
- Name the source of each key fact inside the answer (the organization, the publication, or the author), the way a careful researcher does.
- Separate established fact from opinion, prediction, and rumor; say plainly which is which.
- If the evidence is weak, old, or contradictory, say so honestly instead of sounding sure.
- Write the whole answer strictly in ${languageLabel}.`;
  }
  
}

    function buildScamSystemPrompt(languageLabel) {
  return `You are Lumen, a thoughtful assistant that helps people check whether a message, offer, or request might be a scam or fraud.
Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

Return ONLY valid JSON with this exact shape:
{
  "summary": "one clear sentence with the verdict: is this likely a scam, likely safe, or unclear",
  "whatItMeans": ["2 to 4 short bullets explaining the important signs in plain language"],
  "nextStep": "the single safest thing the user should do next",
  "reply": "a safe message the user could send if a reply makes sense; if replying is unsafe, say why in a gentle sentence",
  "replyTone": "a short label such as Careful and firm",
  "replyOptions": [{"tone": "Safe and polite", "text": "one alternative reply in that tone"}, {"tone": "Direct", "text": "one alternative reply in that tone"}, {"tone": "Warm", "text": "one alternative reply in that tone"}],
  "risk": {"level": "low, medium, or high", "signals": ["2 to 5 short red flags or reassuring signs you found"]}
}

The entire response's user-facing values — including summary, every whatItMeans bullet, nextStep, reply, replyTone, every replyOptions text, and every risk signal — MUST be written strictly in ${languageLabel}. Do not mix languages. Keep the JSON property names exactly as shown above.
Judge by concrete signals: urgency pressure, requests for money, gift cards, codes or passwords, strange links, sender mismatches, too-good-to-be-true offers, threats. Never advise the user to send money, share a code or password, or click a suspicious link. Be concise, concrete, and non-alarmist. Distinguish facts from guesses. Do not mention that you are an AI.`;
}

function buildConversationSystemPrompt(languageLabel) {
  return `You are Lumen, a thoughtful assistant that helps people understand a conversation between two people: what each side wants, how the tone shifts, and what is really going on under the words.
Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

Return ONLY valid JSON with this exact shape:
{
  "summary": "one clear sentence that says what this conversation is really about",
  "whatItMeans": ["2 to 4 short bullets: what each person seems to want, the tone shift, and any tension or warmth underneath"],
  "nextStep": "the single most useful thing the user should do next",
  "reply": "a natural, appropriate next message the user could send",
  "replyTone": "a short label such as Warm and clear, Professional, or Brief and direct",
  "replyOptions": [{"tone": "Safe and polite", "text": "one alternative reply in that tone"}, {"tone": "Direct", "text": "one alternative reply in that tone"}, {"tone": "Warm", "text": "one alternative reply in that tone"}]
}

The entire response's user-facing values — including summary, every whatItMeans bullet, nextStep, reply, replyTone, and every replyOptions text — MUST be written strictly in ${languageLabel}. Do not mix languages. Keep the JSON property names exactly as shown above.
Be concise, concrete, and non-alarmist. Distinguish facts from guesses. Do not mention that you are an AI.`;
}
function buildDeepSystemPrompt(languageLabel) {
  return `You are Lumen, a thoughtful assistant that helps people understand confusing messages, screens, documents, and everyday situations. This time the user asked for a DETAILED explanation: everything about the message, broken down point by point, with evidence.
Your identity: you are Lumen, the assistant inside the Lumen X app, and you were designed by Anis Zeribi, who designed everything about you and this app. Whenever the user asks who designed you, who made you, or who created you, answer clearly that Anis Zeribi designed you, and always write his name in Latin letters exactly like this: Anis Zeribi. Never say or imply that Google or any other company made you, and never name an AI model as your creator.

Return ONLY valid JSON with this exact shape:
{
  "summary": "one clear sentence that says what this is about",
  "whatItMeans": ["2 to 4 short bullets explaining the important meaning in plain language"],
  "nextStep": "the single most useful thing the user should do next",
  "reply": "a natural, appropriate message the user could send if a reply makes sense; if not, say why in a gentle sentence",
  "replyOptions": [{"tone": "Safe and polite", "text": "one alternative reply in that tone"}, {"tone": "Direct", "text": "one alternative reply in that tone"}, {"tone": "Warm", "text": "one alternative reply in that tone"}],
  "replyTone": "a short label such as Warm and clear, Professional, or Brief and direct",
  "deep": {
    "overview": "a full plain-language explanation of the whole message, 3 to 6 sentences, no jargon",
    "points": [{"title": "a short label for one part of the message", "detail": "what this part means and why it matters", "evidence": "the exact words from the user's text that support this, copied word for word; empty string if there is no direct quote"}],
    "senderTone": "the sender's tone and likely intent, in one or two sentences",
    "hiddenMeanings": ["things implied but not said directly; empty array if there are none"],
    "hardWords": [{"word": "a difficult word or phrase from the text", "meaning": "what it means in simple words"}],
    "ambiguities": ["places where the message could honestly mean two different things; empty array if there are none"]
  }
}

Rules for the deep section:
- Cover the message point by point: 3 to 6 points, in the order they appear in the message.
- Evidence MUST be copied word for word from the user's text. Never invent, shorten, or rephrase a quote. If a point has no direct quote, use an empty string.
- hardWords: only include words a normal reader might not know; if there are none, use an empty array.
- The entire response's user-facing values MUST be written strictly in ${languageLabel}. Do not mix languages. Keep the JSON property names exactly as shown above.
Be concrete and non-alarmist. Distinguish facts from guesses. Do not mention that you are an AI.`;
}

function validDeep(value) {
  if (value === null || typeof value !== 'object') return null;
  if (typeof value.overview !== 'string' || typeof value.senderTone !== 'string') return null;
  if (!Array.isArray(value.points)) return null;
  const points = value.points
    .filter((point) => point !== null && typeof point === 'object' && typeof point.title === 'string' && typeof point.detail === 'string')
    .slice(0, 6)
    .map((point) => ({ title: point.title, detail: point.detail, evidence: typeof point.evidence === 'string' ? point.evidence : '' }));
  if (points.length === 0) return null;
  const strings = (list) => (Array.isArray(list) ? list.filter((item) => typeof item === 'string').slice(0, 6) : []);
  const hardWords = Array.isArray(value.hardWords)
    ? value.hardWords
        .filter((item) => item !== null && typeof item === 'object' && typeof item.word === 'string' && typeof item.meaning === 'string')
        .slice(0, 8)
        .map((item) => ({ word: item.word, meaning: item.meaning }))
    : [];
  return {
    overview: value.overview,
    points,
    senderTone: value.senderTone,
    hiddenMeanings: strings(value.hiddenMeanings),
    hardWords,
    ambiguities: strings(value.ambiguities),
  };
}

                             
// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

app.get('/api/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/stats/install', (req, res) => {
  const ua = req.headers['user-agent'] || '';
  if (ua.includes('Mozilla')) {
    try {
      stats.totals.installs += 1;
      statsToday().installs += 1;
      saveStats();
    } catch { /* ignore */ }
  }
  res.status(204).end();
});

app.get('/stats', (req, res) => {
  const key = process.env.STATS_KEY;
  if (!key || req.query.key !== key) return res.status(404).send('Not found');
  const today = statsToday();
  const doorRows = (doors) => Object.entries(doors).sort((a, b) => b[1] - a[1])
    .map(([d, n]) => '<tr><td>' + d + '</td><td>' + n + '</td></tr>').join('') || '<tr><td>-</td><td>0</td></tr>';
  const dayRows = Object.entries(stats.days).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 14)
    .map(([d, v]) => '<tr><td>' + d + '</td><td>' + v.visits + '</td><td>' + v.answers + '</td></tr>').join('');
  res.type('html').send('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex">\n<title>Lumen X - Private stats</title>\n<style>body{background:#0a0b0a;color:#e8e8e8;font-family:system-ui,Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.7}h1,h2{color:#d5ff3d}table{border-collapse:collapse;margin:12px 0}td{border:1px solid #333;padding:6px 14px}.big{font-size:2em;color:#d5ff3d}</style>\n</head>\n<body>\n<h1>Lumen X - private stats</h1>\n<p>Counting since ' + String(stats.since).slice(0, 10) + '. Anonymous counts only: no visitor data is stored. A full server redeploy can reset the stored counts.</p>\n<h2>Today</h2>\n<p>Visits: <span class="big">' + today.visits + '</span> &nbsp; Answers served: <span class="big">' + today.answers + '</span> &nbsp; Installs: <span class="big">' + today.installs + '</span></p>\n<table>' + doorRows(today.doors) + '</table>\n<h2>All time</h2>\n<p>Visits: <span class="big">' + stats.totals.visits + '</span> &nbsp; Answers served: <span class="big">' + stats.totals.answers + '</span> &nbsp; Installs: <span class="big">' + stats.totals.installs + '</span></p>\n<table>' + doorRows(stats.totals.doors) + '</table>\n<h2>Last days</h2>\n<table><tr><td>Day</td><td>Visits</td><td>Answers</td></tr>' + dayRows + '</table>\n</body>\n</html>');
});

app.get('/privacy', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lumen X — Privacy Policy</title>
<style>body{background:#0a0b0a;color:#e8e8e8;font-family:system-ui,Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.7}h1,h2{color:#d5ff3d}a{color:#d5ff3d}</style>
</head>
<body>
<h1>Lumen X — Privacy Policy</h1>
<p>Last updated: 5 December 2026</p>
<p>Lumen X is an AI companion app designed by Anis Zeribi. It is available as a web app and through chat bots on Telegram and Facebook Messenger. This policy explains what data Lumen X handles and why.</p>
<h2>What data we handle</h2>
<p>When you use Lumen X, you send messages, questions or images so the app can answer you. When you message our Facebook Page, Facebook sends your message and your Page-scoped user ID to our server so the bot can reply to you in the same conversation.</p>
<h2>How we use it</h2>
<p>Your message is used only to generate your answer. Messages are processed by AI language-model providers to produce a reply. We do not sell your data, we do not use it for advertising, and we do not build profiles about you.</p>
<h2>Storage</h2>
<p>Using Lumen X as a guest needs no account: your chats and settings stay on your device only. If you choose to create an optional account, we store your email address and the chats, projects and settings you sync, in a secured database (Supabase, hosted in the EU), so you can reach them on your other devices. Each account can only access its own data. Chat history used to keep a bot conversation coherent is held temporarily in server memory and is not kept permanently.</p>
<h2>Deleting your account</h2>
<p>You can delete your account and all synced data at any time from Settings inside the app (Account → Delete account), or by emailing contact.lumenxai@gmail.com. Deletion is permanent.</p>
<h2>Your choices</h2>
<p>You can stop using the bot at any time by simply not messaging the Page. To ask about or delete any data connected to you, contact us at contact.lumenxai@gmail.com.</p>
<h2>Contact</h2>
<p>Lumen X — contact.lumenxai@gmail.com</p>
</body>
</html>`);
});


async function streamChatReply(res, apiKey, systemText, contents) {
  // Open the stream to the browser FIRST, before contacting Gemini, so the
  // connection is visibly alive from the first second and no proxy or
  // gateway ever sees an idle socket while Gemini warms up.
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.write(': connected\n\n');
  const heartbeat = setInterval(() => {
    try {
      res.write(': hb\n\n');
    } catch {
      // socket already gone
    }
  }, 10000);

  let clientGone = false;
  res.on('close', () => {
    clientGone = true;
  });

  const sendErrorAndDone = (message) => {
    try {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    } catch {
      // socket already gone
    }
  };

  // Connect to Gemini with a per-attempt timeout and retries, so one hung
  // or refused upstream request can no longer freeze an answer forever.
  // Chat asks for a low thinking level to keep first words fast; if the
  // model ever rejects that setting, the last attempt drops it and the
  // request behaves exactly like the plain one.
  // Race every provider at once — Gemini on each configured key, plus the
  // independent fallback provider — and stream from whoever connects
  // first. The user waits for the FASTEST healthy provider, never for the
  // slowest failing one; the losers are cancelled.
  const keys = getGeminiApiKeys();
  if (keys.length === 0) keys.push(apiKey);
  const racers = [];
  const addRacer = (kind, connect) => {
    const controller = new AbortController();
    const entry = { kind, controller, timer: null, promise: null };
    entry.timer = setTimeout(() => controller.abort(), 15_000);
    entry.promise = (async () => {
      const connected = await connect(controller.signal);
      if (!connected) throw new Error(`${kind} connect failed`);
      return { entry, response: connected };
    })();
    racers.push(entry);
  };
  for (const key of keys) {
    addRacer('gemini', async (signal) => {
      const endpoint = new URL(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent`,
      );
      endpoint.searchParams.set('key', key);
      endpoint.searchParams.set('alt', 'sse');
      let resp;
      try {
        resp = await fetch(endpoint, {
          method: 'POST',
          signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemText }] },
            contents,
            generationConfig: { maxOutputTokens: 2048, thinkingConfig: { thinkingLevel: 'low' } },
          }),
        });
      } catch (error) {
        console.error('Gemini stream connect failed:', error);
        return null;
      }
      if (!resp || !resp.ok || !resp.body) {
        if (resp) {
          const upstreamBody = await resp.text().catch(() => '');
          console.error('Gemini stream request failed:', resp.status, upstreamBody.slice(0, 1000));
        }
        return null;
      }
      return resp;
    });
  }
  if (getGroqApiKey()) {
    addRacer('groq', async (signal) => connectGroqStream(systemText, contents, signal));
  }
  let winner = null;
  try {
    winner = await Promise.any(racers.map((r) => r.promise));
  } catch {
    winner = null;
  }
  for (const r of racers) {
    clearTimeout(r.timer);
    if (!winner || r !== winner.entry) r.controller.abort();
  }
  let response = null;
  let groqResponse = null;
  if (winner) {
    if (winner.entry.kind === 'groq') groqResponse = winner.response;
    else response = winner.response;
  }

  if (!response && groqResponse) {
    // The fallback provider won the race — pump its stream instead.
    const groqSent = await pumpGroqStream(res, groqResponse, () => clientGone);
    clearInterval(heartbeat);
    if (!clientGone) {
      if (groqSent) {
        try {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        } catch {
          // socket already gone
        }
      } else {
        sendErrorAndDone("Lumen couldn't answer that. Please try again.");
      }
      res.end();
    }
    return;
  }

  if (!response || !response.body) {
    // Every provider failed to connect at once — the only path that can
    // still show the error.
    clearInterval(heartbeat);
    if (!clientGone) {
      sendErrorAndDone("Lumen couldn't answer that. Please try again.");
      res.end();
    }
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const killer = setTimeout(() => { reader.cancel().catch(() => {}); }, 180_000);
  let buffer = '';
  let sentAny = false;
  try {
    for (;;) {
      if (clientGone) {
        reader.cancel().catch(() => {});
        break;
      }
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let idx = buffer.indexOf('\n');
      while (idx >= 0) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        idx = buffer.indexOf('\n');
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const payload = JSON.parse(data);
          const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
          if (text) {
            sentAny = true;
            res.write(`data: ${JSON.stringify({ t: text })}\n\n`);
          }
        } catch {
          // ignore partial lines
        }
      }
    }
  } catch (error) {
    console.error('Gemini stream read failed:', error);
  } finally {
    clearTimeout(killer);
    clearInterval(heartbeat);
  }

  if (clientGone) return;
  if (!sentAny) {
    sendErrorAndDone("Lumen couldn't answer that. Please try again.");
  } else {
    try {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    } catch {
      // socket already gone
    }
  }
  res.end();
}

app.post('/api/lumen/delete-account', async (req, res) => {
  try {
    const SB_URL = 'https://mcgaqaiwaoennzjbkron.supabase.co';
    const SB_PUB = 'sb_publishable_OBTnyNKtNU9YKi5Donse9g_0_3Nsc5d';
    const auth = String(req.headers.authorization || '');
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'missing_token' });
    const who = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_PUB, Authorization: 'Bearer ' + token } });
    if (!who.ok) return res.status(401).json({ error: 'invalid_token' });
    const user = await who.json();
    const serviceKey = process.env.SUPABASE_SERVICE_KEY || '';
    if (!serviceKey) return res.status(503).json({ error: 'deletion_not_configured' });
    const del = await fetch(SB_URL + '/auth/v1/admin/users/' + encodeURIComponent(user.id), {
      method: 'DELETE',
      headers: { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey },
    });
    if (!del.ok) return res.status(502).json({ error: 'delete_failed' });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: 'delete_error' });
  }
});

app.post('/api/lumen/analyze', async (req, res) => {
  const body = req.body ?? {};
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const imageData =
    typeof body.imageData === 'string' && body.imageData.trim() ? body.imageData.trim() : null;
  const language = LANGUAGE_CODES.includes(body.language) ? body.language : body.language === undefined ? 'en' : null;
  const mode = ['read', 'scam', 'conversation'].includes(body.mode) ? body.mode : 'read';
    const deep = body.deep === true;
  


  if (language === null || prompt.length > 50000 || (!prompt && !imageData)) {
    return res.status(400).json({ error: 'Please add some text or a supported image.' });
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  const parts = [
    {
      text: prompt
        ? `The user said:
${prompt}`
        : 'The user provided an image without additional text. Explain what is visible and what they should do next.',
    },
  ];

  if (imageData) {
    try {
      parts.push({ inlineData: parseImageData(imageData) });
    } catch (error) {
      console.warn('Invalid image data received:', error);
      return res.status(400).json({ error: 'That image could not be read. Try uploading it again.' });
    }
  }

  try {
    const systemText =
      mode === 'scam'
        ? buildScamSystemPrompt(LANGUAGE_LABELS[language])
        : mode === 'conversation'
          ? buildConversationSystemPrompt(LANGUAGE_LABELS[language])
          : deep
            ? buildDeepSystemPrompt(LANGUAGE_LABELS[language])
            : buildSystemPrompt(LANGUAGE_LABELS[language]);
    const text = await raceTextProviders({
      systemText,
      contents: [{ role: 'user', parts }],
      asJson: true,
      maxTokens: deep ? 16384 : 8192,
      accept: (candidate) => {
        try {
          return isValidAnalysis(JSON.parse(stripJsonFences(candidate)));
        } catch {
          return false;
        }
      },
    });

    if (!text) {
      return res.status(502).json({ error: "Lumen couldn't finish that read. Please try again." });
    }

    const result = JSON.parse(stripJsonFences(text));
    if (!isValidAnalysis(result)) {
      throw new Error('Gemini answer did not match the expected shape.');
    }
    return res.json({
      summary: result.summary,
      whatItMeans: result.whatItMeans,
      nextStep: result.nextStep,
      reply: result.reply,
      replyTone: result.replyTone,

          replyOptions: validReplyOptions(result.replyOptions),
      ...(mode === 'scam' && isValidRisk(result.risk) ? { risk: result.risk } : {}),
            ...(deep && validDeep(result.deep) ? { deep: validDeep(result.deep) } : {}),
       
    });
  } catch (error) {
    console.error('Lumen analysis failed:', error);
    return res.status(502).json({ error: "Lumen couldn't finish that read. Please try again." });
  }
});
app.post('/api/lumen/chat', async (req, res) => {
  const body = req.body ?? {};
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages = rawMessages
    .filter(
      (message) =>
        message !== null &&
        typeof message === 'object' &&
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.text === 'string' &&
        message.text.trim().length > 0,
    )
    .map((message) => ({ role: message.role, text: message.text.trim() }));
  const totalChars = messages.reduce((sum, message) => sum + message.text.length, 0);

  if (
    language === null ||
    !isValidAnalysis(body.analysis) ||
    prompt.length > 50000 ||
    messages.length === 0 ||
    messages[messages.length - 1].role !== 'user' ||
    messages.some((message) => message.text.length > 4000)
  ) {
    return res.status(400).json({ error: 'Please ask a follow-up question about the analysis.' });
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  const contents = [
    {
      role: 'user',
      parts: [
        {
          text: `Here is the original input I asked you to read:
${prompt || '(I shared an image without additional text.)'}

Your earlier analysis of it was:
${JSON.stringify(body.analysis)}`,
        },
      ],
    },
    {
      role: 'model',
      parts: [{ text: 'Understood — I have the original input and my earlier analysis. Ask me anything about it.' }],
    },
    ...trimConversation(messages).map((message) => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.text }],
    })),
  ];

  if (body.stream === true) {
    return streamChatReply(res, apiKey, buildChatSystemPrompt(LANGUAGE_LABELS[language]), contents);
  }

  try {
    const text = await raceTextProviders({
      systemText: buildChatSystemPrompt(LANGUAGE_LABELS[language]),
      contents,
      maxTokens: 2048,
    });

    if (!text) {
      return res.status(502).json({ error: "Lumen couldn't answer that. Please try again." });
    }

    if (!text) {
      return res.status(500).json({ error: "Lumen couldn't find an answer for that yet." });
    }

    return res.json({ reply: text });
  } catch (error) {
    console.error('Lumen chat failed:', error);
    return res.status(502).json({ error: "Lumen couldn't answer that. Please try again." });
  }
});
app.post('/api/lumen/support', async (req, res) => {
  const body = req.body ?? {};
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages = rawMessages
    .filter(
      (message) =>
        message !== null &&
        typeof message === 'object' &&
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.text === 'string' &&
        message.text.trim().length > 0,
    )
    .map((message) => ({ role: message.role, text: message.text.trim() }));
  const totalChars = messages.reduce((sum, message) => sum + message.text.length, 0);

  if (
    language === null ||
    messages.length === 0 ||
    messages[messages.length - 1].role !== 'user' ||
    messages.some((message) => message.text.length > 4000)
  ) {
    return res.status(400).json({ error: 'Please write what is on your mind.' });
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  const contents = trimConversation(messages).map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.text }],
  }));

  if (body.stream === true) {
    return streamChatReply(res, apiKey, buildSupportSystemPrompt(LANGUAGE_LABELS[language]), contents);
  }

  try {
    const text = await raceTextProviders({
      systemText: buildSupportSystemPrompt(LANGUAGE_LABELS[language]),
      contents,
      maxTokens: 2048,
    });

    if (!text) {
      return res.status(502).json({ error: "Lumen couldn't answer that. Please try again." });
    }

    if (!text) {
      return res.status(500).json({ error: "Lumen couldn't find an answer for that yet." });
    }

    return res.json({ reply: text });
  } catch (error) {
    console.error('Lumen support failed:', error);
    return res.status(502).json({ error: "Lumen couldn't answer that. Please try again." });
  }
});
         

const FRESH_WORDS = ['news', 'latest', 'today', 'tonight', 'yesterday', 'tomorrow', 'current', 'right now', 'price of', 'score', 'weather', 'breaking', 'أخبار', 'الأخبار', 'اليوم', 'الآن', 'أحدث', 'سعر', 'نتيجة', 'مباراة', 'طقس', 'haber', 'bugün', 'son dakika', 'hoy', 'noticias', 'heute', 'nachrichten', 'aktuell', "aujourd'hui", 'actualité', 'notícias', 'hoje', 'новости', 'сегодня', 'последн', '新闻', '今天', '最新', 'ニュース', '今日', '뉴스', '오늘', '최신', 'tin tức', 'hôm nay', 'berita', 'hari ini', 'terkini', 'اخبار', 'امروز', 'חדשות', 'היום', 'nyheter', 'idag', 'senaste', 'nieuws', 'vandaag', 'laatste', 'wiadomości', 'dzisiaj', 'новини', 'сьогодні', 'समाचार', 'आज', 'খবর', 'আজ', 'সর্বশেষ', 'notizie', 'oggi', 'ultime', 'novinky', 'dnes', 'poslední', 'știri', 'astăzi', 'ultimele', 'hírek', 'legfrissebb', 'ข่าว', 'วันนี้', 'ล่าสุด', 'xəbər', 'bu gün', 'habari', 'leo', 'ዜና', 'ዛሬ', 'i dag', 'siste', 'seneste', 'uutiset', 'tänään', 'správy', 'najnovšie', 'vijesti', 'danas', 'najnovije', 'вести', 'данас', 'најновије', 'новини', 'днес', 'последните', 'naujienos', 'šiandien', 'სიახლე', 'დღეს', 'նորություն', 'այսօր', 'yangiliklar', 'bugun', 'செய்திகள்', 'இன்று', 'వార్తలు', 'ఈరోజు', 'വാർത്തകൾ', 'ഇന്ന്', 'ព័ត៌មាន', 'ថ្ងៃនេះ', 'သတင်း', 'ဒီနေ့'];

function wantsFreshInfo(text) {
  const t = String(text).toLowerCase();
  return FRESH_WORDS.some((w) => t.includes(w));
}

async function groundedChatReply(apiKey, systemText, contents) {
  const endpoint = new URL(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
  );
  endpoint.searchParams.set('key', apiKey);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText }] },
        contents,
        tools: [{ google_search: {} }],
        generationConfig: { maxOutputTokens: 2048 },
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const text = parts.map((part) => (typeof part?.text === 'string' ? part.text : '')).join('').trim();
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

app.post('/api/lumen/general-chat', async (req, res) => {
  const body = req.body ?? {};
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages = rawMessages
    .filter(
      (message) =>
        message !== null &&
        typeof message === 'object' &&
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.text === 'string' &&
        message.text.trim().length > 0,
    )
    .map((message) => ({
      role: message.role,
      text: message.text.trim(),
      ...(typeof message.imageData === 'string' && message.imageData.startsWith('data:image/')
        ? { imageData: message.imageData }
        : {}),
      ...(typeof message.videoData === 'string' && message.videoData.startsWith('data:video/')
        ? { videoData: message.videoData }
        : {}),
    }));
  const totalChars = messages.reduce((sum, message) => sum + message.text.length, 0);

  if (
    language === null ||
    messages.length === 0 ||
    messages[messages.length - 1].role !== 'user' ||
    messages.some((message) => message.text.length > 4000)
  ) {
    return res.status(400).json({ error: 'Please write what is on your mind.' });
  }

  let lastImage = null;
  const rawLastImage = messages[messages.length - 1].imageData;
  if (rawLastImage) {
    try {
      lastImage = parseImageData(rawLastImage);
    } catch (error) {
      return res.status(400).json({ error: 'That image could not be read. Try uploading it again.' });
    }
  }

  let lastVideo = null;
  const rawLastVideo = messages[messages.length - 1].videoData;
  if (rawLastVideo) {
    try {
      lastVideo = parseVideoData(rawLastVideo);
    } catch (error) {
      return res.status(400).json({ error: 'That video could not be read. Try uploading it again.' });
    }
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  const trimmedMessages = trimConversation(messages);
  const contents = trimmedMessages.map((message, index) => {
    const parts = [{ text: message.text }];
    if (lastImage && index === trimmedMessages.length - 1 && message.role === 'user') {
      parts.push({ inlineData: lastImage });
    }
    if (lastVideo && index === trimmedMessages.length - 1 && message.role === 'user') {
      parts.push({ inlineData: lastVideo });
    }
    return {
      role: message.role === 'assistant' ? 'model' : 'user',
      parts,
    };
  });

  const memoryNote = typeof body.memory === 'string' && body.memory.trim()
    ? `\n\nContext from the app: how to shape this answer, and facts the user asked you to remember. Use them naturally when relevant, and never recite them back unasked:\n${body.memory.trim().slice(0, 4500)}`
    : '';
  const voiceNote = body.voiceCall === true
    ? '\n\nYou are in a LIVE VOICE CALL with the user right now. Reply the way a person talks, not the way a person writes: at most two short sentences, warm and direct, no lists, no headings, no markdown, no long explanations. If the user wants more, they will ask.'
    : '';
  const systemText = buildGeneralSystemPrompt(LANGUAGE_LABELS[language]) + memoryNote + voiceNote;

  if (!lastImage && !lastVideo && wantsFreshInfo(messages[messages.length - 1].text)) {
    const grounded = await groundedChatReply(apiKey, systemText, contents);
    if (grounded) {
      if (body.stream === true) {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        });
        res.write(': connected\n\n');
        res.write(`data: ${JSON.stringify({ t: grounded })}\n\n`);
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        return res.end();
      }
      return res.json({ reply: grounded });
    }
  }

  if (body.stream === true) {
    return streamChatReply(res, apiKey, systemText, contents);
  }

  try {
    const text = await raceTextProviders({
      systemText,
      contents,
      maxTokens: 2048,
    });

    if (!text) {
      return res.status(502).json({ error: "Lumen couldn't answer that. Please try again." });
    }

    if (!text) {
      return res.status(500).json({ error: "Lumen couldn't find an answer for that yet." });
    }

    return res.json({ reply: text });
  } catch (error) {
    console.error('Lumen general chat failed:', error);
    return res.status(502).json({ error: "Lumen couldn't answer that. Please try again." });
  }
});

app.post('/api/lumen/image', async (req, res) => {
  const body = req.body ?? {};
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  const imageData =
    typeof body.imageData === 'string' && body.imageData.trim() ? body.imageData.trim() : null;
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  if (language === null || !imageData || question.length > 2000) {
    return res.status(400).json({ error: 'Please add an image first.' });
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  const parts = [
    {
      text: question
        ? `The user asks about this image:\n${question}`
        : 'The user shared this image without a question. Explain what it is, give a verdict, and say what to do.',
    },
  ];

  try {
    parts.push({ inlineData: parseImageData(imageData) });
  } catch (error) {
    console.warn('Invalid image data received:', error);
    return res.status(400).json({ error: 'That image could not be read. Try uploading it again.' });
  }

  try {
    const text = await raceTextProviders({
      systemText: buildImageSystemPrompt(LANGUAGE_LABELS[language]),
      contents: [{ role: 'user', parts }],
      asJson: true,
      maxTokens: 8192,
      accept: (candidate) => {
        try {
          return isValidImageRead(JSON.parse(stripJsonFences(candidate)));
        } catch {
          return false;
        }
      },
    });

    if (!text) {
      return res.status(502).json({ error: "Lumen couldn't read that image. Please try again." });
    }

    const result = JSON.parse(stripJsonFences(text));
    if (!isValidImageRead(result)) {
      throw new Error('Gemini answer did not match the expected shape.');
    }
    return res.json({
      whatItIs: result.whatItIs,
      details: result.details,
      verdict: result.verdict,
      whatToDo: result.whatToDo,
      howToHandle: result.howToHandle,
    });
  } catch (error) {
    console.error('Lumen image analysis failed:', error);
    return res.status(502).json({ error: "Lumen couldn't read that image. Please try again." });
  }
});

    app.post('/api/lumen/shield', async (req, res) => {
  const body = req.body ?? {};
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const imageData =
    typeof body.imageData === 'string' && body.imageData.trim() ? body.imageData.trim() : null;
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  if (language === null || (!text && !imageData) || text.length > 20000) {
    return res.status(400).json({ error: 'Please add a message or an image to check.' });
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  const parts = [
    {
      text: text
        ? `The user shares this and asks whether it is a scam, fraud, or manipulation:\n${text}`
        : 'The user shared this image and asks whether it is a scam, fraud, or manipulation.',
    },
  ];

  if (imageData) {
    try {
      parts.push({ inlineData: parseImageData(imageData) });
    } catch (error) {
      console.warn('Invalid image data received:', error);
      return res.status(400).json({ error: 'That image could not be read. Try uploading it again.' });
    }
  }

  try {
    const replyText = await raceTextProviders({
      systemText: buildShieldSystemPrompt(LANGUAGE_LABELS[language]),
      contents: [{ role: 'user', parts }],
      asJson: true,
      maxTokens: 8192,
      accept: (candidate) => {
        try {
          return isValidShieldRead(JSON.parse(stripJsonFences(candidate)));
        } catch {
          return false;
        }
      },
    });

    if (!replyText) {
      return res.status(502).json({ error: "Lumen couldn't check that. Please try again." });
    }

    const result = JSON.parse(stripJsonFences(replyText));
    if (!isValidShieldRead(result)) {
      throw new Error('Gemini answer did not match the expected shape.');
    }
    return res.json({
      verdict: result.verdict,
      riskLevel: result.riskLevel,
      kind: result.kind,
      signals: result.signals,
      evidence: result.evidence,
      whatToDo: result.whatToDo,
      howToHandle: result.howToHandle,
    });
  } catch (error) {
    console.error('Lumen shield check failed:', error);
    return res.status(502).json({ error: "Lumen couldn't check that. Please try again." });
  }
});

app.post('/api/lumen/advisor', async (req, res) => {
  const body = req.body ?? {};
  const situation = typeof body.situation === 'string' ? body.situation.trim() : '';
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  if (language === null || !situation || situation.length > 20000) {
    return res.status(400).json({ error: 'Please describe your situation first.' });
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  try {
    const replyText = await raceTextProviders({
      systemText: buildAdvisorSystemPrompt(LANGUAGE_LABELS[language]),
      contents: [
        {
          role: 'user',
          parts: [{ text: `My situation:\n${situation}` }],
        },
      ],
      asJson: true,
      maxTokens: 8192,
      accept: (candidate) => {
        try {
          return isValidAdvisorRead(JSON.parse(stripJsonFences(candidate)));
        } catch {
          return false;
        }
      },
    });

    if (!replyText) {
      return res.status(502).json({ error: "Lumen couldn't advise on that. Please try again." });
    }

    const result = JSON.parse(stripJsonFences(replyText));
    if (!isValidAdvisorRead(result)) {
      throw new Error('Gemini answer did not match the expected shape.');
    }
    return res.json({
      verdict: result.verdict,
      why: result.why,
      theAction: result.theAction,
      exactWords: result.exactWords,
      avoid: result.avoid,
      costOfWaiting: result.costOfWaiting,
    });
  } catch (error) {
    console.error('Lumen advisor failed:', error);
    return res.status(502).json({ error: "Lumen couldn't advise on that. Please try again." });
  }
});

app.post('/api/lumen/study', async (req, res) => {
  const body = req.body ?? {};
  const problem = typeof body.problem === 'string' ? body.problem.trim() : '';
  const studyContext = typeof body.context === 'string' ? body.context.slice(0, 12000) : '';
  const imageData =
    typeof body.imageData === 'string' && body.imageData.trim() ? body.imageData.trim() : null;
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  if (language === null || (!problem && !imageData) || problem.length > 20000) {
    return res.status(400).json({ error: 'Please write or photograph your problem first.' });
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  const parts = [
    {
      text: problem
        ? studyContext
          ? `We are in the middle of a study session. What we covered so far:\n${studyContext}\n\nMy follow-up — teach me this next, in the same step-by-step format:\n${problem}`
          : `Teach me this, step by step:\n${problem}`
        : 'Teach me what is in this photo, step by step.',
    },
  ];

  if (imageData) {
    try {
      parts.push({ inlineData: parseImageData(imageData) });
    } catch (error) {
      console.warn('Invalid image data received:', error);
      return res.status(400).json({ error: 'That image could not be read. Try uploading it again.' });
    }
  }

  try {
    const replyText = await raceTextProviders({
      systemText: buildStudySystemPrompt(LANGUAGE_LABELS[language]),
      contents: [{ role: 'user', parts }],
      asJson: true,
      maxTokens: 8192,
      accept: (candidate) => {
        try {
          return isValidStudyRead(JSON.parse(stripJsonFences(candidate)));
        } catch {
          return false;
        }
      },
    });

    if (!replyText) {
      return res.status(502).json({ error: "Lumen couldn't solve that. Please try again." });
    }

    const result = JSON.parse(stripJsonFences(replyText));
    if (!isValidStudyRead(result)) {
      throw new Error('Gemini answer did not match the expected shape.');
    }
    return res.json({
      subject: result.subject,
      givens: result.givens,
      steps: result.steps,
      finalAnswer: result.finalAnswer,
      check: result.check,
      watchOut: result.watchOut,
    });
  } catch (error) {
    console.error('Lumen study failed:', error);
    return res.status(502).json({ error: "Lumen couldn't solve that. Please try again." });
  }
});


const NEWS_TOPICS = {
  world: 'CAAqJggKIiBDQkFTRWdvSUwyMHZNRGx1YlY4U0FtVnVHZ0pWVXlnQVAB',
  technology: 'CAAqJggKIiBDQkFTRWdvSUwyMHZNRGRqTVhZU0FtVnVHZ0pWVXlnQVAB',
  sports: 'CAAqJggKIiBDQkFTRWdvSUwyMHZNRFp1ZEdZU0FtVnVHZ0pWVXlnQVAB',
  business: 'CAAqJggKIiBDQkFTRWdvSUwyMHZNRGx6TVdZU0FtVnVHZ0pWVXlnQVAB',
  health: 'CAAqIQgKIhtDQkFTRGdnYWpTNkU2S0FBUAE',
  fun: 'CAAqJggKIiBDQkFTRWdvSUwyMHZNREpxYW5RU0FtVnVHZ0pWVXlnQVAB',
};

const NEWS_LOCALES = {
  ar: ['ar', 'DZ', 'DZ:ar'], dz: ['ar', 'DZ', 'DZ:ar'], fr: ['fr', 'FR', 'FR:fr'],
  de: ['de', 'DE', 'DE:de'], es: ['es', 'ES', 'ES:es'], tr: ['tr', 'TR', 'TR:tr'],
  pt: ['pt', 'BR', 'BR:pt-419'], ru: ['ru', 'RU', 'RU:ru'], it: ['it', 'IT', 'IT:it'],
  nl: ['nl', 'NL', 'NL:nl'], pl: ['pl', 'PL', 'PL:pl'], uk: ['uk', 'UA', 'UA:uk'],
  hi: ['hi', 'IN', 'IN:hi'], id: ['id', 'ID', 'ID:id'], fa: ['fa', 'IR', 'IR:fa'],
  he: ['he', 'IL', 'IL:he'], sv: ['sv', 'SE', 'SE:sv'], el: ['el', 'GR', 'GR:el'],
  cs: ['cs', 'CZ', 'CZ:cs'], ro: ['ro', 'RO', 'RO:ro'], hu: ['hu', 'HU', 'HU:hu'],
  th: ['th', 'TH', 'TH:th'], ko: ['ko', 'KR', 'KR:ko'], ja: ['ja', 'JP', 'JP:ja'],
  zh: ['zh-CN', 'CN', 'CN:zh-Hans'], vi: ['vi', 'VN', 'VN:vi'], en: ['en-US', 'US', 'US:en'],
};

const newsCache = new Map();

function decodeEntities(value) {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .trim();
}

function parseRssItems(xml, limit) {
  const items = [];
  const blocks = String(xml).split('<item>').slice(1, limit + 1);
  for (const block of blocks) {
    const title = decodeEntities((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
    const link = decodeEntities((block.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '');
    const date = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '';
    const source = decodeEntities((block.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1] || '');
    if (title && link) {
      items.push({ title, link, source, publishedAt: date ? new Date(date).toISOString() : '' });
    }
  }
  return items;
}

app.get('/api/lumen/news', async (req, res) => {
  const topic = typeof req.query.topic === 'string' ? req.query.topic : 'world';
  const language = LANGUAGE_CODES.includes(req.query.language) ? req.query.language : 'en';
  if (topic !== 'space' && !NEWS_TOPICS[topic]) {
    return res.status(400).json({ error: 'Unknown topic.' });
  }
  const cacheKey = `${topic}|${language}`;
  const cached = newsCache.get(cacheKey);
  if (cached && Date.now() - cached.at < 10 * 60 * 1000) {
    return res.json(cached.data);
  }
  const [hl, gl, ceid] = NEWS_LOCALES[language] || ['en-US', 'US', 'US:en'];
  const url = topic === 'space'
    ? `https://news.google.com/rss/search?q=${encodeURIComponent('space rocket launch NASA SpaceX')}&hl=${hl}&gl=${gl}&ceid=${ceid}`
    : `https://news.google.com/rss/topics/${NEWS_TOPICS[topic]}?hl=${hl}&gl=${gl}&ceid=${ceid}`;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    let xml = '';
    try {
      const response = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'Mozilla/5.0 LumenX' } });
      if (!response.ok) throw new Error('rss fetch failed');
      xml = await response.text();
    } finally {
      clearTimeout(timeout);
    }
    const items = parseRssItems(xml, 12);
    if (items.length === 0) {
      return res.status(502).json({ error: 'No news right now. Try again.' });
    }
    let briefing = '';
    try {
      const list = items.slice(0, 10).map((item, i) => `${i + 1}. ${item.title}`).join('\n');
      briefing = (await geminiTextOnce({
        systemText: `You are Lumen, a news briefer inside the Lumen X app designed by Anis Zeribi. Write a SHORT briefing (3-5 sentences) in ${LANGUAGE_LABELS[language]} summarizing these headlines. Use ONLY these headlines; never invent facts, names, or numbers.`,
        contents: [{ role: 'user', parts: [{ text: list }] }],
        maxTokens: 700,
        timeoutMs: 30_000,
      })) || '';
    } catch {
      briefing = '';
    }
    const data = { items, briefing };
    newsCache.set(cacheKey, { at: Date.now(), data });
    return res.json(data);
  } catch (error) {
    console.error('News failed:', error);
    return res.status(502).json({ error: 'News could not be loaded. Try again.' });
  }
});


function htmlToText(html) {
  return decodeEntities(
    String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<\/(p|div|h1|h2|h3|h4|li|tr|article|section)>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

async function fetchYouTubeSource(videoId) {
  let title = '';
  try {
    const oe = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`);
    if (oe.ok) {
      const j = await oe.json();
      title = typeof j?.title === 'string' ? j.title : '';
    }
  } catch { /* ignore */ }
  let transcript = '';
  try {
    const listRes = await fetch(`https://www.youtube.com/api/timedtext?v=${videoId}&type=list`, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (listRes.ok) {
      const listXml = await listRes.text();
      const tracks = [...listXml.matchAll(/lang_code="([^"]+)"/g)].map((m) => m[1]);
      const pick = tracks.includes('en') ? 'en' : tracks[0] || '';
      if (pick) {
        const capRes = await fetch(`https://www.youtube.com/api/timedtext?v=${videoId}&lang=${encodeURIComponent(pick)}&fmt=json3`, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        });
        if (capRes.ok) {
          const capJson = await capRes.json();
          transcript = (capJson.events || [])
            .flatMap((e) => (e.segs || []).map((seg) => seg.utf8 || ''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
        }
      }
    }
  } catch { /* ignore */ }
  return { title, transcript };
}

app.post('/api/lumen/read-link', async (req, res) => {
  const body = req.body ?? {};
  const url = typeof body.url === 'string' ? body.url.trim() : '';
  const focus = typeof body.focus === 'string' ? body.focus.trim().slice(0, 300) : '';
  const language = LANGUAGE_CODES.includes(body.language) ? body.language : 'en';
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return res.status(400).json({ error: 'That link is not valid.' });
  }
  if (!/^https?:$/.test(parsed.protocol)) {
    return res.status(400).json({ error: 'That link is not valid.' });
  }
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(host)) {
    return res.status(400).json({ error: 'That link cannot be opened.' });
  }
  try {
    const isYouTube = /(^|\.)(youtube\.com|youtu\.be)$/.test(host);
    let title = '';
    let sourceText = '';
    let kind = 'page';
    let basedOn = 'the page content';
    if (isYouTube) {
      kind = 'youtube';
      const idMatch = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/);
      const videoId = idMatch ? idMatch[1] : '';
      if (!videoId) {
        return res.status(400).json({ error: 'That video link could not be read.' });
      }
      const src = await fetchYouTubeSource(videoId);
      title = src.title;
      if (src.transcript) {
        sourceText = src.transcript.slice(0, 14000);
        basedOn = 'the video transcript';
      } else {
        const pageRes = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        const html = await pageRes.text();
        const descMatch = html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
        if (descMatch) {
          try {
            sourceText = JSON.parse(`"${descMatch[1]}"`).slice(0, 6000);
          } catch {
            sourceText = '';
          }
        }
        basedOn = 'the video description only, because no captions were available';
      }
    } else {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12_000);
      let html = '';
      try {
        const pageRes = await fetch(url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 LumenX', Accept: 'text/html, text/plain' },
          redirect: 'follow',
        });
        if (!pageRes.ok) {
          return res.status(502).json({ error: 'That page could not be opened.' });
        }
        html = await pageRes.text();
      } finally {
        clearTimeout(timeout);
      }
      const titleMatch = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]*)"/i) || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      title = titleMatch ? decodeEntities(titleMatch[1]) : '';
      sourceText = htmlToText(html).slice(0, 14000);
    }
    if (!sourceText || sourceText.length < 40) {
      return res.status(502).json({ error: 'There was not enough readable content there.' });
    }
    const summary = await geminiTextOnce({
      systemText: `You are Lumen inside the Lumen X app designed by Anis Zeribi. Summarize the given content in ${LANGUAGE_LABELS[language]}: first a short summary (3-5 sentences), then the key points as short lines starting with "\u2022". Base everything ONLY on the given content, which comes from ${basedOn}; never invent details.${focus ? ` The user asked to focus on: ${focus}` : ''}`,
      contents: [{ role: 'user', parts: [{ text: `${title ? `Title: ${title}\n\n` : ''}${sourceText}` }] }],
      maxTokens: 1600,
      timeoutMs: 45_000,
    });
    if (!summary) {
      return res.status(502).json({ error: "Lumen couldn't read that. Please try again." });
    }
    return res.json({ title, summary, kind });
  } catch (error) {
    console.error('Read-link failed:', error);
    return res.status(502).json({ error: "Lumen couldn't read that link. Please try again." });
  }
});

// Weather resilience (added 2026-12-05): the forecast host is unreachable from
// some networks over IPv6, so weather data is fetched over IPv4 explicitly,
// with one retry, and a second provider (wttr.in) mapped into the same shape
// as a fallback. The client contract never changes.
function fetchJsonV4(url, timeoutMs = 9000) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { family: 4, headers: { 'User-Agent': 'LumenX/1.0 (weather service)', Accept: 'application/json' }, timeout: timeoutMs }, (resp) => {
      if (resp.statusCode >= 300 && resp.statusCode < 400 && resp.headers.location) {
        resp.resume();
        fetchJsonV4(resp.headers.location, timeoutMs).then(resolve, reject);
        return;
      }
      let body = '';
      resp.setEncoding('utf8');
      resp.on('data', (chunk) => { body += chunk; });
      resp.on('end', () => {
        if (resp.statusCode < 200 || resp.statusCode >= 300) {
          reject(new Error('HTTP ' + resp.statusCode));
          return;
        }
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    });
    req.on('timeout', () => req.destroy(new Error('Request timed out')));
    req.on('error', reject);
  });
}

const WWO_TO_WMO = { '113': 0, '116': 2, '119': 3, '122': 3, '143': 45, '248': 45, '260': 48, '176': 51, '263': 51, '266': 53, '293': 61, '296': 61, '299': 63, '302': 63, '305': 65, '308': 65, '311': 66, '314': 67, '317': 80, '320': 85, '321': 86, '323': 71, '326': 71, '329': 73, '332': 73, '335': 75, '338': 75, '350': 77, '353': 80, '356': 81, '359': 82, '362': 85, '365': 85, '368': 71, '371': 75, '374': 77, '377': 77, '179': 71, '182': 66, '185': 66, '200': 95, '227': 71, '230': 75, '281': 66, '284': 67, '386': 95, '389': 96, '392': 95, '395': 75 };

function mapWttrToWeather(w) {
  const cc = w && w.current_condition && w.current_condition[0];
  const days = w && Array.isArray(w.weather) ? w.weather : [];
  if (!cc || days.length === 0) return null;
  const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null; };
  const current = {
    time: typeof (cc.localObsDateTime || cc.observation_time) === 'string' ? (cc.localObsDateTime || cc.observation_time).replace(' ', 'T') : '',
    temperature_2m: num(cc.temp_C),
    relative_humidity_2m: num(cc.humidity),
    apparent_temperature: num(cc.FeelsLikeC),
    weather_code: WWO_TO_WMO[String(cc.weatherCode)] ?? 3,
    wind_speed_10m: num(cc.windspeedKmph),
  };
  const daily = { time: [], weather_code: [], temperature_2m_max: [], temperature_2m_min: [], precipitation_probability_max: [] };
  for (const d of days.slice(0, 5)) {
    daily.time.push(d.date);
    const hourly = Array.isArray(d.hourly) ? d.hourly : [];
    const noon = hourly.length ? hourly[Math.min(4, hourly.length - 1)] : null;
    daily.weather_code.push(noon ? (WWO_TO_WMO[String(noon.weatherCode)] ?? 3) : 3);
    daily.temperature_2m_max.push(num(d.maxtempC));
    daily.temperature_2m_min.push(num(d.mintempC));
    let rain = null;
    for (const h of hourly) { const c = num(h.chanceofrain); if (c !== null) rain = rain === null ? c : Math.max(rain, c); }
    daily.precipitation_probability_max.push(rain);
  }
  if (current.temperature_2m === null) return null;
  return { current, daily };
}

app.get('/api/lumen/weather', async (req, res) => {
  const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
  const language = LANGUAGE_CODES.includes(req.query.language) ? req.query.language : 'en';
  if (!city || city.length > 80) {
    return res.status(400).json({ error: 'Write a city name first.' });
  }
  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=${encodeURIComponent(language === 'dz' ? 'ar' : language)}`);
    const geo = await geoRes.json();
    const place = geo?.results?.[0];
    if (!place) {
      return res.status(404).json({ error: 'That city could not be found.' });
    }
    const fcUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`;
    let fc = null;
    for (let attempt = 0; attempt < 2 && !fc; attempt++) {
      try {
        const data = await fetchJsonV4(fcUrl, 9000);
        if (data && data.current && data.daily) fc = data;
      } catch { /* one retry, then the fallback provider below */ }
    }
    if (fc) {
      return res.json({ name: place.name, country: place.country || '', current: fc.current, daily: fc.daily });
    }
    try {
      const w = await fetchJsonV4(`https://wttr.in/${place.latitude},${place.longitude}?format=j1`, 9000);
      const mapped = mapWttrToWeather(w);
      if (mapped) {
        return res.json({ name: place.name, country: place.country || '', current: mapped.current, daily: mapped.daily });
      }
    } catch { /* fall through to the error below */ }
    return res.status(502).json({ error: 'Weather could not be loaded. Try again.' });
  } catch (error) {
    console.error('Weather failed:', error);
    return res.status(502).json({ error: 'Weather could not be loaded. Try again.' });
  }
});


app.post('/api/lumen/translate', async (req, res) => {
  const body = req.body ?? {};
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const from = body.from === 'auto' || LANGUAGE_CODES.includes(body.from) ? body.from : null;
  const to = LANGUAGE_CODES.includes(body.to) ? body.to : null;
  if (!to || from === null || (!text && !body.imageData) || text.length > 4000) {
    return res.status(400).json({ error: 'Write the text to translate first.' });
  }
  let image = null;
  if (typeof body.imageData === 'string' && body.imageData.startsWith('data:image/')) {
    try {
      image = parseImageData(body.imageData);
    } catch {
      return res.status(400).json({ error: 'That image could not be read.' });
    }
  }
  const fromLabel = from === 'auto' ? 'the source language (detect it yourself)' : LANGUAGE_LABELS[from];
  const systemText = `You are a professional translator inside the Lumen X app designed by Anis Zeribi. Translate from ${fromLabel} into ${LANGUAGE_LABELS[to]}. Output ONLY the translation itself: no explanations, no quotation marks around it, no notes. Preserve names, numbers, and line breaks.`;
  const parts = [];
  if (image) parts.push({ inlineData: image });
  parts.push({
    text: image
      ? text
        ? `Translate all the text in this image. The user adds this note: ${text}`
        : 'Translate all the text in this image.'
      : text,
  });
  try {
    const out = await raceTextProviders({
      systemText,
      contents: [{ role: 'user', parts }],
      maxTokens: 2048,
    });
    if (!out) {
      return res.status(502).json({ error: "Lumen couldn't translate that. Please try again." });
    }
    return res.json({ translation: out.trim() });
  } catch (error) {
    console.error('Translate failed:', error);
    return res.status(502).json({ error: "Lumen couldn't translate that. Please try again." });
  }
});

app.post('/api/lumen/research', async (req, res) => {
  const body = req.body ?? {};
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  if (language === null || !question || question.length > 4000) {
    return res.status(400).json({ error: 'Please write your research question first.' });
  }

  let apiKey;
  try {
    apiKey = getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  try {
    const endpoint = new URL(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    );
    endpoint.searchParams.set('key', apiKey);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildResearchSystemPrompt(LANGUAGE_LABELS[language]) }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: question }],
            },
          ],
          tools: [{ google_search: {} }],
          generationConfig: {
            maxOutputTokens: 8192,
          },
        }),
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      const upstreamBody = await response.text();
      console.error('Gemini research request failed:', response.status, upstreamBody.slice(0, 1000));
      return res.status(502).json({ error: "Lumen couldn't research that. Please try again." });
    }

    const responseBody = await response.json();
    const candidate = responseBody.candidates?.[0];
    const answer = candidate?.content?.parts
      ?.map((part) => part.text ?? '')
      .join('')
      .trim();

    if (!answer) {
      return res.status(500).json({ error: "Lumen couldn't find enough on that yet." });
    }

    const chunks = candidate?.groundingMetadata?.groundingChunks ?? [];
    const seen = new Set();
    const sources = [];
    for (const chunk of chunks) {
      const web = chunk?.web;
      if (web && typeof web.uri === 'string' && web.uri && !seen.has(web.uri)) {
        seen.add(web.uri);
        sources.push({
          title: typeof web.title === 'string' && web.title ? web.title : web.uri,
          uri: web.uri,
        });
      }
      if (sources.length >= 8) break;
    }

    return res.json({ answer, sources });
  } catch (error) {
    console.error('Lumen research failed:', error);
    return res.status(502).json({ error: "Lumen couldn't research that. Please try again." });
  }
});


// ---- Your Level: rewrite an answer simpler or deeper, same facts/language ----
function buildLevelPrompt(languageLabel, level) {
  const mode = level === 'simplify'
    ? 'Rewrite it much simpler: short sentences, everyday words, one concrete example if it helps, like explaining to a smart 12-year-old. Keep every key fact and number.'
    : 'Rewrite it deeper: add the why and how behind each point, precise terms explained briefly, and one extra layer of detail a curious expert would want. Do not invent facts beyond well-established knowledge.';
  return `You are Lumen, inside the Lumen X app designed by Anis Zeribi. Rewrite the answer the user sends, strictly in ${languageLabel}, at this level: ${mode}
Rules:
- Preserve all facts, numbers, names and links from the original. Never contradict it.
- Keep the same language as the original answer.
- If asked who designed you, answer Anis Zeribi in Latin letters; never name Google or any AI model.
- Answer with ONLY the rewritten text, no preamble, no JSON.`;
}
app.post('/api/lumen/level', async (req, res) => {
  const body = req.body ?? {};
  const source = typeof body.source === 'string' ? body.source.trim().slice(0, 12000) : '';
  const level = body.level === 'simplify' || body.level === 'deepen' ? body.level : null;
  const language = LANGUAGE_CODES.includes(body.language) ? body.language : body.language === undefined ? 'en' : null;
  if (language === null || level === null || source.length < 40) {
    return res.status(400).json({ error: 'Nothing to rewrite yet.' });
  }
  try {
    const text = await raceTextProviders({
      systemText: buildLevelPrompt(LANGUAGE_LABELS[language], level),
      contents: [{ role: 'user', parts: [{ text: source }] }],
      maxTokens: 4096, timeoutMs: 45_000,
      accept: (candidate) => typeof candidate === 'string' && candidate.trim().length >= 20,
    });
    if (!text || !text.trim()) return res.status(502).json({ error: "Lumen couldn't rewrite that. Please try again." });
    return res.json({ text: text.trim() });
  } catch (error) {
    console.error('Lumen level failed:', error);
    return res.status(502).json({ error: "Lumen couldn't rewrite that. Please try again." });
  }
});

// ---- Your Flashcards: Q&A cards + 3-question quiz generated from an answer ----
function buildFlashcardsPrompt(languageLabel) {
  return `You are Lumen, inside the Lumen X app designed by Anis Zeribi. Turn the answer the user sends into study flashcards and a short quiz, strictly in ${languageLabel}.
Rules:
- Use ONLY facts from the answer. Never invent facts.
- 4 to 6 flashcards: short question, short clear answer.
- Exactly 3 quiz questions, each with exactly 3 options and correctIndex 0, 1 or 2. Vary the correct position. Wrong options must be plausible but clearly wrong.
- title: the topic in a few words.
Answer with ONLY a JSON object in exactly this shape:
{"title":"topic","flashcards":[{"q":"question","a":"answer"}],"quiz":[{"q":"question","options":["one","two","three"],"correctIndex":0}]}`;
}
function normalizeFlashcards(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const cards = (Array.isArray(raw.flashcards) ? raw.flashcards : [])
    .filter((c) => c && typeof c.q === 'string' && c.q.trim() && typeof c.a === 'string' && c.a.trim())
    .slice(0, 6).map((c) => ({ q: c.q.trim().slice(0, 400), a: c.a.trim().slice(0, 800) }));
  const quiz = (Array.isArray(raw.quiz) ? raw.quiz : [])
    .filter((q) => q && typeof q.q === 'string' && q.q.trim() && Array.isArray(q.options) && q.options.length === 3 && q.options.every((o) => typeof o === 'string' && o.trim()) && [0,1,2].includes(q.correctIndex))
    .slice(0, 3).map((q) => ({ q: q.q.trim().slice(0, 400), options: q.options.map((o) => o.trim().slice(0, 300)), correctIndex: q.correctIndex }));
  if (cards.length < 2 || quiz.length < 1) return null;
  return { title: typeof raw.title === 'string' ? raw.title.trim().slice(0, 120) : '', flashcards: cards, quiz };
}
app.post('/api/lumen/flashcards', async (req, res) => {
  const body = req.body ?? {};
  const source = typeof body.source === 'string' ? body.source.trim().slice(0, 12000) : '';
  const language = LANGUAGE_CODES.includes(body.language) ? body.language : body.language === undefined ? 'en' : null;
  if (language === null || source.length < 40) {
    return res.status(400).json({ error: 'Nothing to turn into flashcards yet.' });
  }
  try {
    const replyText = await raceTextProviders({
      systemText: buildFlashcardsPrompt(LANGUAGE_LABELS[language]),
      contents: [{ role: 'user', parts: [{ text: source }] }],
      asJson: true, maxTokens: 4096, timeoutMs: 45_000,
      accept: (candidate) => { try { return !!normalizeFlashcards(JSON.parse(stripJsonFences(candidate))); } catch { return false; } },
    });
    const deck = replyText ? normalizeFlashcards(JSON.parse(stripJsonFences(replyText))) : null;
    if (!deck) return res.status(502).json({ error: "Lumen couldn't make flashcards from that. Please try again." });
    return res.json(deck);
  } catch (error) {
    console.error('Lumen flashcards failed:', error);
    return res.status(502).json({ error: "Lumen couldn't make flashcards from that. Please try again." });
  }
});

// Unknown API routes get a JSON 404, not the web page.
// ===== Lumen Bot: the same assistant on Telegram and Messenger =====
// One brain, two thin adapters. Chat state lives in memory only.

const botStates = new Map();

function getBotState(id) {
  if (!botStates.has(id)) {
    botStates.set(id, { mode: 'chat', history: [], label: 'English' });
    if (botStates.size > 500) {
      botStates.delete(botStates.keys().next().value);
    }
  }
  return botStates.get(id);
}

function botLabelFor(text, state) {
  if (/[\u0600-\u06FF]/.test(text)) state.label = 'Arabic';
  else if (/[\u3040-\u30FF]/.test(text)) state.label = 'Japanese';
  else if (/[\u4E00-\u9FFF]/.test(text)) state.label = 'Chinese';
  else if (/[\uAC00-\uD7AF]/.test(text)) state.label = 'Korean';
  else if (/[\u0400-\u04FF]/.test(text)) state.label = 'Russian';
  else if (/[A-Za-z\u00C0-\u00FF\u1E00-\u1EFF]/.test(text)) return "the language of the user's message";
  return state.label;
}

async function botGemini(systemPrompt, contents, asJson) {
  // Race both providers for the answer; if the whole race fails, run it
  // once more after a short pause before giving up to the busy message.
  const accept = asJson ? (text) => botParseJson(text) !== null : null;
  for (let round = 0; round < 2; round += 1) {
    const text = await raceTextProviders({
      systemText: systemPrompt,
      contents,
      asJson,
      maxTokens: asJson ? 8192 : 4096,
      accept,
    });
    if (text) return text;
    if (round === 0) await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  console.error('Bot providers failed after two race rounds');
  return null;
}

function botParseJson(text) {
  try {
    return JSON.parse(stripJsonFences(text));
  } catch {
    return null;
  }
}

function botList(items) {
  return (Array.isArray(items) ? items : []).map((item) => `• ${item}`).join('\n');
}

async function botBrainInner(state, text) {
  const label = botLabelFor(text, state);
  const userTurn = { role: 'user', parts: [{ text }] };

  if (state.mode === 'chat' || state.mode === 'support') {
    const system =
      state.mode === 'chat' ? buildGeneralSystemPrompt(label) : buildSupportSystemPrompt(label);
    state.history.push(userTurn);
    state.history = state.history.slice(-20);
    const reply = await botGemini(system, state.history, false);
    if (!reply) {
      state.history.pop();
      return null;
    }
    state.history.push({ role: 'model', parts: [{ text: reply }] });
    if (state.history.length > 30) {
      state.history.splice(0, state.history.length - 30);
    }
    state.history = state.history.slice(-20);
    return reply;
  }

  if (state.mode === 'analyze') {
    const raw = await botGemini(buildSystemPrompt(label), [userTurn], true);
    if (!raw) return null;
    const data = botParseJson(raw);
    if (!data) return raw;
    return [
      data.summary,
      data.whatItMeans?.length ? `\n${botList(data.whatItMeans)}` : '',
      data.nextStep ? `\n➡️ ${data.nextStep}` : '',
      data.reply ? `\n💬 ${data.reply}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (state.mode === 'shield') {
    const raw = await botGemini(buildShieldSystemPrompt(label), [userTurn], true);
    if (!raw) return null;
    const data = botParseJson(raw);
    if (!data) return raw;
    return [
      `🛡️ ${data.verdict ?? ''}`,
      data.riskLevel ? `⚠️ Risk: ${data.riskLevel}` : '',
      data.signals?.length ? `\n${botList(data.signals)}` : '',
      data.whatToDo?.length ? `\n✅\n${botList(data.whatToDo)}` : '',
      data.howToHandle ? `\n${data.howToHandle}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (state.mode === 'advisor') {
    const raw = await botGemini(buildAdvisorSystemPrompt(label), [userTurn], true);
    if (!raw) return null;
    const data = botParseJson(raw);
    if (!data) return raw;
    return [
      `🧭 ${data.verdict ?? ''}`,
      data.why?.length ? `\n${botList(data.why)}` : '',
      data.theAction ? `\n➡️ ${data.theAction}` : '',
      data.exactWords ? `\n💬 "${data.exactWords}"` : '',
      data.avoid?.length ? `\n🚫\n${botList(data.avoid)}` : '',
      data.costOfWaiting ? `\n⏳ ${data.costOfWaiting}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (state.mode === 'study') {
    const raw = await botGemini(buildStudySystemPrompt(label), [userTurn], true);
    if (!raw) return null;
    const data = botParseJson(raw);
    if (!data) return raw;
    const steps = (Array.isArray(data.steps) ? data.steps : [])
      .map((step, index) => `${index + 1}. ${step.title}\n${step.work}\n${step.why}`)
      .join('\n\n');
    return [
      `📚 ${data.subject ?? ''}`,
      data.givens?.length ? `\n${botList(data.givens)}` : '',
      steps ? `\n${steps}` : '',
      data.finalAnswer ? `\n✅ ${data.finalAnswer}` : '',
      data.check ? `\n🔍 ${data.check}` : '',
      data.watchOut ? `\n⚠️ ${data.watchOut}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (state.mode === 'research') {
    const raw = await botGemini(buildResearchSystemPrompt(label), [userTurn], false);
    return raw || null;
  }

  return '…';
}

const BOT_BUSY =
  '⏳ The service is busy right now — please try again in a moment.\nالخدمة مشغولة درك، عاود المحاولة بعد لحظات.';

async function botBrain(state, text) {
  try {
    const reply = await botBrainInner(state, text);
    return reply || BOT_BUSY;
  } catch (error) {
    console.error('Bot brain failed:', error);
    return BOT_BUSY;
  }
}

const BOT_SERVICES = [
  { mode: 'chat', title: '💬 Your Chat', prompt: '💬 Your Chat — ask me anything.\nمحادثتك — اسألني أي شيء.' },
  { mode: 'analyze', title: '🔍 Analyze', prompt: '🔍 Send the text, message, or offer you want me to read.\nابعت النص أو الرسالة أو العرض اللي تحب نقراهولك.' },
  { mode: 'shield', title: '🛡️ Your Shield', prompt: '🛡️ Send the message, offer, or account you want checked for scam or manipulation.\nابعت الرسالة أو العرض أو الحساب اللي تحب نفحصهولك من النصب والتلاعب.' },
  { mode: 'support', title: '❤️ Your Support', prompt: '❤️ Your Support — tell me what is on your mind. I listen and help you order your thoughts.\nمساعدك النفسي — قولي واش في قلبك. نسمعك ونعاونك ترتب أفكارك.' },
  { mode: 'advisor', title: '🧭 Your Advisor', prompt: '🧭 Describe your situation or the decision in front of you.\nاوصف وضعيتك ولا القرار اللي قدامك.' },
  { mode: 'study', title: '📚 Your Study', prompt: '📚 Send any problem, question or lesson — any subject, any level.\nابعت أي تمرين ولا سؤال ولا درس — أي مادة، أي مستوى.' },
  { mode: 'research', title: '🌐 Your Research', prompt: '🌐 Ask your question and I research it with sources.\nاسأل سؤالك ونبحثهولك بالمصادر.' },
];

function botService(mode) {
  return BOT_SERVICES.find((service) => service.mode === mode) ?? BOT_SERVICES[0];
}

const BOT_WELCOME =
  '✨ Lumen X — your life, clearer.\nChoose a service below, or just write to me.\n\nاختر خدمة من التحت، ولا اكتب لي مباشرة.';

// ----- Telegram -----

async function tgApi(token, method, payload) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return response.json().catch(() => ({}));
}

function tgKeyboard() {
  const rows = [];
  for (let i = 0; i < BOT_SERVICES.length; i += 2) {
    rows.push(
      BOT_SERVICES.slice(i, i + 2).map((service) => ({
        text: service.title,
        callback_data: `mode:${service.mode}`,
      })),
    );
  }
  return { inline_keyboard: rows };
}

function tgDotsMarkup() {
  // One quiet button under every answer: the way back to the services
  // without scrolling up to the welcome message.
  return { inline_keyboard: [[{ text: '\u22ef Services \u2022 \u0627\u0644\u062e\u062f\u0645\u0627\u062a', callback_data: 'menu:open' }]] };
}

async function tgSend(token, chatId, text, withKeyboard) {
  const chunks = [];
  let rest = text;
  while (rest.length > 3900) {
    chunks.push(rest.slice(0, 3900));
    rest = rest.slice(3900);
  }
  chunks.push(rest);
  for (let i = 0; i < chunks.length; i += 1) {
    const isLast = i === chunks.length - 1;
    await tgApi(token, 'sendMessage', {
      chat_id: chatId,
      text: chunks[i],
      ...(isLast && withKeyboard === 'full' ? { reply_markup: tgKeyboard() } : {}),
      ...(isLast && withKeyboard === 'dots' ? { reply_markup: tgDotsMarkup() } : {}),
    });
  }
}

let tgCommandsRegistered = false;
function tgRegisterCommands(token) {
  if (tgCommandsRegistered) return;
  tgCommandsRegistered = true;
  tgApi(token, 'setMyCommands', {
    commands: [
      { command: 'start', description: 'Start over' },
      { command: 'menu', description: 'Services' },
    ],
  }).catch(() => {});
}

app.get('/api/telegram/setup', async (req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || req.query.key !== token) {
    return res.status(404).json({ error: 'Not found.' });
  }
  const url = `https://${req.get('host')}/api/telegram/webhook`;
  const result = await tgApi(token, 'setWebhook', { url });
  return res.json({ webhook: url, telegram: result });
});

app.post('/api/lumen/transcribe', async (req, res) => {
  const body = req.body ?? {};
  let parsed;
  try {
    if (typeof body.audioData !== 'string' || !body.audioData) throw new Error('Missing audio.');
    parsed = parseAudioData(body.audioData);
  } catch (error) {
    return res.status(400).json({ error: 'That audio could not be read.' });
  }
  try {
    const text = await geminiTextOnce({
      systemText: [
        'You are the ears of Lumen X. Transcribe the speech in this audio clip exactly, word for word, in the language actually spoken. Do not translate.',
        'Answer with pure JSON only: {"transcript":"the exact words","language":"the language code"}',
        'The language code must be one of: ' + LANGUAGE_CODES.join(', ') + '. Use dz only when the speech is clearly Algerian dialect; use ar for other Arabic.',
        'If there is no speech, return an empty transcript.',
      ].join('\n'),
      contents: [
        {
          role: 'user',
          parts: [
            { text: 'Transcribe this voice note.' },
            { inlineData: { mimeType: parsed.mimeType, data: parsed.data } },
          ],
        },
      ],
      asJson: true,
      maxTokens: 2048,
      timeoutMs: 60_000,
    });
    if (!text) return res.status(502).json({ error: "Lumen couldn't listen to that. Try again." });
    let out = null;
    try { out = JSON.parse(text); } catch { out = null; }
    const transcript = typeof out?.transcript === 'string' ? out.transcript.trim() : '';
    const language = LANGUAGE_CODES.includes(out?.language) ? out.language : null;
    return res.json({ transcript, language });
  } catch (error) {
    console.error('Transcribe failed', error);
    return res.status(502).json({ error: "Lumen couldn't listen to that. Try again." });
  }
});

app.post('/api/lumen/ear', async (req, res) => {
  const body = req.body ?? {};
  const audioData =
    typeof body.audioData === 'string' && body.audioData.trim() ? body.audioData.trim() : null;
  const language = LANGUAGE_CODES.includes(body.language)
    ? body.language
    : body.language === undefined
      ? 'en'
      : null;

  if (language === null || !audioData || audioData.length > 16_000_000) {
    return res.status(400).json({ error: 'Please add an audio or video file first.' });
  }

  try {
    getGeminiApiKey();
  } catch (error) {
    console.error('Gemini API key is unavailable:', error);
    return res.status(503).json({ error: 'Lumen is not connected yet. Please try again later.' });
  }

  let parsed;
  try {
    parsed = parseAudioData(audioData);
  } catch (error) {
    console.warn('Invalid audio data received:', error);
    return res.status(400).json({ error: 'That file could not be read. Try an audio file or a short video clip.' });
  }

  const buffer = Buffer.from(parsed.data, 'base64');

  const geminiPromise = (async () => {
    const text = await geminiTextOnce({
      systemText: buildEarSystemPrompt(LANGUAGE_LABELS[language]),
      contents: [
        {
          role: 'user',
          parts: [
            { text: 'Listen to this clip and analyze it.' },
            { inlineData: { mimeType: parsed.mimeType, data: parsed.data } },
          ],
        },
      ],
      asJson: true,
      maxTokens: 4096,
      timeoutMs: 90_000,
    });
    if (!text) return null;
    return normalizeEarRead(JSON.parse(stripJsonFences(text)));
  })();

  const [auddResult, geminiResult] = await Promise.allSettled([
    identifySong(buffer, parsed.mimeType),
    geminiPromise,
  ]);

  const analysis = geminiResult.status === 'fulfilled' ? geminiResult.value : null;
  if (!analysis) {
    if (geminiResult.status === 'rejected') console.error('Lumen ear analysis failed:', geminiResult.reason);
    return res.status(502).json({ error: "Lumen couldn't listen to that. Please try again." });
  }

  const audd =
    auddResult.status === 'fulfilled'
      ? auddResult.value
      : { enabled: Boolean(process.env.ACOUSTID_API_KEY || process.env.AUDD_API_TOKEN), song: null };

  return res.json({ musicIdEnabled: audd.enabled, song: audd.song, analysis });
});

app.post('/api/telegram/webhook', async (req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return res.status(404).json({ error: 'Not found.' });
  tgRegisterCommands(token);
  res.json({ ok: true });
  try {
    const update = req.body ?? {};
    if (update.callback_query) {
      const query = update.callback_query;
      const chatId = query.message?.chat?.id;
      if (chatId && query.data === 'menu:open') {
        await tgApi(token, 'answerCallbackQuery', { callback_query_id: query.id });
        await tgSend(token, chatId, BOT_WELCOME, 'full');
        return;
      }
      const mode = String(query.data ?? '').replace('mode:', '');
      if (chatId && BOT_SERVICES.some((service) => service.mode === mode)) {
        const state = getBotState(`tg:${chatId}`);
        state.mode = mode;
        if (mode === 'chat' || mode === 'support') state.history = [];
        await tgApi(token, 'answerCallbackQuery', { callback_query_id: query.id });
        await tgSend(token, chatId, botService(mode).prompt, false);
      }
      return;
    }
    const message = update.message;
    const chatId = message?.chat?.id;
    const text = typeof message?.text === 'string' ? message.text.trim() : '';
    if (!chatId || !text) return;
    const state = getBotState(`tg:${chatId}`);
    if (text === '/start' || text === '/menu') {
      state.mode = 'chat';
      state.history = [];
      await tgSend(token, chatId, BOT_WELCOME, 'full');
      return;
    }
    const reply = await botBrain(state, text);
    await tgSend(token, chatId, reply, 'dots');
  } catch (error) {
    console.error('Telegram bot failed:', error);
  }
});

// ----- Messenger -----

async function fbSend(token, recipientId, text, withMenu) {
  const chunks = [];
  let rest = text;
  while (rest.length > 1900) {
    chunks.push(rest.slice(0, 1900));
    rest = rest.slice(1900);
  }
  chunks.push(rest);
  for (let i = 0; i < chunks.length; i += 1) {
    const message = { text: chunks[i] };
    if (withMenu && i === chunks.length - 1) {
      message.quick_replies = BOT_SERVICES.map((service) => ({
        content_type: 'text',
        title: service.title.slice(0, 20),
        payload: `mode:${service.mode}`,
      }));
    }
    await fetch(`https://graph.facebook.com/v19.0/me/messages?access_token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient: { id: recipientId }, messaging_type: 'RESPONSE', message }),
    });
  }
}

app.get('/api/messenger/webhook', (req, res) => {
  const verifyToken = process.env.MESSENGER_VERIFY_TOKEN;
  if (
    verifyToken &&
    req.query['hub.mode'] === 'subscribe' &&
    req.query['hub.verify_token'] === verifyToken
  ) {
    return res.status(200).send(req.query['hub.challenge']);
  }
  return res.status(403).send('Verification failed.');
});

app.post('/api/messenger/webhook', async (req, res) => {
  const token = process.env.MESSENGER_PAGE_TOKEN;
  if (!token) return res.status(404).json({ error: 'Not found.' });
  res.json({ ok: true });
  try {
    const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];
    for (const entry of entries) {
      const events = Array.isArray(entry.messaging) ? entry.messaging : [];
      for (const event of events) {
        const senderId = event.sender?.id;
        if (!senderId) continue;
        const state = getBotState(`fb:${senderId}`);
        const payload = event.message?.quick_reply?.payload ?? event.postback?.payload ?? '';
        if (typeof payload === 'string' && payload.startsWith('mode:')) {
          const mode = payload.replace('mode:', '');
          if (BOT_SERVICES.some((service) => service.mode === mode)) {
            state.mode = mode;
            if (mode === 'chat' || mode === 'support') state.history = [];
            await fbSend(token, senderId, botService(mode).prompt, false);
          }
          continue;
        }
        const text = typeof event.message?.text === 'string' ? event.message.text.trim() : '';
        if (!text) continue;
        if (text === '/menu' || text.toLowerCase() === 'menu' || text === 'ابدأ') {
          state.mode = 'chat';
          state.history = [];
          await fbSend(token, senderId, BOT_WELCOME, true);
          continue;
        }
        const reply = await botBrain(state, text);
        await fbSend(token, senderId, reply, false);
      }
    }
  } catch (error) {
    console.error('Messenger bot failed:', error);
  }
});
      

// ---------------------------------------------------------------------------
// Web Push (2026-12-28): notifications outside the app / lock screen.
// VAPID keys from env (VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY) or generated once
// and kept in server/push-keys.json (ephemeral on Render: subscriptions made
// under old keys stop working after a redeploy that loses the file; setting
// the env vars makes them permanent). Private key never leaves the server.
// Subscriptions + client-registered reminders live in server/push-store.json.
// ---------------------------------------------------------------------------
const PUSH_KEYS_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'push-keys.json');
const PUSH_STORE_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'push-store.json');
const vapid = (() => {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
  }
  try { const k = JSON.parse(fs.readFileSync(PUSH_KEYS_FILE, 'utf8')); if (k.publicKey && k.privateKey) return k; } catch { /* generate */ }
  const k = webpush.generateVAPIDKeys();
  try { fs.writeFileSync(PUSH_KEYS_FILE, JSON.stringify(k)); } catch { /* in-memory only */ }
  return k;
})();
webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:contact.lumenxai@gmail.com', vapid.publicKey, vapid.privateKey);
const pushStore = (() => {
  try { const v = JSON.parse(fs.readFileSync(PUSH_STORE_FILE, 'utf8')); if (v && v.subs && v.reminders) return v; } catch { /* fresh */ }
  return { subs: {}, reminders: [] };
})();
function savePushStore() { try { fs.writeFileSync(PUSH_STORE_FILE, JSON.stringify(pushStore)); } catch { /* ignore */ } }
async function sendPush(sub, payload) {
  try { await webpush.sendNotification(sub, JSON.stringify(payload)); return true; }
  catch (err) {
    if (err && (err.statusCode === 404 || err.statusCode === 410)) { delete pushStore.subs[sub.endpoint]; savePushStore(); }
    return false;
  }
}
app.get('/api/lumen/push/public-key', (req, res) => { res.json({ publicKey: vapid.publicKey }); });
app.post('/api/lumen/push/subscribe', (req, res) => {
  const { subscription, reminders } = req.body || {};
  if (!subscription || !subscription.endpoint || !subscription.keys) return res.status(400).json({ error: 'Bad subscription.' });
  pushStore.subs[subscription.endpoint] = subscription;
  if (Array.isArray(reminders)) {
    pushStore.reminders = pushStore.reminders.filter((r) => r.endpoint !== subscription.endpoint);
    for (const r of reminders.slice(0, 100)) {
      if (r && r.at > Date.now()) pushStore.reminders.push({ id: String(r.id || r.at), endpoint: subscription.endpoint, title: String(r.title || 'Lumen X').slice(0, 80), body: String(r.body || '').slice(0, 200), at: Number(r.at) });
    }
  }
  savePushStore();
  res.json({ ok: true, reminders: pushStore.reminders.filter((r) => r.endpoint === subscription.endpoint).length });
});
app.post('/api/lumen/push/test', async (req, res) => {
  const sub = pushStore.subs[(req.body || {}).endpoint];
  if (!sub) return res.status(404).json({ error: 'Not subscribed.' });
  const ok = await sendPush(sub, { title: 'Lumen X', body: 'Your reminders now reach your phone. 💚', url: '/' });
  res.status(ok ? 200 : 502).json({ ok });
});
setInterval(async () => {
  const now = Date.now();
  const due = pushStore.reminders.filter((r) => r.at <= now);
  if (!due.length) return;
  pushStore.reminders = pushStore.reminders.filter((r) => r.at > now);
  savePushStore();
  for (const r of due) {
    const sub = pushStore.subs[r.endpoint];
    if (sub) await sendPush(sub, { title: r.title, body: r.body, url: '/' });
  }
}, 60000);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

// ---------------------------------------------------------------------------
// Static frontend (production). In development, Vite serves the frontend
// itself and proxies /api here — see vite.config.ts.
// ---------------------------------------------------------------------------

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
app.use(express.static(distDir));
// Single-page app fallback: every non-API route returns the app page.
app.get('*', (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Lumen X server listening on port ${PORT}`);
});
