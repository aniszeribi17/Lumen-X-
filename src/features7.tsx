import { useEffect, useMemo, useRef, useState } from 'react';
import { Brain, Sun, Wallet, HeartPulse, Mic, FolderOpen, Flame, Bell, Plus, Trash2, Search, Play, Check, Send, Upload, Volume2 } from 'lucide-react';
import { generalChat, analyzeImage, type LumenLanguage } from './api';

const load = <T,>(k: string, fb: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch { return fb; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };
const today = () => new Date().toISOString().slice(0, 10);
const card = 'rounded-3xl border border-[var(--color-accent)]/25 p-4 shadow-[0_10px_40px_rgba(0,0,0,.45)]';
const cardStyle = { background: 'linear-gradient(160deg,rgba(10,45,32,.92),rgba(2,18,12,.96))' } as const;
const inputCls = 'h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-[var(--color-primary)]/60';
const btnCls = 'flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[var(--color-accent)] to-[var(--color-primary)] px-4 text-sm font-bold text-[#06281a] disabled:opacity-50';

export const SOUNDS: { name: string; notes: [number, number][] }[] = [
  { name: 'Emerald Chime', notes: [[880, .18], [1174, .18], [1568, .35]] },
  { name: 'Crystal Bell', notes: [[1568, .3], [2093, .4]] },
  { name: 'Dabdoob Pop', notes: [[523, .1], [784, .1], [1046, .25]] },
  { name: 'Deep Pulse', notes: [[196, .3], [196, .3], [392, .45]] },
  { name: 'Morning Rise', notes: [[659, .15], [880, .15], [1318, .35]] },
  { name: 'Soft Signal', notes: [[740, .2], [988, .35]] },
  { name: 'Double Tap', notes: [[1046, .1], [1046, .1], [1568, .3]] },
  { name: 'Night Wave', notes: [[440, .25], [554, .25], [659, .4]] },
  { name: 'Bright Alert', notes: [[1318, .12], [1760, .12], [1318, .12], [2093, .4]] },
  { name: 'Calm Gong', notes: [[392, .5], [587, .6]] },
];
export function playReminderSound() {
  const idx = Number(localStorage.getItem('lumenx_sound_idx') || '0') || 0;
  const s = SOUNDS[Math.min(9, Math.max(0, idx))];
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC(); let t = ctx.currentTime + 0.05;
    for (const [f, d] of s.notes) { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d); t += d * 0.85; }
  } catch { /* no audio */ }
  if (localStorage.getItem('lumenx_sound_voice') === 'on') {
    try { const u = new SpeechSynthesisUtterance('Get up, your reminder has begun.'); u.volume = 1; u.rate = 0.95; setTimeout(() => speechSynthesis.speak(u), 700); } catch { /* ignore */ }
  }
}

type Tab = 'memory' | 'day' | 'wallet' | 'health' | 'voice' | 'files' | 'habits' | 'alerts';
interface Mem { id: number; text: string; at: number }
interface Exp { id: number; label: string; amount: number; cat: string; at: string }
interface Habit { id: number; name: string; days: string[] }

