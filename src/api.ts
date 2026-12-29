// The contract between the browser and our server.
// These shapes mirror the original Lumen X API exactly — do not rename fields.

import { invisiblePowersContext } from './invisiblePowers';

export type LumenLanguage = 'ar' | 'en' | 'tr' | 'de' | 'pt' | 'ru' | 'es' | 'zh' | 'ko' | 'ja' | 'vi' | 'dz' | 'fr' | 'it' | 'nl' | 'pl' | 'uk' | 'hi' | 'ur' | 'bn' | 'id' | 'fa' | 'he' | 'sv' | 'el' | 'cs' | 'ro' | 'hu' | 'th' | 'az' | 'ms' | 'sw' | 'am' | 'no' | 'da' | 'fi' | 'sk' | 'hr' | 'sr' | 'bg' | 'lt' | 'ka' | 'hy' | 'uz' | 'kk' | 'ta' | 'te' | 'ml' | 'km' | 'my';

export type LumenMode = 'read' | 'scam' | 'conversation';



export interface LumenAnalysisInput {
  /** The message / paragraph the user cannot place. May be empty if an image is attached. */
  prompt: string;
  /** Attached screenshot as a data URL, or null. */
  imageData: string | null;
  /** Language the analysis should be written in. */
  language: LumenLanguage;
  mode: LumenMode;
    /** Ask for the detailed explanation with evidence. */
  deep?: boolean;
}

export interface LumenDeepPoint {
  title: string;
  detail: string;
  /** Exact quote from the user's text, or empty when there is none. */
  evidence: string;
}

export interface LumenDeepDive {
  overview: string;
  points: LumenDeepPoint[];
  senderTone: string;
  hiddenMeanings: string[];
  hardWords: { word: string; meaning: string }[];
  ambiguities: string[];
}


