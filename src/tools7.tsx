import { useRef, useState } from 'react';
import { Languages, Dumbbell, Handshake, Radar, BookOpen, Sparkles, ShieldCheck, Mic, Copy, Check, Plus, Trash2, RefreshCw, Send, Zap, GraduationCap, Ear } from 'lucide-react';
import { generalChat, fetchNews, checkShield, type LumenLanguage } from './api';

// Seven developments INSIDE the chat core (user rule 2026-12-28): tools, not windows.
const load = <T,>(k: string, fb: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch { return fb; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };
const card = 'rounded-3xl border border-[var(--color-accent)]/25 p-4 text-white shadow-[0_10px_40px_rgba(0,0,0,.45)]';
const cardStyle = { background: 'linear-gradient(160deg,rgba(10,45,32,.92),rgba(2,18,12,.96))' } as const;
const inputCls = 'h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-[var(--color-primary)]/60';
const areaCls = 'w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm leading-6 text-white outline-none placeholder:text-white/40 focus:border-[var(--color-primary)]/60';
const btnCls = 'flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[var(--color-accent)] to-[var(--color-primary)] px-4 text-sm font-bold text-[#06281a] disabled:opacity-50';
const outCls = 'mt-3 whitespace-pre-wrap rounded-2xl border border-[var(--color-accent)]/25 bg-black/25 px-3 py-2.5 text-sm leading-6';
type LFn = (a: string, e: string) => string;
type Tool = 'live' | 'coach' | 'negotiator' | 'radar' | 'library' | 'mirror' | 'guardian';

export default function ChatTools({ language, onShortcut }: { language: LumenLanguage; onShortcut: (d: 'study' | 'shield' | 'ear' | 'translator') => void }) {
  const ar = language === 'ar' || language === 'dz';
  const L: LFn = (a, e) => (ar ? a : e);
  const [open, setOpen] = useState<Tool | null>(null);
  const tools: { k: Tool; label: string; Icon: typeof Languages }[] = [
    { k: 'live', label: L('مترجمك الحي', 'Your Live Translator'), Icon: Languages },
    { k: 'coach', label: L('مدربك', 'Your Coach'), Icon: Dumbbell },
    { k: 'negotiator', label: L('مفاوضك', 'Your Negotiator'), Icon: Handshake },
    { k: 'radar', label: L('رادارك', 'Your Radar'), Icon: Radar },
    { k: 'library', label: L('مكتبتك', 'Your Library'), Icon: BookOpen },
    { k: 'mirror', label: L('مرآتك', 'Your Mirror'), Icon: Sparkles },
    { k: 'guardian', label: L('حارسك', 'Your Guardian'), Icon: ShieldCheck },
  ];
  const shortcuts: { d: 'study' | 'shield' | 'ear' | 'translator'; label: string; Icon: typeof Zap }[] = [
    { d: 'study', label: L('دراستك', 'Your Study'), Icon: GraduationCap },
    { d: 'shield', label: L('حمايتك', 'Your Shield'), Icon: ShieldCheck },
    { d: 'ear', label: L('أذنك', 'Your Ear'), Icon: Ear },
    { d: 'translator', label: L('مترجمك', 'Your Translator'), Icon: Languages },
  ];
  return (
    <div className="mb-3" data-testid="container-chat-tools">
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Your tools">
        {tools.map(({ k, label, Icon }) => (
          <button key={k} type="button" role="tab" aria-selected={open === k} data-testid={`button-tool-${k}`} onClick={() => setOpen(open === k ? null : k)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold ${open === k ? 'border-[var(--color-accent)] bg-[var(--color-primary)]/30 text-white' : 'border-[var(--color-accent)]/30 bg-black/30 text-white/75'}`}>
            <Icon className="h-3.5 w-3.5 text-[var(--color-accent)]" />{label}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 overflow-x-auto pb-1" aria-label="Your Shortcuts">
        <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-white/50"><Zap className="h-3.5 w-3.5 text-[var(--color-accent)]" />{L('اختصاراتك', 'Your Shortcuts')}</span>
        {shortcuts.map(({ d, label, Icon }) => (
          <button key={d} type="button" data-testid={`button-shortcut-${d}`} onClick={() => onShortcut(d)}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-[11px] font-semibold text-white/70">
            <Icon className="h-3.5 w-3.5 text-[var(--color-accent)]" />{label}
          </button>
        ))}
      </div>
      {open && (
        <div className="mt-2">
          {open === 'live' && <LiveTool L={L} language={language} />}
          {open === 'coach' && <CoachTool L={L} language={language} />}
          {open === 'negotiator' && <NegotiatorTool L={L} language={language} />}
          {open === 'radar' && <RadarTool L={L} language={language} />}
          {open === 'library' && <LibraryTool L={L} language={language} />}
          {open === 'mirror' && <MirrorTool L={L} language={language} />}
          {open === 'guardian' && <GuardianTool L={L} language={language} />}
        </div>
      )}
    </div>
  );
}

const LANGS = [
  { code: 'ar', label: 'العربية' }, { code: 'en', label: 'English' }, { code: 'de', label: 'Deutsch' },
  { code: 'tr', label: 'Türkçe' }, { code: 'fr', label: 'Français' }, { code: 'es', label: 'Español' }, { code: 'it', label: 'Italiano' },
];
function LiveTool({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [to, setTo] = useState('en'); const [said, setSaid] = useState(''); const [out, setOut] = useState('');
  const [listening, setListening] = useState(false); const [busy, setBusy] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const translate = async (text: string) => {
    if (!text.trim()) return; setBusy(true);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `Translate this into ${LANGS.find((x) => x.code === to)?.label || to}. Reply with the translation only, nothing else:\n${text}` }], language });
      setOut(r);
      try { const u = new SpeechSynthesisUtterance(r.replace(/[*#]/g, '').slice(0, 500)); u.lang = to; speechSynthesis.speak(u); } catch { /* ignore */ }
    } catch { setOut(L('فشلت الترجمة، عاود.', 'Translation failed, try again.')); }
    setBusy(false);
  };
  const toggle = () => {
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const SR = (window as unknown as { SpeechRecognition?: new () => never; webkitSpeechRecognition?: new () => never }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => never }).webkitSpeechRecognition;
    if (!SR) { setOut(L('المتصفح هذا ما يدعمش الصوت، اكتب تحت.', 'This browser has no voice input, type below.')); return; }
    const rec = new SR() as unknown as { lang: string; interimResults: boolean; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };
    rec.lang = language === 'ar' || language === 'dz' ? 'ar-DZ' : language; rec.interimResults = false;
    rec.onresult = (e) => { const t = e.results[0][0].transcript; setSaid(t); void translate(t); };
    rec.onend = () => setListening(false);
    recRef.current = rec; setListening(true); rec.start();
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('مترجمك الحي', 'Your Live Translator')}</p>
    <div className="mt-3 flex gap-2">
      <select value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} data-testid="select-live-lang" aria-label="Target language">
        {LANGS.map((x) => <option key={x.code} value={x.code}>{x.label}</option>)}
      </select>
      <button type="button" onClick={toggle} data-testid="button-live-mic" className={`${btnCls} shrink-0 ${listening ? 'animate-pulse' : ''}`}><Mic className="h-4 w-4" />{listening ? L('يسمع…', 'Listening…') : L('تكلم', 'Speak')}</button>
    </div>
    <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void translate(said); }}>
      <input value={said} onChange={(e) => setSaid(e.target.value)} placeholder={L('ولا اكتب هنا', 'Or type here')} dir="auto" className={inputCls} data-testid="input-live-text" />
      <button type="submit" disabled={busy} className={btnCls} data-testid="button-live-go"><Send className="h-4 w-4" /></button>
    </form>
    {out && <p className={outCls} dir="auto">{out}</p>}
  </div>);
}

function CoachTool({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [body, setBody] = useState(() => load('lumenx_coach_body', ''));
  const [goal, setGoal] = useState(() => load('lumenx_coach_goal', ''));
  const [plan, setPlan] = useState(() => load('lumenx_coach_plan', ''));
  const [busy, setBusy] = useState(false);
  const make = async () => {
    setBusy(true); save('lumenx_coach_body', body); save('lumenx_coach_goal', goal);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `You are my coach. Body: ${body}. Goal: ${goal}. Give me a simple weekly training plan and a simple daily food plan that fit my body and goal. Short, clear, practical. Reply in the same language I write in.` }], language });
      setPlan(r); save('lumenx_coach_plan', r);
    } catch { setPlan(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('مدربك', 'Your Coach')}</p>
    <input value={body} onChange={(e) => setBody(e.target.value)} placeholder={L('جسمك: الطول، الوزن، العمر', 'Your body: height, weight, age')} dir="auto" className={`${inputCls} mt-3`} data-testid="input-coach-body" />
    <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder={L('هدفك: قوة، عضلات، نقصان…', 'Your goal: strength, muscle, lose weight…')} dir="auto" className={`${inputCls} mt-2`} data-testid="input-coach-goal" />
    <button type="button" disabled={busy || !body.trim() || !goal.trim()} onClick={() => void make()} className={`${btnCls} mt-2 w-full`} data-testid="button-coach-make">{busy ? '…' : L('اصنع خطتي', 'Make my plan')}</button>
    {plan && <p className={outCls} dir="auto">{plan}</p>}
  </div>);
}

function NegotiatorTool({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [kind, setKind] = useState('request'); const [tone, setTone] = useState('calm');
  const [situation, setSituation] = useState(''); const [out, setOut] = useState(''); const [busy, setBusy] = useState(false); const [copied, setCopied] = useState(false);
  const kinds = [{ k: 'request', label: L('طلب', 'Request') }, { k: 'apology', label: L('اعتذار', 'Apology') }, { k: 'negotiation', label: L('تفاوض', 'Negotiation') }];
  const tones = [{ k: 'calm', label: L('هادئ', 'Calm') }, { k: 'firm', label: L('حازم', 'Firm') }, { k: 'warm', label: L('دافئ', 'Warm') }];
  const draft = async () => {
    setBusy(true); setCopied(false);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `Draft a ${kind} message for me, ${tone} tone, in my own simple style, ready to send. Situation: ${situation}. Reply with the message only, in the same language as the situation.` }], language });
      setOut(r);
    } catch { setOut(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('مفاوضك', 'Your Negotiator')}</p>
    <div className="mt-3 flex flex-wrap gap-1.5">
      {kinds.map((x) => <button key={x.k} type="button" data-testid={`button-neg-kind-${x.k}`} onClick={() => setKind(x.k)} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${kind === x.k ? 'border-[var(--color-accent)] bg-[var(--color-primary)]/30' : 'border-white/15 text-white/60'}`}>{x.label}</button>)}
      {tones.map((x) => <button key={x.k} type="button" data-testid={`button-neg-tone-${x.k}`} onClick={() => setTone(x.k)} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${tone === x.k ? 'border-[var(--color-accent)] bg-[var(--color-primary)]/30' : 'border-white/15 text-white/60'}`}>{x.label}</button>)}
    </div>
    <textarea value={situation} onChange={(e) => setSituation(e.target.value)} rows={3} placeholder={L('احكي الوضع: لمن، واش حاب تقول؟', 'The situation: to whom, what do you want to say?')} dir="auto" className={`${areaCls} mt-2`} data-testid="input-neg-situation" />
    <button type="button" disabled={busy || !situation.trim()} onClick={() => void draft()} className={`${btnCls} mt-2 w-full`} data-testid="button-neg-draft">{busy ? '…' : L('اكتب الرسالة', 'Draft it')}</button>
    {out && <>
      <p className={outCls} dir="auto">{out}</p>
      <button type="button" data-testid="button-neg-copy" onClick={() => { void navigator.clipboard?.writeText(out).then(() => setCopied(true)).catch(() => {}); }} className="mt-2 flex h-10 items-center gap-2 rounded-xl border border-[var(--color-accent)]/50 px-4 text-sm font-bold text-[var(--color-accent)]">
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? L('تنسخت', 'Copied') : L('انسخ', 'Copy')}
      </button>
    </>}
  </div>);
}

interface Watch { id: number; topic: string; last: string; at: number }
function RadarTool({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [items, setItems] = useState<Watch[]>(() => load('lumenx_radar_v1', []));
  const [topic, setTopic] = useState(''); const [busyId, setBusyId] = useState<number | null>(null); const [note, setNote] = useState('');
  const persist = (n: Watch[]) => { setItems(n); save('lumenx_radar_v1', n); };
  const check = async (w: Watch) => {
    setBusyId(w.id); setNote('');
    try {
      const news = await fetchNews(w.topic, language);
      const top = news.items?.slice(0, 3).map((i) => i.title).join(' · ') || '';
      const summary = top || await generalChat({ messages: [{ role: 'user', text: `What is the latest I should know about: ${w.topic}? Two short lines, honest if you are not sure.` }], language });
      persist(items.map((x) => x.id === w.id ? { ...x, last: summary, at: Date.now() } : x));
    } catch { setNote(L('ما قدرش يفحص دروك، عاود.', 'Could not check now, try again.')); }
    setBusyId(null);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('رادارك', 'Your Radar')}</p>
    <p className="mt-1 text-xs text-white/50">{L('مواضيع وأسعار ومواعيد تهمك. افحصها وقت ما حبيت، والتذكيرات بالتواريخ توصل لإشعارات هاتفك.', 'Topics, prices and dates you care about. Check them anytime; date reminders reach your phone notifications.')}</p>
    <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!topic.trim()) return; persist([{ id: Date.now(), topic: topic.trim(), last: '', at: 0 }, ...items]); setTopic(''); }}>
      <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={L('واش نتابع ليك؟', 'What should I watch?')} dir="auto" className={inputCls} data-testid="input-radar-add" />
      <button type="submit" className={btnCls} data-testid="button-radar-add"><Plus className="h-4 w-4" />{L('تابع', 'Watch')}</button>
    </form>
    <div className="mt-3 space-y-2">{items.map((w) => (
      <div key={w.id} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-sm font-semibold" dir="auto">{w.topic}</span>
          <button type="button" disabled={busyId === w.id} data-testid={`button-radar-check-${w.id}`} onClick={() => void check(w)} className="flex items-center gap-1 rounded-lg border border-[var(--color-accent)]/50 px-2.5 py-1.5 text-xs font-bold text-[var(--color-accent)] disabled:opacity-50">
            <RefreshCw className={`h-3.5 w-3.5 ${busyId === w.id ? 'animate-spin' : ''}`} />{L('افحص', 'Check')}
          </button>
          <button type="button" aria-label="delete" onClick={() => persist(items.filter((x) => x.id !== w.id))} className="text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
        </div>
        {w.last && <p className="mt-1.5 text-xs leading-5 text-white/70" dir="auto">{w.last}</p>}
      </div>))}
      {items.length === 0 && <p className="text-sm text-white/50">{L('ما كاين والو بعد.', 'Nothing watched yet.')}</p>}
    </div>
    {note && <p className="mt-2 text-xs text-white/60">{note}</p>}
  </div>);
}

interface Book { id: number; title: string; text: string }
function LibraryTool({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [books, setBooks] = useState<Book[]>(() => load('lumenx_library_v1', []));
  const [title, setTitle] = useState(''); const [text, setText] = useState('');
  const [openId, setOpenId] = useState<number | null>(null); const [q, setQ] = useState(''); const [out, setOut] = useState(''); const [busy, setBusy] = useState(false);
  const persist = (n: Book[]) => { setBooks(n); save('lumenx_library_v1', n); };
  const ask = async (b: Book, prompt: string) => {
    setBusy(true);
    try { setOut(await generalChat({ messages: [{ role: 'user', text: `${prompt}\n\n--- ${b.title} ---\n${b.text.slice(0, 30000)}` }], language })); }
    catch { setOut(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('مكتبتك', 'Your Library')}</p>
    <div className="mt-3 space-y-2">{books.map((b) => (
      <div key={b.id} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <button type="button" data-testid={`button-library-open-${b.id}`} onClick={() => { setOpenId(openId === b.id ? null : b.id); setOut(''); }} className="min-w-0 flex-1 truncate text-left text-sm font-semibold" dir="auto">{b.title}</button>
          <button type="button" aria-label="delete" onClick={() => persist(books.filter((x) => x.id !== b.id))} className="text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
        </div>
        {openId === b.id && <>
          <button type="button" disabled={busy} data-testid="button-library-summary" onClick={() => void ask(b, 'Summarize this clearly with key points.')} className={`${btnCls} mt-2 w-full`}>{busy ? '…' : L('لخص', 'Summarize')}</button>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void ask(b, `Answer from this text only: ${q}`); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('اسأل على الكتاب', 'Ask about the book')} dir="auto" className={inputCls} data-testid="input-library-q" />
            <button type="submit" disabled={busy} className={btnCls} data-testid="button-library-ask"><Send className="h-4 w-4" /></button>
          </form>
          {out && <p className={outCls} dir="auto">{out}</p>}
        </>}
      </div>))}
      {books.length === 0 && <p className="text-sm text-white/50">{L('زيد كتاب ولا ملخص، واقراه واسأل عليه.', 'Add a book or summary, read it and ask about it.')}</p>}
    </div>
    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={L('عنوان الكتاب', 'Book title')} dir="auto" className={`${inputCls} mt-3`} data-testid="input-library-title" />
    <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={L('الصق النص ولا الملخص هنا', 'Paste the text or summary here')} dir="auto" className={`${areaCls} mt-2`} data-testid="input-library-text" />
    <button type="button" data-testid="button-library-add" disabled={!title.trim() || !text.trim()} onClick={() => { persist([{ id: Date.now(), title: title.trim(), text: text.trim().slice(0, 60000) }, ...books]); setTitle(''); setText(''); }} className={`${btnCls} mt-2 w-full`}><Plus className="h-4 w-4" />{L('زيد للمكتبة', 'Add to library')}</button>
  </div>);
}

function MirrorTool({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [out, setOut] = useState(() => load('lumenx_mirror_last', ''));
  const [busy, setBusy] = useState(false);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return d.toISOString().slice(0, 10); });
  const review = async () => {
    setBusy(true);
    const habits = load<{ name: string; days: string[] }[]>('lumenx_habits_v1', []);
    const dates = load<{ title: string; date: string }[]>('lumenx_dates_v1', []);
    const decks = load<{ title: string; dueAt: number }[]>('lumenx_flashcards_v1', []);
    const health = load<Record<string, { water: number; sleep: number; steps: number }>>('lumenx_health_v1', {});
    const wallet = load<{ label: string; amount: number; at: string }[]>('lumenx_wallet_v1', []);
    const facts = [
      `Habits: ${habits.map((h) => `${h.name} done ${h.days.filter((d) => week.includes(d)).length}/7 days`).join('; ') || 'none'}`,
      `Upcoming dates: ${dates.filter((d) => d.date >= week[6]).map((d) => `${d.title} ${d.date}`).join('; ') || 'none'}`,
      `Flashcard decks due now: ${decks.filter((d) => d.dueAt <= Date.now()).length} of ${decks.length}`,
      `Health this week: ${week.filter((d) => health[d]).map((d) => `${d} water ${health[d].water}, sleep ${health[d].sleep}h, steps ${health[d].steps}`).join('; ') || 'not logged'}`,
      `Spending this week: ${wallet.filter((x) => week.includes(x.at)).reduce((s, x) => s + x.amount, 0)} total`,
    ].join('\n');
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `This is my week in data:\n${facts}\n\nGive me my weekly mirror: what I did, what I learned, and ONE next step. Honest, warm, short. Reply in the language of this instruction's reader: ${language === 'ar' || language === 'dz' ? 'Algerian Arabic' : 'English'}.` }], language });
      setOut(r); save('lumenx_mirror_last', r);
    } catch { setOut(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('مرآتك', 'Your Mirror')}</p>
    <p className="mt-1 text-xs text-white/50">{L('أسبوعك من عاداتك وتواريخك وبطاقاتك وصحتك ومحفظتك، وخطوة وحدة جاية.', 'Your week from habits, dates, flashcards, health and wallet, plus one next step.')}</p>
    <button type="button" disabled={busy} onClick={() => void review()} className={`${btnCls} mt-3 w-full`} data-testid="button-mirror-review">{busy ? '…' : L('شوف أسبوعي', 'Show my week')}</button>
    {out && <p className={outCls} dir="auto">{out}</p>}
  </div>);
}

function GuardianTool({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [text, setText] = useState(''); const [out, setOut] = useState(''); const [risk, setRisk] = useState('');
  const [busy, setBusy] = useState(false);
  const check = async () => {
    if (!text.trim()) return; setBusy(true); setOut(''); setRisk('');
    try {
      const r = await checkShield({ text: text.trim(), imageData: null, language });
      setRisk(r.riskLevel);
      setOut([r.verdict, r.howToHandle, ...(r.whatToDo || [])].filter(Boolean).join('\n'));
    } catch { setOut(L('فشل الفحص، عاود.', 'Check failed, try again.')); }
    setBusy(false);
  };
  const riskLabel = risk === 'high' ? L('خطر عالي، ما تضغطش', 'High risk, do not tap') : risk === 'medium' ? L('حذر، فيه شك', 'Careful, suspicious') : risk === 'low' ? L('يبان آمن', 'Looks safe') : '';
  const riskColor = risk === 'high' ? 'border-red-400/60 bg-red-500/15 text-red-200' : risk === 'medium' ? 'border-amber-400/60 bg-amber-500/15 text-amber-200' : 'border-[var(--color-accent)]/50 bg-[var(--color-primary)]/15 text-[var(--color-accent)]';
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('حارسك', 'Your Guardian')}</p>
    <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={L('الصق الرابط ولا الرسالة المشبوهة قبل ما تضغط', 'Paste the suspicious link or message before you tap')} dir="auto" className={`${areaCls} mt-3`} data-testid="input-guardian-text" />
    <button type="button" disabled={busy || !text.trim()} onClick={() => void check()} className={`${btnCls} mt-2 w-full`} data-testid="button-guardian-check">{busy ? '…' : L('افحص قبل ما نضغط', 'Check before I tap')}</button>
    {riskLabel && <p className={`mt-3 rounded-2xl border px-3 py-2.5 text-sm font-black ${riskColor}`} data-testid="text-guardian-verdict">{riskLabel}</p>}
    {out && <p className={outCls} dir="auto">{out}</p>}
  </div>);
}