export default function SevenDoor({ language }: { language: LumenLanguage }) {
  const ar = language === 'ar' || language === 'dz';
  const L = (a: string, e: string) => (ar ? a : e);
  const [tab, setTab] = useState<Tab>('memory');
  const tabs: { k: Tab; label: string; Icon: typeof Brain }[] = [
    { k: 'memory', label: L('ذاكرتك', 'Your Memory'), Icon: Brain },
    { k: 'day', label: L('يومك', 'Your Day'), Icon: Sun },
    { k: 'wallet', label: L('محفظتك', 'Your Wallet'), Icon: Wallet },
    { k: 'health', label: L('صحتك', 'Your Health'), Icon: HeartPulse },
    { k: 'voice', label: L('صوتك', 'Your Voice'), Icon: Mic },
    { k: 'files', label: L('ملفاتك', 'Your Files'), Icon: FolderOpen },
    { k: 'habits', label: L('عاداتك', 'Your Habits'), Icon: Flame },
    { k: 'alerts', label: L('تنبيهاتك', 'Your Alerts'), Icon: Bell },
  ];
  const heads: Record<Tab, [string, string]> = {
    memory: ['It remembers.', "So you don't have to."], day: ['Your day.', 'Clear.'], wallet: ['Your money.', 'Watched.'],
    health: ['Your health.', 'Gently.'], voice: ['Talk.', 'It listens.'], files: ['Long files.', 'Short answers.'],
    habits: ["Don't break", 'the chain.'], alerts: ['Your alerts.', 'Anywhere.'],
  };
  return (
    <div className="overflow-hidden rounded-[28px] p-4 text-white" style={{ background: 'radial-gradient(120% 90% at 80% 0%,color-mix(in srgb, var(--color-primary) 35%, transparent),rgba(2,18,12,.97) 60%)' }} data-testid="container-seven">
      <p className="text-sm font-black tracking-wide">Lumen <span className="text-[var(--color-accent)]">X</span></p>
      <p className="text-[11px] text-white/50">Your life, clearer.</p>
      <h2 className="mt-3 text-[30px] font-black leading-[1.05]" style={{ fontFamily: 'ui-rounded,system-ui' }}>{heads[tab][0]}<br /><span className="italic text-[var(--color-primary)]">{heads[tab][1]}</span></h2>
      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist">
        {tabs.map(({ k, label, Icon }) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} data-testid={`button-seven-${k}`} onClick={() => setTab(k)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold ${tab === k ? 'border-[var(--color-accent)] bg-[var(--color-primary)]/30 text-white' : 'border-white/15 text-white/60'}`}>
            <Icon className="h-3.5 w-3.5" />{label}
          </button>
        ))}
      </div>
      <div className="mt-3">
        {tab === 'memory' && <MemoryTab L={L} />}
        {tab === 'day' && <DayTab L={L} />}
        {tab === 'wallet' && <WalletTab L={L} language={language} />}
        {tab === 'health' && <HealthTab L={L} />}
        {tab === 'voice' && <VoiceTab L={L} language={language} />}
        {tab === 'files' && <FilesTab L={L} language={language} />}
        {tab === 'habits' && <HabitsTab L={L} />}
        {tab === 'alerts' && <AlertsTab L={L} />}
      </div>
    </div>
  );
}
type LFn = (a: string, e: string) => string;

function MemoryTab({ L }: { L: LFn }) {
  const [items, setItems] = useState<Mem[]>(() => load('lumenx_memory_v1', []));
  const [text, setText] = useState(''); const [q, setQ] = useState('');
  const persist = (next: Mem[]) => { setItems(next); save('lumenx_memory_v1', next); try { localStorage.setItem('lumenx_memory_facts', next.map((m) => m.text).join('\n').slice(0, 1500)); } catch { /* ignore */ } };
  const shown = items.filter((m) => m.text.toLowerCase().includes(q.toLowerCase()));
  return (<div className={card} style={cardStyle}>
    <div className="relative"><Search className="absolute left-3 top-3.5 h-4 w-4 text-white/40" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('ابحث في ذاكرتك', 'Search memories')} dir="auto" className={`${inputCls} pl-9`} data-testid="input-memory-search" /></div>
    <div className="mt-3 space-y-2">{shown.map((m) => (
      <div key={m.id} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5">
        <p className="min-w-0 flex-1 text-sm" dir="auto">{m.text}</p>
        <button type="button" aria-label="delete" data-testid={`button-memory-del-${m.id}`} onClick={() => persist(items.filter((x) => x.id !== m.id))} className="text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
      </div>))}
      {shown.length === 0 && <p className="text-sm text-white/50">{L('ما كاين والو بعد. قول مرة وحدة وهو يحفظ.', 'Nothing yet. Tell it once, it remembers.')}</p>}
    </div>
    <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; persist([{ id: Date.now(), text: text.trim(), at: Date.now() }, ...items]); setText(''); }}>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={L('واش لازم يتفكر؟', 'Remember something…')} dir="auto" className={inputCls} data-testid="input-memory-add" />
      <button type="submit" className={btnCls} data-testid="button-memory-add"><Plus className="h-4 w-4" />{L('احفظ', 'Save')}</button>
    </form>
    <p className="mt-2 text-[11px] text-white/40">{items.length} {L('ذاكرة محفوظة، وتستعمل في المحادثة.', 'memories saved, used in chat.')}</p>
  </div>);
}

function DayTab({ L }: { L: LFn }) {
  const dates = load<{ title: string; date: string; remindDays: number }[]>('lumenx_dates_v1', []);
  const decks = load<{ title: string; dueAt: number }[]>('lumenx_flashcards_v1', []);
  const habits = load<Habit[]>('lumenx_habits_v1', []);
  const health = load<Record<string, { water: number; sleep: number; steps: number }>>('lumenx_health_v1', {});
  const dueDates = dates.filter((d) => { const n = Math.round((new Date(d.date + 'T00:00:00').getTime() - new Date(today() + 'T00:00:00').getTime()) / 86400000); return n >= 0 && n <= (d.remindDays ?? 0); });
  const dueCards = decks.filter((d) => d.dueAt <= Date.now());
  const doneHabits = habits.filter((h) => h.days.includes(today())).length;
  const h = health[today()];
  const focus = dueDates[0]?.title || dueCards[0]?.title || habits.find((x) => !x.days.includes(today()))?.name || L('نهار هادئ، ركز على حاجة وحدة.', 'A calm day. One focus.');
  const rows: [string, string][] = [
    [L('تواريخ قريبة', 'Dates due'), dueDates.length ? dueDates.map((d) => d.title).join('، ') : L('ما كاين والو', 'None')],
    [L('بطاقات للمراجعة', 'Flashcards due'), String(dueCards.length)],
    [L('عادات اليوم', 'Habits today'), `${doneHabits}/${habits.length}`],
    [L('صحتك اليوم', 'Health today'), h ? `${L('ماء', 'Water')} ${h.water} · ${L('نوم', 'Sleep')} ${h.sleep}h · ${h.steps} ${L('خطوة', 'steps')}` : L('ما تسجلتش بعد', 'Not logged yet')],
  ];
  return (<div className={card} style={cardStyle}>
    <p className="text-sm text-white/60">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
    <div className="mt-3 rounded-2xl border border-[var(--color-accent)]/30 bg-[var(--color-primary)]/15 p-3">
      <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--color-accent)]">{L('تركيز واحد', 'One focus')}</p>
      <p className="mt-1 text-base font-bold" dir="auto">{focus}</p>
    </div>
    <div className="mt-3 space-y-2">{rows.map(([k, v]) => (
      <div key={k} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 text-sm"><span className="text-white/60">{k}</span><span className="min-w-0 truncate font-semibold" dir="auto">{v}</span></div>))}
    </div>
  </div>);
}

function WalletTab({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [items, setItems] = useState<Exp[]>(() => load('lumenx_wallet_v1', []));
  const [label, setLabel] = useState(''); const [amount, setAmount] = useState(''); const [cat, setCat] = useState('Food');
  const [busy, setBusy] = useState(false); const [note, setNote] = useState('');
  const persist = (n: Exp[]) => { setItems(n); save('lumenx_wallet_v1', n); };
  const total = items.reduce((s, x) => s + x.amount, 0);
  const byCat = useMemo(() => { const m: Record<string, number> = {}; items.forEach((x) => { m[x.cat] = (m[x.cat] || 0) + x.amount; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); }, [items]);
  const receipt = async (f: File) => {
    setBusy(true); setNote('');
    try {
      const data = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(f); });
      const read = await analyzeImage({ imageData: data, question: 'This is a receipt. Reply with the total amount as a plain number only in verdict, and the shop or item name in whatItIs.', language });
      const amt = parseFloat(String(read.verdict).replace(/[^0-9.]/g, ''));
      if (amt > 0) { persist([{ id: Date.now(), label: read.whatItIs.slice(0, 60) || 'Receipt', amount: amt, cat, at: today() }, ...items]); setNote(L('تزاد من الوصل.', 'Added from receipt.')); }
      else setNote(L('ما قدرش يقرا المجموع، دخلو بيدك.', 'Could not read the total, add it manually.'));
    } catch { setNote(L('فشلت قراءة الوصل.', 'Receipt read failed.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--color-accent)]">{L('مجموع المصاريف', 'Total spent')}</p>
    <p className="text-3xl font-black">{total.toLocaleString()}</p>
    <div className="mt-2 flex flex-wrap gap-1.5">{byCat.map(([c, v]) => <span key={c} className="rounded-full border border-white/15 px-2.5 py-1 text-[11px]">{c}: {v.toLocaleString()}</span>)}</div>
    <form className="mt-3 grid grid-cols-[1fr_90px] gap-2" onSubmit={(e) => { e.preventDefault(); const a = parseFloat(amount); if (!label.trim() || !(a > 0)) return; persist([{ id: Date.now(), label: label.trim(), amount: a, cat, at: today() }, ...items]); setLabel(''); setAmount(''); }}>
      <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={L('واش شريت؟', 'What did you buy?')} dir="auto" className={inputCls} data-testid="input-wallet-label" />
      <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" inputMode="decimal" className={inputCls} data-testid="input-wallet-amount" />
      <select value={cat} onChange={(e) => setCat(e.target.value)} className={inputCls} data-testid="select-wallet-cat">{['Food', 'Transport', 'Study', 'Health', 'Fun', 'Other'].map((c) => <option key={c} value={c}>{c}</option>)}</select>
      <button type="submit" className={btnCls} data-testid="button-wallet-add"><Plus className="h-4 w-4" />{L('زيد', 'Add')}</button>
    </form>
    <label className="mt-2 flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--color-accent)]/40 text-sm font-bold text-[var(--color-accent)]">
      <Upload className="h-4 w-4" />{busy ? L('يقرا الوصل…', 'Reading receipt…') : L('صور وصل الشراء', 'Scan a receipt')}
      <input type="file" accept="image/*" className="hidden" data-testid="input-wallet-receipt" onChange={(e) => { const f = e.target.files?.[0]; if (f) void receipt(f); }} />
    </label>
    {note && <p className="mt-2 text-xs text-white/60">{note}</p>}
    <div className="mt-3 space-y-2">{items.slice(0, 12).map((x) => (
      <div key={x.id} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 text-sm">
        <span className="min-w-0 flex-1 truncate" dir="auto">{x.label}</span><span className="text-white/40">{x.cat}</span><b>{x.amount.toLocaleString()}</b>
        <button type="button" aria-label="delete" onClick={() => persist(items.filter((y) => y.id !== x.id))} className="text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
      </div>))}</div>
  </div>);
}

function HealthTab({ L }: { L: LFn }) {
  const [all, setAll] = useState<Record<string, { water: number; sleep: number; steps: number }>>(() => load('lumenx_health_v1', {}));
  const cur = all[today()] || { water: 0, sleep: 0, steps: 0 };
  const set = (patch: Partial<typeof cur>) => { const n = { ...all, [today()]: { ...cur, ...patch } }; setAll(n); save('lumenx_health_v1', n); };
  const ring = (v: number, max: number, label: string, unit: string) => (
    <div className="flex flex-col items-center gap-1">
      <div className="grid h-20 w-20 place-items-center rounded-full" style={{ background: `conic-gradient(var(--color-primary) ${Math.min(100, (v / max) * 100)}%,rgba(255,255,255,.08) 0)` }}>
        <div className="grid h-16 w-16 place-items-center rounded-full bg-[#04150d] text-center"><span className="text-sm font-black">{v}{unit}</span></div>
      </div><span className="text-[11px] text-white/60">{label}</span>
    </div>);
  return (<div className={card} style={cardStyle}>
    <div className="flex justify-around">{ring(cur.water, 8, L('ماء (كيسان)', 'Water (glasses)'), '')}{ring(cur.sleep, 8, L('نوم (ساعات)', 'Sleep (hours)'), 'h')}{ring(cur.steps, 8000, L('خطوات', 'Steps'), '')}</div>
    <div className="mt-4 grid grid-cols-3 gap-2">
      <button type="button" className={btnCls} data-testid="button-health-water" onClick={() => set({ water: cur.water + 1 })}>+ {L('كاس ماء', 'Water')}</button>
      <input type="number" min="0" max="24" step="0.5" value={cur.sleep || ''} placeholder={L('نوم', 'Sleep h')} onChange={(e) => set({ sleep: Number(e.target.value) || 0 })} className={inputCls} data-testid="input-health-sleep" />
      <input type="number" min="0" step="100" value={cur.steps || ''} placeholder={L('خطوات', 'Steps')} onChange={(e) => set({ steps: Number(e.target.value) || 0 })} className={inputCls} data-testid="input-health-steps" />
    </div>
    <p className="mt-3 text-xs text-white/50">{L('بلطف، بلا ضغط. سجل واش قدرت عليه اليوم.', 'Gently, no pressure. Log what you can today.')}</p>
  </div>);
}

function VoiceTab({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [listening, setListening] = useState(false); const [said, setSaid] = useState(''); const [reply, setReply] = useState(''); const [busy, setBusy] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const ask = async (text: string) => {
    if (!text.trim()) return; setBusy(true);
    try {
      const r = await generalChat({ messages: [{ role: 'user', text }], language, voiceCall: true });
      setReply(r);
      try { const u = new SpeechSynthesisUtterance(r.replace(/[*#]/g, '').slice(0, 600)); u.lang = language === 'ar' || language === 'dz' ? 'ar' : language; speechSynthesis.speak(u); } catch { /* ignore */ }
    } catch { setReply(L('ما قدرش يجاوب دروك.', 'Could not answer now.')); }
    setBusy(false);
  };
  const toggle = () => {
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const SR = (window as unknown as { SpeechRecognition?: new () => never; webkitSpeechRecognition?: new () => never }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => never }).webkitSpeechRecognition;
    if (!SR) { setReply(L('المتصفح هذا ما يدعمش الصوت، اكتب تحت.', 'This browser has no voice input, type below.')); return; }
    const rec = new SR() as unknown as { lang: string; interimResults: boolean; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };
    rec.lang = language === 'ar' || language === 'dz' ? 'ar-DZ' : language; rec.interimResults = false;
    rec.onresult = (e) => { const t = e.results[0][0].transcript; setSaid(t); void ask(t); };
    rec.onend = () => setListening(false);
    recRef.current = rec; setListening(true); rec.start();
  };
  return (<div className={`${card} text-center`} style={cardStyle}>
    <img src="/dabdoob-face.png" alt="Dabdoob" className="mx-auto h-24 w-24 rounded-full border-2 border-[var(--color-accent)]/50 object-cover" />
    <p className="mt-2 text-xs italic text-white/60">I take the noise. You take the credit.</p>
    <button type="button" onClick={toggle} data-testid="button-voice-talk" className={`mx-auto mt-4 grid h-20 w-20 place-items-center rounded-full ${listening ? 'animate-pulse bg-red-500' : 'bg-gradient-to-b from-[var(--color-accent)] to-[var(--color-primary)]'} text-[#06281a] shadow-[0_10px_35px_rgba(46,178,126,.55)]`}>
      <Mic className="h-9 w-9" />
    </button>
    <p className="mt-2 text-sm font-bold">{listening ? L('يسمع فيك…', 'Listening…') : busy ? L('يفكر…', 'Thinking…') : L('اضغط وتكلم مع دبدوب', 'Tap and talk to Dabdoob')}</p>
    {said && <p className="mt-3 rounded-2xl bg-black/25 px-3 py-2 text-sm" dir="auto">{said}</p>}
    {reply && <p className="mt-2 rounded-2xl border border-[var(--color-accent)]/25 bg-[var(--color-primary)]/10 px-3 py-2 text-sm leading-6" dir="auto">{reply}</p>}
    <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); void ask(said); }}>
      <input value={said} onChange={(e) => setSaid(e.target.value)} placeholder={L('ولا اكتب هنا', 'Or type here')} dir="auto" className={inputCls} data-testid="input-voice-text" />
      <button type="submit" className={btnCls} data-testid="button-voice-send"><Send className="h-4 w-4" /></button>
    </form>
  </div>);
}

