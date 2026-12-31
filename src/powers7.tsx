import { useEffect, useRef, useState } from 'react';
import { Brain, PenLine, ClipboardList, Scale, BookOpenCheck, MoonStar, Plane, Mic, Copy, Check, Trash2, Send, Save, Flame } from 'lucide-react';
import { generalChat, type LumenLanguage } from './api';

// Seven POWERS inside the chat core (user rule 2026-12-29): tools, not windows, not shortcuts.
const load = <T,>(k: string, fb: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch { return fb; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };
const card = 'rounded-3xl border border-[var(--color-accent)]/25 p-4 text-white shadow-[0_10px_40px_rgba(0,0,0,.45)]';
const cardStyle = { background: 'linear-gradient(160deg,rgba(10,45,32,.92),rgba(2,18,12,.96))' } as const;
const inputCls = 'h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-[var(--color-primary)]/60';
const areaCls = 'w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm leading-6 text-white outline-none placeholder:text-white/40 focus:border-[var(--color-primary)]/60';
const btnCls = 'flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[var(--color-accent)] to-[var(--color-primary)] px-4 text-sm font-bold text-[#06281a] disabled:opacity-50';
const outCls = 'mt-3 whitespace-pre-wrap rounded-2xl border border-[var(--color-accent)]/25 bg-black/25 px-3 py-2.5 text-sm leading-6';
type LFn = (a: string, e: string) => string;
type Power = 'memory' | 'style' | 'meeting' | 'compare' | 'lesson' | 'focus' | 'travel';
const replyLang = (language: LumenLanguage) => (language === 'ar' || language === 'dz' ? 'Algerian Arabic' : 'English');

export default function ChatPowers({ language, userTexts }: { language: LumenLanguage; userTexts: string[] }) {
  const ar = language === 'ar' || language === 'dz';
  const L: LFn = (a, e) => (ar ? a : e);
  const [open, setOpen] = useState<Power | null>(null);
  const [focusUntil, setFocusUntil] = useState(() => load<number>('lumenx_focus_until', 0));
  useEffect(() => { const t = setInterval(() => setFocusUntil(load<number>('lumenx_focus_until', 0)), 30000); return () => clearInterval(t); }, []);
  const powers: { k: Power; label: string; Icon: typeof Brain }[] = [
    { k: 'memory', label: L('ذاكرتك الأذكى', 'Your Smarter Memory'), Icon: Brain },
    { k: 'style', label: L('ردك بأسلوبك', 'Your Style Reply'), Icon: PenLine },
    { k: 'meeting', label: L('ملخص اجتماعاتك', 'Your Meeting Summary'), Icon: ClipboardList },
    { k: 'compare', label: L('مقارنتك الذكية', 'Your Smart Compare'), Icon: Scale },
    { k: 'lesson', label: L('درسك اليومي', 'Your Daily Lesson'), Icon: BookOpenCheck },
    { k: 'focus', label: L('وضع تركيزك', 'Your Focus Mode'), Icon: MoonStar },
    { k: 'travel', label: L('مساعد سفرك', 'Your Travel Assistant'), Icon: Plane },
  ];
  return (
    <div className="mb-3" data-testid="container-chat-powers">
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Your powers">
        {powers.map(({ k, label, Icon }) => (
          <button key={k} type="button" role="tab" aria-selected={open === k} data-testid={`button-power-${k}`} onClick={() => setOpen(open === k ? null : k)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold ${open === k ? 'border-[var(--color-accent)] bg-[var(--color-primary)]/30 text-white' : 'border-[var(--color-accent)]/30 bg-black/30 text-white/75'}`}>
            <Icon className="h-3.5 w-3.5 text-[var(--color-accent)]" />{label}
            {k === 'focus' && focusUntil > Date.now() && <span className="rounded-full bg-[var(--color-primary)] px-1.5 py-0.5 text-[10px] font-black text-[#06281a]" data-testid="chip-focus-on">{L('خدام', 'ON')}</span>}
          </button>
        ))}
      </div>
      {open && (
        <div className="mt-2">
          {open === 'memory' && <MemoryPower L={L} userTexts={userTexts} />}
          {open === 'style' && <StylePower L={L} language={language} />}
          {open === 'meeting' && <MeetingPower L={L} language={language} />}
          {open === 'compare' && <ComparePower L={L} language={language} />}
          {open === 'lesson' && <LessonPower L={L} language={language} />}
          {open === 'focus' && <FocusPower L={L} onChange={setFocusUntil} />}
          {open === 'travel' && <TravelPower L={L} language={language} />}
        </div>
      )}
    </div>
  );
}

const REMEMBER_RE = /(اسمي|أنا من|نسكن|نحب|نخدم|نقرا|هدفي|عيد ميلاد|my name|i live|i love|i work|i study|my goal|birthday|remember|تفكر|احفظ)/i;
function MemoryPower({ L, userTexts }: { L: LFn; userTexts: string[] }) {
  const [saved, setSaved] = useState<string[]>([]);
  const facts = (() => { try { return localStorage.getItem('lumenx_memory_facts') || ''; } catch { return ''; } })();
  const suggestions = [...new Set(userTexts.map((t) => t.trim()).filter((t) => t.length >= 8 && t.length <= 220 && REMEMBER_RE.test(t) && !facts.includes(t)))].slice(-6).reverse();
  const keep = (t: string) => {
    try {
      const cur = localStorage.getItem('lumenx_memory_facts') || '';
      localStorage.setItem('lumenx_memory_facts', (cur ? `${cur}\n${t}` : t).slice(0, 1500));
      const mem = load<{ id: number; text: string }[]>('lumenx_memory_v1', []);
      save('lumenx_memory_v1', [{ id: Date.now(), text: t }, ...mem]);
    } catch { /* ignore */ }
    setSaved((s) => [...s, t]);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('ذاكرتك الأذكى', 'Your Smarter Memory')}</p>
    <p className="mt-1 text-xs text-white/50">{L('يلقط من محادثتك واش يستاهل يتحفظ، وانت تقرر بضغطة.', 'It spots what is worth keeping from your chat; you decide with one tap.')}</p>
    <div className="mt-3 space-y-2">
      {suggestions.map((t) => (
        <div key={t} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5">
          <p className="min-w-0 flex-1 text-sm" dir="auto">{t}</p>
          <button type="button" disabled={saved.includes(t)} onClick={() => keep(t)} data-testid="button-memory-keep" className={`${btnCls} h-9 shrink-0 px-3 text-xs`}>
            {saved.includes(t) ? <><Check className="h-4 w-4" />{L('تحفظ', 'Saved')}</> : <><Save className="h-4 w-4" />{L('احفظ', 'Keep')}</>}
          </button>
        </div>))}
      {suggestions.length === 0 && <p className="text-sm text-white/50">{L('ما لقى حتى حاجة جديدة تستاهل الحفظ في هذي المحادثة.', 'Nothing new worth keeping in this chat yet.')}</p>}
    </div>
  </div>);
}

function CopyBtn({ L, text }: { L: LFn; text: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" data-testid="button-copy-out" onClick={() => { void navigator.clipboard?.writeText(text).catch(() => undefined); setDone(true); setTimeout(() => setDone(false), 1500); }} className={`${btnCls} mt-2 w-full`}>
    {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{done ? L('تنسخ', 'Copied') : L('انسخ', 'Copy')}</button>;
}

function StylePower({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [samples, setSamples] = useState(() => load('lumenx_style_samples', ''));
  const [situation, setSituation] = useState(''); const [out, setOut] = useState(''); const [busy, setBusy] = useState(false);
  const draft = async () => {
    if (!situation.trim()) return; setBusy(true); save('lumenx_style_samples', samples);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `Here are samples of how I write:\n${samples || '(no samples yet, keep it natural and short)'}\n\nDraft my reply to this situation, in my exact style, voice and length. Reply with the draft only:\n${situation}` }], language });
      setOut(r);
    } catch { setOut(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('ردك بأسلوبك', 'Your Style Reply')}</p>
    <textarea value={samples} onChange={(e) => setSamples(e.target.value)} rows={2} placeholder={L('الصق زوج رسائل من كتابتك، باش يتعلم أسلوبك', 'Paste two messages you wrote, so it learns your style')} dir="auto" className={`${areaCls} mt-3`} data-testid="input-style-samples" />
    <textarea value={situation} onChange={(e) => setSituation(e.target.value)} rows={2} placeholder={L('واش هو الموقف اللي ترد عليه؟', 'What are you replying to?')} dir="auto" className={`${areaCls} mt-2`} data-testid="input-style-situation" />
    <button type="button" disabled={busy || !situation.trim()} onClick={() => void draft()} className={`${btnCls} mt-2 w-full`} data-testid="button-style-draft">{busy ? '…' : L('اكتب ردي', 'Draft my reply')}</button>
    {out && <><p className={outCls} dir="auto">{out}</p><CopyBtn L={L} text={out} /></>}
  </div>);
}

function MeetingPower({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [text, setText] = useState(''); const [out, setOut] = useState('');
  const [savedList, setSavedList] = useState<{ id: number; title: string; body: string }[]>(() => load('lumenx_meetings_v1', []));
  const [busy, setBusy] = useState(false); const [listening, setListening] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const summarize = async () => {
    if (!text.trim()) return; setBusy(true);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `Summarize this meeting transcript in ${replyLang(language)}. Give exactly two short sections: Decisions, then Tasks (who does what, with dates if said). Nothing else:\n${text.slice(0, 12000)}` }], language });
      setOut(r);
      const next = [{ id: Date.now(), title: new Date().toLocaleDateString(), body: r }, ...savedList].slice(0, 20);
      setSavedList(next); save('lumenx_meetings_v1', next);
    } catch { setOut(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  const toggle = () => {
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const SR = (window as unknown as { SpeechRecognition?: new () => never; webkitSpeechRecognition?: new () => never }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => never }).webkitSpeechRecognition;
    if (!SR) { setOut(L('المتصفح هذا ما يدعمش الصوت، الصق النص.', 'This browser has no voice input, paste the text.')); return; }
    const rec = new SR() as unknown as { lang: string; continuous: boolean; interimResults: boolean; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };
    rec.lang = language === 'ar' || language === 'dz' ? 'ar-DZ' : language; rec.continuous = true; rec.interimResults = false;
    rec.onresult = (e) => { const t = e.results[Object.keys(e.results).length - 1][0].transcript; setText((p) => `${p} ${t}`.trim()); };
    rec.onend = () => setListening(false);
    recRef.current = rec; setListening(true); rec.start();
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('ملخص اجتماعاتك', 'Your Meeting Summary')}</p>
    <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={L('الصق نص الاجتماع، ولا سجل بصوتك', 'Paste the transcript, or record with your voice')} dir="auto" className={`${areaCls} mt-3`} data-testid="input-meeting-text" />
    <div className="mt-2 flex gap-2">
      <button type="button" onClick={toggle} data-testid="button-meeting-mic" className={`${btnCls} shrink-0 ${listening ? 'animate-pulse' : ''}`}><Mic className="h-4 w-4" />{listening ? L('يسجل…', 'Recording…') : L('سجل', 'Record')}</button>
      <button type="button" disabled={busy || !text.trim()} onClick={() => void summarize()} className={`${btnCls} flex-1`} data-testid="button-meeting-go">{busy ? '…' : L('القرارات والمهام', 'Decisions + tasks')}</button>
    </div>
    {out && <p className={outCls} dir="auto">{out}</p>}
    {savedList.length > 0 && <div className="mt-3 space-y-2">{savedList.slice(0, 5).map((m) => (
      <div key={m.id} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5">
        <div className="flex items-center gap-2"><p className="min-w-0 flex-1 text-xs font-bold text-[var(--color-accent)]">{m.title}</p>
          <button type="button" aria-label="delete" onClick={() => { const n = savedList.filter((x) => x.id !== m.id); setSavedList(n); save('lumenx_meetings_v1', n); }} className="text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button></div>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-6" dir="auto">{m.body}</p>
      </div>))}</div>}
  </div>);
}

function ComparePower({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [out, setOut] = useState(''); const [busy, setBusy] = useState(false);
  const compare = async () => {
    if (!a.trim() || !b.trim()) return; setBusy(true);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `Compare these two options for me in ${replyLang(language)}. Short comparison table in plain text (price, quality, risk, fit), then ONE clear recommendation and why, in two lines:\nOption A: ${a}\nOption B: ${b}` }], language });
      setOut(r);
    } catch { setOut(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('مقارنتك الذكية', 'Your Smart Compare')}</p>
    <input value={a} onChange={(e) => setA(e.target.value)} placeholder={L('الخيار الأول', 'First option')} dir="auto" className={`${inputCls} mt-3`} data-testid="input-compare-a" />
    <input value={b} onChange={(e) => setB(e.target.value)} placeholder={L('الخيار الثاني', 'Second option')} dir="auto" className={`${inputCls} mt-2`} data-testid="input-compare-b" />
    <button type="button" disabled={busy || !a.trim() || !b.trim()} onClick={() => void compare()} className={`${btnCls} mt-2 w-full`} data-testid="button-compare-go">{busy ? '…' : L('قارن وقولي الأفضل', 'Compare and recommend')}</button>
    {out && <p className={outCls} dir="auto">{out}</p>}
  </div>);
}

function LessonPower({ L, language }: { L: LFn; language: LumenLanguage }) {
  const today = new Date().toISOString().slice(0, 10);
  const [topic, setTopic] = useState(() => load('lumenx_lesson_topic', ''));
  const [state, setState] = useState<{ date: string; body: string; streak: number; lastDone: string }>(() => load('lumenx_lesson_v1', { date: '', body: '', streak: 0, lastDone: '' }));
  const [busy, setBusy] = useState(false);
  const lesson = async () => {
    if (!topic.trim()) return; setBusy(true); save('lumenx_lesson_topic', topic);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `Give me ONE small daily lesson about: ${topic}. In ${replyLang(language)}, under 120 words, one idea, one example, one tiny exercise at the end. Make it different from a generic intro; today is ${today}.` }], language });
      const next = { ...state, date: today, body: r };
      setState(next); save('lumenx_lesson_v1', next);
    } catch { /* keep old */ }
    setBusy(false);
  };
  const done = () => {
    if (state.lastDone === today) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const streak = state.lastDone === y.toISOString().slice(0, 10) ? state.streak + 1 : 1;
    const next = { ...state, streak, lastDone: today };
    setState(next); save('lumenx_lesson_v1', next);
  };
  return (<div className={card} style={cardStyle}>
    <div className="flex items-center gap-2">
      <p className="min-w-0 flex-1 text-sm font-black">{L('درسك اليومي', 'Your Daily Lesson')}</p>
      <span className="flex items-center gap-1 rounded-full bg-[var(--color-primary)]/25 px-2 py-1 text-xs font-black text-[var(--color-accent)]" data-testid="text-lesson-streak"><Flame className="h-3.5 w-3.5" />{state.streak}</span>
    </div>
    <div className="mt-3 flex gap-2">
      <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={L('لغة ولا موضوع، مثال: الألمانية', 'Language or topic, e.g. German')} dir="auto" className={inputCls} data-testid="input-lesson-topic" />
      <button type="button" disabled={busy || !topic.trim()} onClick={() => void lesson()} className={`${btnCls} shrink-0`} data-testid="button-lesson-go">{busy ? '…' : L('درس اليوم', "Today's lesson")}</button>
    </div>
    {state.body && state.date === today && <><p className={outCls} dir="auto">{state.body}</p>
      <button type="button" disabled={state.lastDone === today} onClick={done} className={`${btnCls} mt-2 w-full`} data-testid="button-lesson-done">
        <Check className="h-4 w-4" />{state.lastDone === today ? L('كملت اليوم', 'Done today') : L('كملتو', 'I did it')}</button></>}
  </div>);
}

function FocusPower({ L, onChange }: { L: LFn; onChange: (until: number) => void }) {
  const [until, setUntil] = useState(() => load<number>('lumenx_focus_until', 0));
  const active = until > Date.now();
  const set = (mins: number) => { const u = mins ? Date.now() + mins * 60000 : 0; setUntil(u); save('lumenx_focus_until', u); onChange(u); };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('وضع تركيزك', 'Your Focus Mode')}</p>
    <p className="mt-1 text-xs text-white/50">{L('يسكت التذكيرات واللافتات داخل التطبيق حتى تكمل. إشعارات الهاتف تبقى كما هي.', 'Silences in-app reminders and banners until you finish. Phone notifications stay as they are.')}</p>
    {active && <p className="mt-3 rounded-2xl border border-[var(--color-accent)]/50 bg-[var(--color-primary)]/15 px-3 py-2.5 text-sm font-black text-[var(--color-accent)]" data-testid="text-focus-until">
      {L('التركيز خدام حتى', 'Focus on until')} {new Date(until).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>}
    <div className="mt-3 grid grid-cols-4 gap-2">
      {[25, 60, 120].map((m) => (
        <button key={m} type="button" onClick={() => set(m)} data-testid={`button-focus-${m}`} className={`${btnCls} px-2 text-xs`}>{m === 120 ? L('ساعتين', '2 hours') : m === 60 ? L('ساعة', '1 hour') : L('25 دقيقة', '25 min')}</button>))}
      <button type="button" disabled={!active} onClick={() => set(0)} data-testid="button-focus-off" className="flex h-11 items-center justify-center rounded-xl border border-white/20 px-2 text-xs font-bold text-white/80 disabled:opacity-40">{L('طفي', 'Off')}</button>
    </div>
  </div>);
}

function TravelPower({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [dest, setDest] = useState(''); const [days, setDays] = useState('3');
  const [plans, setPlans] = useState<{ id: number; dest: string; body: string }[]>(() => load('lumenx_travel_v1', []));
  const [out, setOut] = useState(''); const [busy, setBusy] = useState(false);
  const plan = async () => {
    if (!dest.trim()) return; setBusy(true);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text: `Travel plan in ${replyLang(language)} for ${dest}, ${days || 3} days. Short day-by-day plan, 5 essential local phrases with pronunciation, top places, and one money-saving tip. Compact, no fluff.` }], language });
      setOut(r);
      const next = [{ id: Date.now(), dest: dest.trim(), body: r }, ...plans].slice(0, 10);
      setPlans(next); save('lumenx_travel_v1', next);
    } catch { setOut(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-sm font-black">{L('مساعد سفرك', 'Your Travel Assistant')}</p>
    <div className="mt-3 flex gap-2">
      <input value={dest} onChange={(e) => setDest(e.target.value)} placeholder={L('الوجهة، مثال: برلين', 'Destination, e.g. Berlin')} dir="auto" className={inputCls} data-testid="input-travel-dest" />
      <input value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, '').slice(0, 2))} inputMode="numeric" aria-label="Days" className={`${inputCls} w-20 shrink-0 text-center`} data-testid="input-travel-days" />
    </div>
    <button type="button" disabled={busy || !dest.trim()} onClick={() => void plan()} className={`${btnCls} mt-2 w-full`} data-testid="button-travel-go"><Send className="h-4 w-4" />{busy ? '…' : L('خطة سفري', 'Plan my trip')}</button>
    {out && <p className={outCls} dir="auto">{out}</p>}
    {plans.length > 0 && <div className="mt-3 space-y-2">{plans.slice(0, 3).map((p) => (
      <div key={p.id} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5">
        <div className="flex items-center gap-2"><p className="min-w-0 flex-1 truncate text-xs font-bold text-[var(--color-accent)]" dir="auto">{p.dest}</p>
          <button type="button" aria-label="delete" onClick={() => { const n = plans.filter((x) => x.id !== p.id); setPlans(n); save('lumenx_travel_v1', n); }} className="text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button></div>
      </div>))}</div>}
  </div>);
}