export interface LumenAnalysis {
  /** The short version: one clear read of the situation. */
  summary: string;
  /** Bullet points: what is really being said, intent, undertone, risks. */
  whatItMeans: string[];
  /** One grounded action the user can take now. */
  nextStep: string;
  /** Words the user can copy and send. */
  reply: string;
    replyOptions: { tone: string; text: string }[];
  risk?: { level: 'low' | 'medium' | 'high'; signals: string[] };
    deep?: LumenDeepDive;
  /** Short label for the reply's tone, e.g. "Calm and direct". */
  replyTone: string;
}async function fetchWithRetry(url: string, init: RequestInit, attempts = 3): Promise<Response> {
  const delays = [1000, 2500];
  let lastError: unknown = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const response = await fetch(url, init);
      if (response.status !== 502 && response.status !== 503 && response.status !== 429) return response;
      lastError = new Error(`Request failed with status ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < attempts - 1) {
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Request failed.');
}


/** Send the input to our server and return the analysis. Throws an Error with a readable message on failure. */
export async function analyzeInput(input: LumenAnalysisInput): Promise<LumenAnalysis> {
  const response = await fetchWithRetry
    ('/api/lumen/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    // The server reports problems as { "error": "..." } — show that text to the user.
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not complete that read. Check your connection and try again.');
  }

  return (await response.json()) as LumenAnalysis;
}
export interface LumenEarSong {
  title: string;
  artist: string;
  album: string;
  releaseDate: string;
  label: string;
  link: string;
  timecode: string;
}

export interface LumenEarMusicGuess {
  title: string;
  artist: string;
  confidence: string;
}

export interface LumenEarVoiceGuess {
  who: string;
  work: string;
  confidence: string;
}

export interface LumenEarAnalysis {
  kind: string;
  headline: string;
  description: string;
  transcript: string;
  spokenLanguage: string;
  tone: string[];
  energy: string;
  musicGuess: LumenEarMusicGuess | null;
  voiceGuess: LumenEarVoiceGuess | null;
}

export interface LumenEarResult {
  musicIdEnabled: boolean;
  song: LumenEarSong | null;
  analysis: LumenEarAnalysis;
}

export interface LumenEarInput {
  audioData: string;
  language: LumenLanguage;
}

/** Your Ear: fingerprint music identification plus a full listening analysis. */
export async function transcribeAudio(audioData: string): Promise<{ transcript: string; language: LumenLanguage | null }> {
  const response = await fetchWithRetry('/api/lumen/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioData }),
  });
  const data = (await response.json().catch(() => null)) as { transcript?: unknown; language?: unknown; error?: unknown } | null;
  if (!response.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : "Lumen couldn't listen to that. Try again.");
  }
  return {
    transcript: typeof data?.transcript === 'string' ? data.transcript : '',
    language: typeof data?.language === 'string' ? (data.language as LumenLanguage) : null,
  };
}

export async function analyzeEar(input: LumenEarInput): Promise<LumenEarResult> {
  const response = await fetchWithRetry('/api/lumen/ear', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not listen to that. Check your connection and try again.');
  }

  const body = (await response.json()) as LumenEarResult;
  if (!body || !body.analysis || typeof body.analysis.headline !== 'string') {
    throw new Error('Lumen could not listen to that yet.');
  }
  return body;
}

export interface LumenChatMessage {
  role: 'user' | 'assistant';
  text: string;
  audioUrl?: string;
  fileName?: string;
  displayText?: string;
  imageData?: string;
  videoData?: string;
  artUrl?: string;
  artPrompt?: string;
  voiceLang?: string;
  at?: number;
}

export interface LumenChatInput {
  prompt: string;
  analysis: LumenAnalysis;
  messages: LumenChatMessage[];
  language: LumenLanguage;
}

export async function chatFollowUp(input: LumenChatInput): Promise<string> {
  const response = await fetchWithRetry
    ('/api/lumen/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(withMemory(input)),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not answer that. Check your connection and try again.');
  }

  const body = (await response.json()) as { reply?: string };
  if (!body.reply) {
    throw new Error('Lumen could not answer that yet.');
  }
  return body.reply;
}

export interface LumenSupportInput {
  messages: LumenChatMessage[];
  language: LumenLanguage;
}

/** A supportive conversation with Lumen — listening and balance, not a diagnosis. */
export async function supportChat(input: LumenSupportInput): Promise<string> {
  const response = await fetchWithRetry('/api/lumen/support', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not answer that. Check your connection and try again.');
  }

  const body = (await response.json()) as { reply?: string };
  if (!body.reply) {
    throw new Error('Lumen could not answer that yet.');
  }
  return body.reply;
}


export interface LumenGeneralInput {
  messages: LumenChatMessage[];
  language: LumenLanguage;
  memory?: string;
  voiceCall?: boolean;
}

function withMemory(input: LumenGeneralInput & { prompt?: string }): LumenGeneralInput {
  try {
    const parts: string[] = [];
    const powers = invisiblePowersContext(input.messages ?? [], input.prompt);
    if (powers) parts.push(powers);
    const memory = window.localStorage.getItem('lumenx_memory_facts')?.trim();
    if (memory) parts.push(memory);
    const rawProject = window.localStorage.getItem('lumenx_active_project');
    if (rawProject) {
      const project = JSON.parse(rawProject) as { title?: string; note?: string };
      const note = (project.note ?? '').trim();
      if (project.title) parts.push(`The user is chatting inside their project "${project.title}".${note ? ` Project notes: ${note}` : ''} Keep your answers relevant to this project.`);
    }
    if (parts.length > 0) return { ...input, memory: parts.join('\n').slice(0, 4000) };
  } catch {
    /* storage unavailable */
  }
  return input;
}

/** A general conversation with Lumen — ask anything. */
export async function generalChat(input: LumenGeneralInput): Promise<string> {
  const response = await fetchWithRetry('/api/lumen/general-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(withMemory(input)),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not answer that. Check your connection and try again.');
  }

  const body = (await response.json()) as { reply?: string };
  if (!body.reply) {
    throw new Error('Lumen could not answer that yet.');
  }
  return body.reply;
}

export interface LumenImageRead {
  whatItIs: string;
  details: string[];
  verdict: string;
  whatToDo: string[];
  howToHandle: string;
}

export interface LumenImageInput {
  imageData: string;
  question: string;
  language: LumenLanguage;
}

/** A dedicated read of one image: what it is, the verdict, what to do, how to handle it. */
export async function analyzeImage(input: LumenImageInput): Promise<LumenImageRead> {
  const response = await fetchWithRetry('/api/lumen/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not read that image. Check your connection and try again.');
  }

  const body = (await response.json()) as LumenImageRead;
  if (!body || typeof body.whatItIs !== 'string' || typeof body.verdict !== 'string') {
    throw new Error('Lumen could not read that image yet.');
  }
  return body;
}


export interface LumenShieldRead {
  verdict: string;
  riskLevel: 'low' | 'medium' | 'high';
  kind: string;
  signals: string[];
  evidence: string[];
  whatToDo: string[];
  howToHandle: string;
}

export interface LumenShieldInput {
  text: string;
  imageData: string | null;
  language: LumenLanguage;
}

/** Scam, fraud and manipulation check for a message, an offer, an account, or a screenshot. */
export async function checkShield(input: LumenShieldInput): Promise<LumenShieldRead> {
  const response = await fetchWithRetry('/api/lumen/shield', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not check that. Check your connection and try again.');
  }

  const body = (await response.json()) as LumenShieldRead;
  if (!body || typeof body.verdict !== 'string' || typeof body.riskLevel !== 'string') {
    throw new Error('Lumen could not check that yet.');
  }
  return body;
}


export interface LumenAdvisorRead {
  verdict: string;
  why: string[];
  theAction: string;
  exactWords: string;
  avoid: string[];
  costOfWaiting: string;
}

export interface LumenAdvisorInput {
  situation: string;
  language: LumenLanguage;
}

/** Decision advice for a situation: one verdict, one action, the exact words. */
export async function adviseMe(input: LumenAdvisorInput): Promise<LumenAdvisorRead> {
  const response = await fetchWithRetry('/api/lumen/advisor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not advise on that. Check your connection and try again.');
  }

  const body = (await response.json()) as LumenAdvisorRead;
  if (!body || typeof body.verdict !== 'string' || typeof body.theAction !== 'string') {
    throw new Error('Lumen could not advise on that yet.');
  }
  return body;
}



export interface LumenStudyStep {
  title: string;
  work: string;
  why: string;
}

export interface LumenStudyRead {
  subject: string;
  givens: string[];
  steps: LumenStudyStep[];
  finalAnswer: string;
  check: string;
  watchOut: string;
}

export interface LumenStudyInput {
  problem: string;
  imageData?: string | null;
  context?: string;
  language: LumenLanguage;
}

/** Step-by-step teaching for any subject and level: key points, steps, verified answer. */
export async function solveStudy(input: LumenStudyInput): Promise<LumenStudyRead> {
  const response = await fetchWithRetry('/api/lumen/study', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not solve that. Check your connection and try again.');
  }

  const body = (await response.json()) as LumenStudyRead;
  if (!body || typeof body.finalAnswer !== 'string' || !Array.isArray(body.steps)) {
    throw new Error('Lumen could not solve that yet.');
  }
  return body;
}


export interface LumenResearchSource {
  title: string;
  uri: string;
}

export interface LumenResearchResult {
  answer: string;
  sources: LumenResearchSource[];
}

export interface LumenResearchInput {
  question: string;
  language: LumenLanguage;
}

/** Researched answer with named sources: detailed, evidenced, web-backed. */
export async function researchTopic(input: LumenResearchInput): Promise<LumenResearchResult> {
  const response = await fetchWithRetry('/api/lumen/research', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not research that. Check your connection and try again.');
  }

  const body = (await response.json()) as LumenResearchResult;
  if (!body || typeof body.answer !== 'string' || !body.answer) {
    throw new Error('Lumen could not research that yet.');
  }
  return { answer: body.answer, sources: Array.isArray(body.sources) ? body.sources : [] };
}



export interface LumenFlashcard { q: string; a: string; }
export interface LumenQuizQuestion { q: string; options: string[]; correctIndex: number; }
export interface LumenFlashcardDeck { title: string; flashcards: LumenFlashcard[]; quiz: LumenQuizQuestion[]; }

/** Your Flashcards: Q&A cards + a 3-question quiz generated from an answer. */
export async function makeFlashcards(input: { source: string; language: LumenLanguage }): Promise<LumenFlashcardDeck> {
  const response = await fetchWithRetry('/api/lumen/flashcards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not make flashcards. Check your connection and try again.');
  }
  const body = (await response.json()) as LumenFlashcardDeck;
  if (!body || !Array.isArray(body.flashcards) || body.flashcards.length === 0) {
    throw new Error('Lumen could not make flashcards yet.');
  }
  return { title: body.title || '', flashcards: body.flashcards, quiz: Array.isArray(body.quiz) ? body.quiz : [] };
}

export type LumenLevel = 'simplify' | 'normal' | 'deepen';

/** Your Level: rewrite an answer simpler or deeper, same facts and language. */
export async function rewriteAtLevel(input: { source: string; level: LumenLevel; language: LumenLanguage }): Promise<string> {
  const response = await fetchWithRetry('/api/lumen/level', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'Lumen could not rewrite that. Check your connection and try again.');
  }
  const body = (await response.json()) as { text?: string };
  if (!body || typeof body.text !== 'string' || !body.text.trim()) throw new Error('Lumen could not rewrite that yet.');
  return body.text;
}

async function streamRequestOnce(path: string, input: unknown, onChunk: (text: string) => void): Promise<string> {
  const delays = [1500, 3000, 5000, 8000];
  let response: Response | null = null;
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      response = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...(input as Record<string, unknown>), stream: true }),
      });
      if (response.status !== 502 && response.status !== 503 && response.status !== 429) break;
      lastError = new Error(`Request failed with status ${response.status}`);
      response = null;
    } catch (error) {
      lastError = error;
      response = null;
    }
    if (attempt < 4) {
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }
  if (!response) {
    throw lastError instanceof Error ? lastError : new Error('Request failed.');
  }
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body && typeof body.error === 'string' && body.error) message = body.error;
    } catch {
      // keep the default message
    }
    throw new Error(message);
  }
  if (!response.body) throw new Error('Streaming is not available right now.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';
  let streamError = '';
  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) return;
    const data = trimmed.slice(5).trim();
    if (!data || data === '[DONE]') return;
    try {
      const payload = JSON.parse(data) as { t?: string; error?: string };
      if (typeof payload.t === 'string' && payload.t) {
        full += payload.t;
        onChunk(payload.t);
      }
      if (typeof payload.error === 'string' && payload.error) streamError = payload.error;
    } catch {
      // ignore partial lines
    }
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx = buffer.indexOf('\n');
    while (idx >= 0) {
      handleLine(buffer.slice(0, idx));
      buffer = buffer.slice(idx + 1);
      idx = buffer.indexOf('\n');
    }
  }
  if (buffer.trim()) handleLine(buffer);
  if (streamError && !full) throw new Error(streamError);
  const reply = full.trim();
  if (!reply) throw new Error("Lumen couldn't find an answer for that yet.");
  return reply;
}

// A stream that fails before a single word arrives is retried silently, so
// a brief upstream refusal never reaches the user as an error. This is safe
// because streamRequestOnce only throws when nothing was shown yet.
async function streamRequest(path: string, input: unknown, onChunk: (text: string) => void): Promise<string> {
  const delays = [2000, 4000];
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await streamRequestOnce(path, input, onChunk);
    } catch (error) {
      lastError = error;
    }
    if (attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Request failed.');
}

/** Follow-up chat with the reply written live, chunk by chunk. */
export async function chatFollowUpStream(input: LumenChatInput, onChunk: (text: string) => void): Promise<string> {
  return streamRequest('/api/lumen/chat', withMemory(input), onChunk);
}

/** Support chat with the reply written live, chunk by chunk. */
export async function supportChatStream(input: LumenSupportInput, onChunk: (text: string) => void): Promise<string> {
  return streamRequest('/api/lumen/support', input, onChunk);
}

/** General chat with the reply written live, chunk by chunk. */
export async function generalChatStream(input: LumenGeneralInput, onChunk: (text: string) => void): Promise<string> {
  return streamRequest('/api/lumen/general-chat', withMemory(input), onChunk);
}


export interface LumenNewsItem {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
}

export interface LumenNewsResult {
  items: LumenNewsItem[];
  briefing: string;
}

export async function fetchNews(topic: string, language: LumenLanguage): Promise<LumenNewsResult> {
  const response = await fetch(`/api/lumen/news?topic=${encodeURIComponent(topic)}&language=${encodeURIComponent(language)}`);
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    throw new Error(data?.error || 'News could not be loaded. Try again.');
  }
  return data as unknown as LumenNewsResult;
}


export interface LumenLinkResult {
  title: string;
  summary: string;
  kind: string;
}

export async function readLink(url: string, focus: string, language: LumenLanguage): Promise<LumenLinkResult> {
  const response = await fetch('/api/lumen/read-link', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, focus, language }),
  });
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    throw new Error(data?.error || 'That link could not be read. Try again.');
  }
  return data as unknown as LumenLinkResult;
}

export interface LumenWeatherResult {
  name: string;
  country: string;
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
  };
}

export async function fetchWeather(city: string, language: LumenLanguage): Promise<LumenWeatherResult> {
  const response = await fetch(`/api/lumen/weather?city=${encodeURIComponent(city)}&language=${encodeURIComponent(language)}`);
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    throw new Error(data?.error || 'Weather could not be loaded. Try again.');
  }
  return data as unknown as LumenWeatherResult;
}


export interface LumenTranslateInput {
  text: string;
  from: string;
  to: LumenLanguage;
  imageData?: string;
  language: LumenLanguage;
}

export async function translateText(input: LumenTranslateInput): Promise<string> {
  const response = await fetch('/api/lumen/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = (await response.json().catch(() => null)) as { error?: string; translation?: string } | null;
  if (!response.ok || !data?.translation) {
    throw new Error(data?.error || 'Translation failed. Try again.');
  }
  return data.translation;
}