function FilesTab({ L, language }: { L: LFn; language: LumenLanguage }) {
  const [name, setName] = useState(''); const [text, setText] = useState(''); const [out, setOut] = useState(''); const [q, setQ] = useState(''); const [busy, setBusy] = useState(false);
  const read = async (f: File) => {
    setName(f.name);
    const raw = await f.text();
    const clean = f.name.toLowerCase().endsWith('.pdf') ? raw.replace(/[^\x20-\x7E\n\r\t\u0600-\u06FF]/g, ' ').replace(/\s+/g, ' ') : raw;
    setText(clean.slice(0, 60000)); setOut('');
  };
  const ask = async (prompt: string) => {
    if (!text) return; setBusy(true);
    try { setOut(await generalChat({ messages: [{ role: 'user', text: `${prompt}\n\n--- FILE: ${name} ---\n${text.slice(0, 30000)}` }], language })); }
    catch { setOut(L('فشل، عاود.', 'Failed, try again.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--color-accent)]/40 text-sm font-bold text-[var(--color-accent)]">
      <Upload className="h-4 w-4" />{name || L('ارفع ملف نصي ولا PDF', 'Upload a text file or PDF')}
      <input type="file" accept=".txt,.md,.pdf,text/plain,application/pdf" className="hidden" data-testid="input-files-upload" onChange={(e) => { const f = e.target.files?.[0]; if (f) void read(f); }} />
    </label>
    {text && <>
      <p className="mt-2 text-[11px] text-white/40">{text.length.toLocaleString()} {L('حرف تقرا من الملف', 'characters read from file')}</p>
      <button type="button" disabled={busy} onClick={() => void ask('Summarize this file clearly with key points.')} className={`${btnCls} mt-2 w-full`} data-testid="button-files-summary">{busy ? '…' : L('لخص الملف', 'Summarize')}</button>
      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void ask(`Answer this question from the file only, cite the part you used: ${q}`); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('اسأل على الملف', 'Ask about the file')} dir="auto" className={inputCls} data-testid="input-files-q" />
        <button type="submit" disabled={busy} className={btnCls} data-testid="button-files-ask"><Send className="h-4 w-4" /></button>
      </form>
    </>}
    {out && <p className="mt-3 whitespace-pre-wrap rounded-2xl border border-[var(--color-accent)]/25 bg-black/25 px-3 py-2 text-sm leading-6" dir="auto">{out}</p>}
  </div>);
}

function HabitsTab({ L }: { L: LFn }) {
  const [items, setItems] = useState<Habit[]>(() => load('lumenx_habits_v1', []));
  const [name, setName] = useState('');
  const persist = (n: Habit[]) => { setItems(n); save('lumenx_habits_v1', n); };
  const streak = (h: Habit) => { let s = 0; const d = new Date(); if (!h.days.includes(today())) d.setDate(d.getDate() - 1); while (h.days.includes(d.toISOString().slice(0, 10))) { s++; d.setDate(d.getDate() - 1); } return s; };
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d.toISOString().slice(0, 10); });
  return (<div className={card} style={cardStyle}>
    <div className="space-y-2">{items.map((h) => { const done = h.days.includes(today()); return (
      <div key={h.id} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <button type="button" data-testid={`button-habit-check-${h.id}`} aria-label="check" onClick={() => persist(items.map((x) => x.id === h.id ? { ...x, days: done ? x.days.filter((d) => d !== today()) : [...x.days, today()] } : x))}
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${done ? 'border-[var(--color-accent)] bg-[var(--color-primary)] text-[#06281a]' : 'border-white/25 text-transparent'}`}><Check className="h-4 w-4" strokeWidth={3} /></button>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold" dir="auto">{h.name}</span>
          <span className="flex items-center gap-1 text-sm font-black text-orange-400"><Flame className="h-4 w-4" />{streak(h)}</span>
          <button type="button" aria-label="delete" onClick={() => persist(items.filter((x) => x.id !== h.id))} className="text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
        </div>
        <div className="mt-2 flex gap-1.5 pl-10">{week.map((d) => <span key={d} className={`h-2.5 w-2.5 rounded-full ${h.days.includes(d) ? 'bg-[var(--color-primary)]' : 'bg-white/15'}`} />)}</div>
      </div>); })}
      {items.length === 0 && <p className="text-sm text-white/50">{L('زيد عادة: دراسة، تدريب… وعلّم كل نهار.', 'Add a habit: study, training… check it daily.')}</p>}
    </div>
    <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; persist([...items, { id: Date.now(), name: name.trim(), days: [] }]); setName(''); }}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder={L('عادة جديدة', 'New habit')} dir="auto" className={inputCls} data-testid="input-habit-add" />
      <button type="submit" className={btnCls} data-testid="button-habit-add"><Plus className="h-4 w-4" />{L('زيد', 'Add')}</button>
    </form>
  </div>);
}

function AlertsTab({ L }: { L: LFn }) {
  const [sel, setSel] = useState(() => Number(localStorage.getItem('lumenx_sound_idx') || '0') || 0);
  const [voice, setVoice] = useState(() => localStorage.getItem('lumenx_sound_voice') === 'on');
  const [pushState, setPushState] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'));
  const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  const pick = (i: number) => { setSel(i); try { localStorage.setItem('lumenx_sound_idx', String(i)); } catch { /* ignore */ } playReminderSound(); };
  const enablePush = async () => {
    setBusy(true); setNote('');
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('unsupported');
      const perm = await Notification.requestPermission(); setPushState(perm);
      if (perm !== 'granted') throw new Error('denied');
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const { publicKey } = await (await fetch('/api/lumen/push/public-key')).json() as { publicKey: string };
      const key = Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      const dates = load<{ title: string; date: string; remindDays: number }[]>('lumenx_dates_v1', []);
      const decks = load<{ title: string; dueAt: number }[]>('lumenx_flashcards_v1', []);
      const reminders = [
        ...dates.map((d) => ({ id: `date-${d.title}-${d.date}`, title: 'Lumen X', body: d.title, at: new Date(d.date + 'T09:00:00').getTime() - (d.remindDays || 0) * 86400000 })),
        ...decks.map((d) => ({ id: `cards-${d.title}-${d.dueAt}`, title: 'Lumen X', body: `Flashcards due: ${d.title}`, at: d.dueAt })),
      ].filter((r) => r.at > Date.now());
      const res = await fetch('/api/lumen/push/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription: sub, reminders }) });
      if (!res.ok) throw new Error('server');
      setNote(L('تفعلت. الإشعار يوصلك حتى والتطبيق مسكر.', 'On. Notifications reach you even with the app closed.'));
    } catch { setNote(L('ما تفعلتش. ثبت التطبيق في هاتفك واعطيه إذن الإشعارات.', 'Not enabled. Install the app on your phone and allow notifications.')); }
    setBusy(false);
  };
  const testPush = async () => {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (!sub) { setNote(L('فعل الإشعارات أولا.', 'Enable notifications first.')); setBusy(false); return; }
      const res = await fetch('/api/lumen/push/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
      setNote(res.ok ? L('تبعث. شوف شاشة القفل.', 'Sent. Check your lock screen.') : L('فشل الإرسال.', 'Send failed.'));
    } catch { setNote(L('فشل الإرسال.', 'Send failed.')); }
    setBusy(false);
  };
  return (<div className={card} style={cardStyle}>
    <p className="flex items-center gap-2 text-sm font-black"><Volume2 className="h-4 w-4 text-[var(--color-accent)]" />{L('أصوات التذكير العشرة', 'Ten reminder sounds')}</p>
    <div className="mt-3 grid grid-cols-2 gap-2">
      {SOUNDS.map((s, i) => (
        <button key={s.name} type="button" data-testid={`button-sound-${i}`} onClick={() => pick(i)}
          className={`flex h-11 items-center gap-2 rounded-xl border px-3 text-left text-xs font-bold ${sel === i ? 'border-[var(--color-accent)] bg-[var(--color-primary)]/30' : 'border-white/15 text-white/70'}`}>
          <Play className="h-3.5 w-3.5 shrink-0" />{i + 1}. {s.name}
        </button>))}
    </div>
    <button type="button" data-testid="button-sound-voice" aria-pressed={voice} onClick={() => { const n = !voice; setVoice(n); try { localStorage.setItem('lumenx_sound_voice', n ? 'on' : 'off'); } catch { /* ignore */ } if (n) playReminderSound(); }}
      className={`mt-3 flex h-11 w-full items-center justify-between rounded-xl border px-3 text-sm font-bold ${voice ? 'border-[var(--color-accent)] bg-[var(--color-primary)]/25' : 'border-white/15 text-white/70'}`}>
      <span>Get up, your reminder has begun.</span><span>{voice ? 'ON' : 'OFF'}</span>
    </button>
    <p className="mt-2 text-[11px] text-white/40">{L('الصوت الخاص يخدم داخل التطبيق. في شاشة القفل، الهاتف يفرض صوتو.', 'Custom sound plays inside the app. On the lock screen, the phone uses its own sound.')}</p>
    <div className="mt-4 border-t border-white/10 pt-3">
      <p className="flex items-center gap-2 text-sm font-black"><Bell className="h-4 w-4 text-[var(--color-accent)]" />{L('إشعارات خارج التطبيق', 'Notifications outside the app')}</p>
      <p className="mt-1 text-xs text-white/50">{L('الحالة', 'Status')}: {pushState}</p>
      <div className="mt-2 flex gap-2">
        <button type="button" disabled={busy} onClick={() => void enablePush()} className={`${btnCls} flex-1`} data-testid="button-push-enable">{L('فعل إشعارات الهاتف', 'Enable phone notifications')}</button>
        <button type="button" disabled={busy} onClick={() => void testPush()} className="flex h-11 flex-1 items-center justify-center rounded-xl border border-[var(--color-accent)]/50 text-sm font-bold text-[var(--color-accent)] disabled:opacity-50" data-testid="button-push-test">{L('ابعت تجربة', 'Send test')}</button>
      </div>
      {note && <p className="mt-2 text-xs text-white/70">{note}</p>}
    </div>
  </div>);
}
