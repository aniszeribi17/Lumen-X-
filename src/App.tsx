import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { dabdoobSrcForTheme } from './dabdoobThemes';
import { initAuth, onAuthChange, signInEmail, signUpEmail, signInOAuth, sendPasswordReset, signOut as authSignOut, pullCloud, pushCloud, type LxSession } from './auth';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
    Compass,
    GraduationCap,
    Search,
    ChevronLeft,
  ChevronRight,
  Layers,
  Bookmark,
  CircleHelp,
  Clock3,
  Repeat,
  Folder,
  MoreVertical,
  Plus,
  Settings,
  CircleAlert,
  Clipboard,
  Eye,
    Heart,
    History,
  ImagePlus,
  Languages,
  Lightbulb,
    Mic,
    Ear,
    Newspaper,
    CloudSun,
    MicOff,
    Phone,
    PhoneOff,
    FlaskConical,
    Pencil,
    Paintbrush,
    LayoutGrid,
    Eraser,
    ScanFace,
    RotateCcw,
    Download,
    ArrowLeftRight,
  MessageSquareText,
  MoreHorizontal,
  Paperclip,
  Pin,
  RefreshCw,
  ScanEye,
    Share2,
  ShieldAlert,
  ScanSearch,
    X,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  ThumbsDown,
  ThumbsUp,
    Volume2,
  VolumeX,
    ScrollText,
  Globe,
  LogOut,
  Mail,
  Navigation,
  Zap,
  CalendarDays,
  Bell,
  Cake,
  Briefcase,
  Plane,
  Home as HomeIcon,
} from 'lucide-react';

const BRAND_PATHS: Record<string, string> = {
  "facebook": "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
  "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
  "x": "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  "snapchat": "M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z",
  "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  "telegram": "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
  "googleplay": "M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z",
  "apple": "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
  "appstore": "M8.8086 14.9194l6.1107-11.0368c.0837-.1513.1682-.302.2437-.4584.0685-.142.1267-.2854.1646-.4403.0803-.3259.0588-.6656-.066-.9767-.1238-.3095-.3417-.5678-.6201-.7355a1.4175 1.4175 0 0 0-.921-.1924c-.3207.043-.6135.1935-.8443.4288-.1094.1118-.1996.2361-.2832.369-.092.1463-.175.2979-.259.4492l-.3864.6979-.3865-.6979c-.0837-.1515-.1667-.303-.2587-.4492-.0837-.1329-.1739-.2572-.2835-.369-.2305-.2353-.5233-.3857-.844-.429a1.4181 1.4181 0 0 0-.921.1926c-.2784.1677-.4964.426-.6203.7355-.1246.311-.1461.6508-.066.9767.038.155.0962.2984.1648.4403.0753.1564.1598.307.2437.4584l1.248 2.2543-4.8625 8.7825H2.0295c-.1676 0-.3351-.0007-.5026.0092-.1522.009-.3004.0284-.448.0714-.3108.0906-.5822.2798-.7783.548-.195.2665-.3006.5929-.3006.9279 0 .3352.1057.6612.3006.9277.196.2683.4675.4575.7782.548.1477.043.296.0623.4481.0715.1675.01.335.009.5026.009h13.0974c.0171-.0357.059-.1294.1-.2697.415-1.4151-.6156-2.843-2.0347-2.843zM3.113 18.5418l-.7922 1.5008c-.0818.1553-.1644.31-.2384.4705-.067.1458-.124.293-.1611.452-.0785.3346-.0576.6834.0645 1.0029.1212.3175.3346.583.607.7549.2727.172.5891.2416.9013.1975.3139-.044.6005-.1986.8263-.4402.1072-.1148.1954-.2424.2772-.3787.0902-.1503.1714-.3059.2535-.4612L6 19.4636c-.0896-.149-.9473-1.4704-2.887-.9218m20.5861-3.0056a1.4707 1.4707 0 0 0-.779-.5407c-.1476-.0425-.2961-.0616-.4483-.0705-.1678-.0099-.3352-.0091-.503-.0091H18.648l-4.3891-7.817c-.6655.7005-.9632 1.485-1.0773 2.1976-.1655 1.0333.0367 2.0934.546 3.0004l5.2741 9.3933c.084.1494.167.299.2591.4435.0837.131.1739.2537.2836.364.231.2323.5238.3809.8449.4232.3192.0424.643-.0244.9217-.1899.2784-.1653.4968-.4204.621-.7257.1246-.3072.146-.6425.0658-.9641-.0381-.1529-.0962-.2945-.165-.4346-.0753-.1543-.1598-.303-.2438-.4524l-1.216-2.1662h1.596c.1677 0 .3351.0009.5029-.009.1522-.009.3007-.028.4483-.0705a1.4707 1.4707 0 0 0 .779-.5407A1.5386 1.5386 0 0 0 24 16.452a1.539 1.539 0 0 0-.3009-.9158Z"
};

function BrandIcon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function AppTile({ href, label, testId, bg, ring, children }: { href: string; label: string; testId: string; bg: string; ring?: boolean; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} data-testid={testId} className={`flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm transition-transform hover:scale-105 ${ring ? 'ring-1 ring-border' : ''}`} style={{ background: bg }}>
      {children}
    </a>
  );
}
import { analyzeInput, chatFollowUp, adviseMe, solveStudy, researchTopic, makeFlashcards, rewriteAtLevel, type LumenLevel,
         analyzeImage, checkShield, generalChat, generalChatStream, chatFollowUpStream, analyzeEar, transcribeAudio, fetchNews, readLink, fetchWeather, translateText
       , supportChat, supportChatStream, type

        LumenAnalysis, type LumenChatMessage, type LumenImageRead, type LumenAdvisorRead, type LumenStudyRead, type LumenResearchResult, type LumenFlashcard, type LumenQuizQuestion, type LumenFlashcardDeck, type LumenEarResult, type LumenNewsResult, type LumenWeatherResult,
        type LumenLanguage, type LumenShieldRead

        , type LumenMode } from './api';
import { UI, uiText } from './i18n';

import { prepareImageForAnalysis } from './image';
import SevenDoor from './features7';
import ChatTools from './tools7';
import ChatPowers from './powers7';

// Lumen X — one page: paste something unclear, get a clear read.
// The whole screen lives in this file, in four small pieces at the bottom:
// EmptyState, LoadingState, ErrorState, AnalysisResult.
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  results?: { [index: number]: { [index: number]: { transcript?: string } } };
}

interface SavedRead {
  id: number;
  prompt: string;
  analysis: LumenAnalysis;
  language: LumenLanguage;
  mode: LumenMode;
  at: string;
}

interface LumenProject {
  id: number;
  title: string;
  note: string;
  at: string;
}


export default function App() {
  // The app has a single page. Anything else is a simple "not found".
  if (window.location.pathname !== '/') return <NotFound />;
  return <Home />;
}

function Home() {
  const [prompt, setPrompt] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [imageName, setImageName] = useState('');
  const [language, setLanguage] = useState<LumenLanguage>('en');
  const T = uiText(language);
  const [analysisLanguage, setAnalysisLanguage] = useState<LumenLanguage>('en');
  const [analysis, setAnalysis] = useState<LumenAnalysis | null>(null);
  const [view, setView] = useState<'empty' | 'result' | 'error'>('empty');
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isImageProcessing, setIsImageProcessing] = useState(false);
    const [mode, setMode] = useState<LumenMode>('read');
  const [isListening, setIsListening] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [history, setHistory] = useState<SavedRead[]>(() => {
    try {
      const raw = window.localStorage.getItem('lumen-x-history');
      const parsed = raw ? (JSON.parse(raw) as SavedRead[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
    const [voiceKind, setVoiceKind] = useState<'female' | 'male'>('female');
  const [isSpeaking, setIsSpeaking] = useState(false);
    const [lastInput, setLastInput] = useState<{ prompt: string; imageData: string | null } | null>(null);
  const [deepResult, setDeepResult] = useState<NonNullable<LumenAnalysis['deep']> | null>(null);
  const [isDeepening, setIsDeepening] = useState(false);
  const [analysisPrompt, setAnalysisPrompt] = useState('');
  const [chatMessages, setChatMessages] = useState<LumenChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatError, setChatError] = useState('');
  const [isChatting, setIsChatting] = useState(false);
    const [supportOpen, setSupportOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [supportMessages, setSupportMessages] = useState<LumenChatMessage[]>([]);
  const [supportInput, setSupportInput] = useState('');
  const [supportError, setSupportError] = useState('');
  const [isSupporting, setIsSupporting] = useState(false);
    const [talkOpen, setTalkOpen] = useState(true);
  const [readOpen, setReadOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [conversations, setConversations] = useState<StoredConversation[]>(() => loadTalkStore().list);
  const [currentConvoId, setCurrentConvoId] = useState<string>(() => loadTalkStore().currentId);
  const [convoQuery, setConvoQuery] = useState('');
  const [talkMessages, setTalkMessages] = useState<LumenChatMessage[]>(() => loadTalkStore().messages);
  const [talkInput, setTalkInput] = useState('');
  const [talkError, setTalkError] = useState('');
  const [isTalking, setIsTalking] = useState(false);
  const talkRequestIdRef = useRef(0);
  const [memoryFacts, setMemoryFacts] = useState<string>(() => {
    try { return window.localStorage.getItem('lumenx_memory_facts') || ''; } catch { return ''; }
  });
  const [signatureOn, setSignatureOn] = useState<boolean>(() => {
    try { return window.localStorage.getItem('lumenx_signature') !== 'off'; } catch { return true; }
  });
    const [crystalTheme, setCrystalTheme] = useState<string>(() => {
    try { return window.localStorage.getItem('lumenx_crystal_theme') || 'emerald'; } catch { return 'emerald'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = crystalTheme;
    window.dispatchEvent(new CustomEvent('lumenx-theme', { detail: crystalTheme }));
    try { window.localStorage.setItem('lumenx_crystal_theme', crystalTheme); } catch { /* ignore */ }
  }, [crystalTheme]);
  

  useEffect(() => {
    let signaturePlayed = false;
    try { signaturePlayed = window.sessionStorage.getItem('lumenx_signature_played') === '1'; } catch { /* ignore */ }
    let enabled = true;
    try { enabled = window.localStorage.getItem('lumenx_signature') !== 'off'; } catch { enabled = true; }
    if (!enabled || signaturePlayed) return;
    const disarm = () => {
      window.removeEventListener('pointerdown', play);
      window.removeEventListener('keydown', play);
    };
    const playSound = (src: string, flag: string, alsoFlag?: string) => {
      try {
        const audio = new Audio(src);
        void audio.play().then(() => {
          try {
            window.sessionStorage.setItem(flag, '1');
            if (alsoFlag) window.sessionStorage.setItem(alsoFlag, '1');
          } catch { /* ignore */ }
          disarm();
        }).catch(() => {
          // the browser demands a first touch — arm it and stay silent until then
          window.addEventListener('pointerdown', play);
          window.addEventListener('keydown', play);
        });
      } catch { /* ignore */ }
    };
    const play = () => {
      playSound('/dabdoob-hello.mp3', 'lumenx_signature_played');
    };
    play();
    return disarm;
  }, []);

  useEffect(() => {
    const trimmed = talkMessages.slice(-60).map((m) => ({ ...m, audioUrl: undefined, imageData: undefined, videoData: undefined, artUrl: undefined, artPrompt: undefined }));
    setConversations((prev) => {
      let next = prev.filter((c) => c.id !== currentConvoId);
      if (trimmed.length > 0) {
        const firstUser = trimmed.find((m) => m.role === 'user');
        const title = (firstUser?.displayText ?? firstUser?.text ?? 'Conversation').slice(0, 60);
        const existing = prev.find((c) => c.id === currentConvoId);
        next = [{ id: currentConvoId, title, at: Date.now(), messages: trimmed, projectId: existing?.projectId ?? (activeProjectId ?? undefined), pinned: existing?.pinned }, ...next].slice(0, 30);
      }
      try {
        window.localStorage.setItem('lumenx_conversations_v1', JSON.stringify({ list: next, currentId: currentConvoId }));
      } catch {
        /* storage unavailable — history simply will not persist */
      }
      return next;
    });
  }, [talkMessages, currentConvoId]);
    const [imageDoorOpen, setImageDoorOpen] = useState(false);
  const [doorImageData, setDoorImageData] = useState<string | null>(null);
  const [doorImageName, setDoorImageName] = useState('');
  const [doorQuestion, setDoorQuestion] = useState('');
  const [doorResult, setDoorResult] = useState<LumenImageRead | null>(null);
  const [doorError, setDoorError] = useState('');
  const [isDoorReading, setIsDoorReading] = useState(false);
  const [isDoorImageProcessing, setIsDoorImageProcessing] = useState(false);
    const [shieldOpen, setShieldOpen] = useState(false);
  const [shieldText, setShieldText] = useState('');
  const [shieldImageData, setShieldImageData] = useState<string | null>(null);
  const [shieldImageName, setShieldImageName] = useState('');
  const [shieldResult, setShieldResult] = useState<LumenShieldRead | null>(null);
  const [shieldError, setShieldError] = useState('');
  const [isShieldReading, setIsShieldReading] = useState(false);
  const [isShieldImageProcessing, setIsShieldImageProcessing] = useState(false);
    const [advisorOpen, setAdvisorOpen] = useState(false);
  const [advisorSituation, setAdvisorSituation] = useState('');
  const [advisorResult, setAdvisorResult] = useState<LumenAdvisorRead | null>(null);
  const [advisorError, setAdvisorError] = useState('');
  const [isAdvising, setIsAdvising] = useState(false);
    const [studyOpen, setStudyOpen] = useState(false);
  const [studyProblem, setStudyProblem] = useState('');
  const [studyImageData, setStudyImageData] = useState<string | null>(null);
  const [studyImageName, setStudyImageName] = useState('');
  const [studyTurns, setStudyTurns] = useState<{ question: string; result: LumenStudyRead }[]>([]);
  const [studyError, setStudyError] = useState('');
  const [isSolving, setIsSolving] = useState(false);
  const [isStudyImageProcessing, setIsStudyImageProcessing] = useState(false);
    const [researchOpen, setResearchOpen] = useState(false);
  const [newsOpen, setNewsOpen] = useState(false);
  const [weatherOpen, setWeatherOpen] = useState(false);
  const [labOpen, setLabOpen] = useState(false);
  const [translatorOpen, setTranslatorOpen] = useState(false);
  const [datesOpen, setDatesOpen] = useState(false);
  const [sevenOpen, setSevenOpen] = useState(false);
  const [myDates, setMyDates] = useState<LumenDateItem[]>(() => loadMyDates());
  const [researchQuestion, setResearchQuestion] = useState('');
  const [researchResult, setResearchResult] = useState<LumenResearchResult | null>(null);
  const [researchError, setResearchError] = useState('');
    const [earOpen, setEarOpen] = useState(false);
  const [earAudioData, setEarAudioData] = useState<string | null>(null);
  const [earFileName, setEarFileName] = useState('');
  const [earResult, setEarResult] = useState<LumenEarResult | null>(null);
  const [earError, setEarError] = useState('');
  const [isEarAnalyzing, setIsEarAnalyzing] = useState(false);
  const [isResearching, setIsResearching] = useState(false);
    const [panelOpen, setPanelOpen] = useState(false);
  const [panelView, setPanelView] = useState<'menu' | 'projects' | 'project' | 'settings'>('menu');
  const [authSession, setAuthSession] = useState<LxSession | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'in' | 'up'>('in');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authNote, setAuthNote] = useState('');
  const [authProviders, setAuthProviders] = useState<{ facebook: boolean; google: boolean }>({ facebook: false, google: false });
  const [deleteArm, setDeleteArm] = useState(false);
  const authSessionRef = useRef<LxSession | null>(null);
  const SYNC_KEYS = ['lumenx_conversations_v1', 'lumen-x-projects', 'lumen-x-history', 'lumenx_memory_facts', 'lumenx_signature', 'lumenx_voice_uri', 'lumenx_voice_kind', 'lumenx_voice_profile', 'lumenx_dates_v1', 'lumenx_memory_v1', 'lumenx_wallet_v1', 'lumenx_health_v1', 'lumenx_habits_v1', 'lumenx_sound_idx', 'lumenx_sound_voice', 'lumenx_coach_body', 'lumenx_coach_goal', 'lumenx_coach_plan', 'lumenx_radar_v1', 'lumenx_library_v1', 'lumenx_mirror_last', 'lumenx_style_samples', 'lumenx_meetings_v1', 'lumenx_lesson_topic', 'lumenx_lesson_v1', 'lumenx_travel_v1', 'lumenx_promises_v1'];
  const syncSnapshot = (): { store: Record<string, string | null>; updatedAt: number } => {
    const store: Record<string, string | null> = {};
    for (const k of SYNC_KEYS) { try { store[k] = window.localStorage.getItem(k); } catch { store[k] = null; } }
    return { store, updatedAt: Date.now() };
  };
  const syncHash = (store: Record<string, string | null>): string => {
    let h = 0; const s = JSON.stringify(store);
    for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
    return String(h);
  };
  useEffect(() => {
    void initAuth();
    const off = onAuthChange((s) => { authSessionRef.current = s; setAuthSession(s); });
    return off;
  }, []);
  useEffect(() => {
    if (!authSession) return;
    let cancelled = false;
    (async () => {
      try {
        const cloud = await pullCloud();
        let meta: { updatedAt?: number; hash?: string } = {};
        try { const raw = window.localStorage.getItem('lumenx_sync_meta_v1'); if (raw) meta = JSON.parse(raw) as { updatedAt?: number; hash?: string }; } catch { meta = {}; }
        if (!cancelled && cloud && cloud.store && typeof cloud.updatedAt === 'number' && cloud.updatedAt > (meta.updatedAt || 0)) {
          for (const k of SYNC_KEYS) {
            const v = cloud.store[k];
            try { if (typeof v === 'string') window.localStorage.setItem(k, v); } catch { /* ignore */ }
          }
          try { window.localStorage.setItem('lumenx_sync_meta_v1', JSON.stringify({ updatedAt: cloud.updatedAt, hash: syncHash(cloud.store) })); } catch { /* ignore */ }
          const appliedKey = 'lumenx_applied_' + authSession.user.id;
          let applied = '';
          try { applied = window.sessionStorage.getItem(appliedKey) || ''; } catch { /* ignore */ }
          if (!applied) {
            try { window.sessionStorage.setItem(appliedKey, '1'); } catch { /* ignore */ }
            window.location.reload();
            return;
          }
        }
        if (!cancelled) {
          const snap = syncSnapshot();
          await pushCloud(snap);
          try { window.localStorage.setItem('lumenx_sync_meta_v1', JSON.stringify({ updatedAt: snap.updatedAt, hash: syncHash(snap.store) })); } catch { /* ignore */ }
        }
      } catch { /* sync is best-effort */ }
    })();
    const timer = window.setInterval(async () => {
      if (!authSessionRef.current) return;
      try {
        const snap = syncSnapshot();
        const hash = syncHash(snap.store);
        let meta: { hash?: string } = {};
        const metaRaw = window.localStorage.getItem('lumenx_sync_meta_v1');
        if (metaRaw) meta = JSON.parse(metaRaw) as { hash?: string };
        if (meta.hash !== hash) {
          const ok = await pushCloud(snap);
          if (ok) window.localStorage.setItem('lumenx_sync_meta_v1', JSON.stringify({ updatedAt: snap.updatedAt, hash }));
        }
      } catch { /* best-effort */ }
    }, 25000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [authSession]);
  const openAuth = (mode: 'in' | 'up') => {
    setAuthMode(mode); setAuthNote(''); setAuthOpen(true);
    fetch('https://mcgaqaiwaoennzjbkron.supabase.co/auth/v1/settings', { headers: { apikey: 'sb_publishable_OBTnyNKtNU9YKi5Donse9g_0_3Nsc5d' } })
      .then((r) => r.json())
      .then((d) => { const e = (d && d.external) || {}; setAuthProviders({ facebook: !!e.facebook, google: !!e.google }); })
      .catch(() => { /* keep defaults */ });
  };
  const submitAuth = async (event: FormEvent) => {
    event.preventDefault();
    if (authBusy) return;
    setAuthBusy(true); setAuthNote('');
    try {
      if (authMode === 'in') { await signInEmail(authEmail.trim(), authPassword); setAuthOpen(false); }
      else {
        const res = await signUpEmail(authEmail.trim(), authPassword);
        if (res.needsConfirm) { setAuthNote(T.check_email); setAuthMode('in'); }
        else setAuthOpen(false);
      }
    } catch (err) { setAuthNote(err instanceof Error ? err.message : String(err)); }
    setAuthBusy(false);
  };
  const forgotAuth = async () => {
    if (authBusy) return;
    if (!authEmail.trim()) { setAuthNote(T.email_label); return; }
    setAuthBusy(true);
    try { await sendPasswordReset(authEmail.trim()); setAuthNote(T.reset_sent); } catch (err) { setAuthNote(err instanceof Error ? err.message : String(err)); }
    setAuthBusy(false);
  };
  const deleteAccount = async () => {
    const s = authSessionRef.current; if (!s) return;
    if (!deleteArm) { setDeleteArm(true); return; }
    try {
      const r = await fetch('/api/lumen/delete-account', { method: 'POST', headers: { Authorization: 'Bearer ' + s.accessToken } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      for (const k of SYNC_KEYS) { try { window.localStorage.removeItem(k); } catch { /* ignore */ } }
      await authSignOut();
      window.location.reload();
    } catch { setDeleteArm(false); }
  };
  const [projects, setProjects] = useState<LumenProject[]>(() => {
    try {
      const raw = window.localStorage.getItem('lumen-x-projects');
      const parsed = raw ? (JSON.parse(raw) as LumenProject[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [projectTitle, setProjectTitle] = useState('');
  const [openProjectId, setOpenProjectId] = useState<number | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<number | null>(null);
  const [shareDone, setShareDone] = useState(false);
  const activeProject = activeProjectId !== null ? (projects.find((p) => p.id === activeProjectId) ?? null) : null;
  const activePanelProject = openProjectId !== null ? (projects.find((p) => p.id === openProjectId) ?? null) : null;

  useEffect(() => {
    try {
      if (activeProject) window.localStorage.setItem('lumenx_active_project', JSON.stringify({ title: activeProject.title, note: activeProject.note }));
      else window.localStorage.removeItem('lumenx_active_project');
    } catch { /* ignore */ }
  }, [activeProject]);

  const visibleConversations = (() => {
    const q = convoQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => c.title.toLowerCase().includes(q) || c.messages.some((m) => (m.displayText ?? m.text).toLowerCase().includes(q)));
  })();

  const fmtDate = (at: number | string): string => {
    try {
      const tag = language === 'dz' ? 'ar-DZ' : language;
      return new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(at));
    } catch { return ''; }
  };

  const closeAllDoors = () => {
    setReadOpen(false); setTalkOpen(false); setSupportOpen(false); setImageDoorOpen(false);
    setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false);
    setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setDatesOpen(false); setSevenOpen(false);
  };

  const openAnyDoor = (door: 'read' | 'image' | 'shield' | 'support' | 'advisor' | 'research' | 'news' | 'weather' | 'lab' | 'translator' | 'dates' | 'seven') => {
    playGreeting();
    closeAllDoors();
    if (door === 'read') setReadOpen(true);
    else if (door === 'image') setImageDoorOpen(true);
    else if (door === 'shield') setShieldOpen(true);
    else if (door === 'support') setSupportOpen(true);
    else if (door === 'advisor') setAdvisorOpen(true);
    else if (door === 'research') setResearchOpen(true);
    else if (door === 'news') setNewsOpen(true);
    else if (door === 'weather') setWeatherOpen(true);
    else if (door === 'lab') setLabOpen(true);
    else if (door === 'dates') { setMyDates(loadMyDates()); setDatesOpen(true); }
    else if (door === 'seven') setSevenOpen(true);
    else setTranslatorOpen(true);
    setPanelOpen(false);
  };

  useEffect(() => {
    try {
      const door = new URLSearchParams(window.location.search).get('door');
      if (door === 'study') openDoorFromPanel('study');
      else if (door === 'ear') openEar();
      else if (door === 'shield' || door === 'translator') openAnyDoor(door);
      if (door) window.history.replaceState(null, '', window.location.pathname);
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startNewChat = () => {
    setActiveProjectId(null);
    clearTalkHistory();
    openDoorFromPanel('chat');
  };

  const startProjectChat = (projectId: number) => {
    setActiveProjectId(projectId);
    setCurrentConvoId(`convo-${Date.now()}`);
    setTalkMessages([]);
    setTalkError('');
    openDoorFromPanel('chat');
  };

  const shareApp = async () => {
    const url = 'https://lumen-x.onrender.com';
    let shared = false;
    try {
      if (navigator.share) { await navigator.share({ title: 'LUMEN X', url }); shared = true; }
    } catch { /* user closed the share sheet */ }
    if (!shared) {
      try { await navigator.clipboard.writeText(url); setShareDone(true); window.setTimeout(() => setShareDone(false), 2000); } catch { /* ignore */ }
    }
  };
  const [dataCleared, setDataCleared] = useState(false);
  const statsTapRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 });
  const [statsGateOpen, setStatsGateOpen] = useState(false);
  const [statsKeyInput, setStatsKeyInput] = useState('');
  const [savedStatsKey, setSavedStatsKey] = useState<string>(() => { try { return localStorage.getItem('lumenx_stats_key') || ''; } catch { return ''; } });
  const handleDesignerTap = () => {
    const now = Date.now();
    const rec = statsTapRef.current;
    rec.count = now - rec.last < 2500 ? rec.count + 1 : 1;
    rec.last = now;
    if (rec.count >= 7) { rec.count = 0; setStatsGateOpen(true); }
  };
  const openStatsPage = (key: string) => { window.open('/stats?key=' + encodeURIComponent(key), '_blank'); };
  const saveStatsKeyAndOpen = () => {
    const k = statsKeyInput.trim();
    if (!k) return;
    try { localStorage.setItem('lumenx_stats_key', k); } catch { /* ignore */ }
    setSavedStatsKey(k);
    setStatsKeyInput('');
    openStatsPage(k);
  };
  const forgetStatsKey = () => {
    try { localStorage.removeItem('lumenx_stats_key'); } catch { /* ignore */ }
    setSavedStatsKey('');
  };
  
  
  
  
  
  
      
  const chatRequestIdRef = useRef(0);
    const supportRequestIdRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Counts requests so a slow, older answer can never overwrite a newer one.
  const requestIdRef = useRef(0);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitAnalysis();
  };

  const submitAnalysis = async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt && !imageData) {
      setView('error');
      setErrorMessage('Add a message, paragraph, or image so Lumen has something to look at.');
      return;
    }
    if (isImageProcessing || isAnalyzing) return;
    setCopied(false);
    chatRequestIdRef.current += 1;
    setChatMessages([]);
    setChatInput('');
    setChatError('');
    setIsChatting(false);
    setAnalysisLanguage(language);
    setView('empty');
    setIsAnalyzing(true);
    const requestId = ++requestIdRef.current;
    try {
            const result = await analyzeInput({ prompt: trimmedPrompt, imageData, language, mode });
      if (requestId !== requestIdRef.current) return; // a reset or newer request won
      setAnalysisPrompt(trimmedPrompt);
      setAnalysis(result);
            setLastInput({ prompt: trimmedPrompt, imageData });
      setDeepResult(null);
            setHistory((previous) => {
        const next = [
          { id: Date.now(), prompt: trimmedPrompt, analysis: result, language, mode, at: new Date().toISOString() },
          ...previous,
        ].slice(0, 20);
        try {
          window.localStorage.setItem('lumen-x-history', JSON.stringify(next));
        } catch {
        }
        return next;
      });
      setView('result');
      setErrorMessage('');
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setView('error');
      setErrorMessage(error instanceof Error && error.message ? error.message : 'Lumen could not complete that read. Check your connection and try again.');
    } finally {
      if (requestId === requestIdRef.current) setIsAnalyzing(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setView('error');
      setErrorMessage('That file is not an image. Try a PNG, JPG, or WEBP.');
      return;
    }
    setIsImageProcessing(true);
    try {
      const compressedImage = await prepareImageForAnalysis(file);
      setImageData(compressedImage);
      setImageName(file.name);
      setView(analysis ? 'result' : 'empty');
      setErrorMessage('');
    } catch {
      setView('error');
      setErrorMessage('That image could not be prepared. Try a JPG, PNG, or WEBP under 10 MB.');
    } finally {
      setIsImageProcessing(false);
    }
  };

  const removeImage = () => {
    setImageData(null);
    setImageName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyReply = async () => {
    if (!analysis?.reply) return;
    try {
      await navigator.clipboard.writeText(analysis.reply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
    const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const speechRecognitionAvailable =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const RecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!RecognitionCtor) return;
    const recognition = new RecognitionCtor();
    recognitionRef.current = recognition;
    const langByLanguage: Record<LumenLanguage, string> = {
      ar: 'ar-DZ',
      en: 'en-US',
      tr: 'tr-TR',
      de: 'de-DE',
      pt: 'pt-PT',
      ru: 'ru-RU',
      es: 'es-ES',
      zh: 'zh-CN',
      ko: 'ko-KR',
      ja: 'ja-JP',
      vi: 'vi-VN',
      dz: 'ar-DZ',
      fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', pl: 'pl-PL', uk: 'uk-UA', hi: 'hi-IN', ur: 'ur-PK', bn: 'bn-BD', id: 'id-ID',
      fa: 'fa-IR', he: 'he-IL', sv: 'sv-SE', el: 'el-GR', cs: 'cs-CZ', ro: 'ro-RO', hu: 'hu-HU', th: 'th-TH', az: 'az-AZ',
      ms: 'ms-MY', sw: 'sw-KE', am: 'am-ET', no: 'no-NO', da: 'da-DK', fi: 'fi-FI', sk: 'sk-SK', hr: 'hr-HR', sr: 'sr-RS', bg: 'bg-BG', lt: 'lt-LT', ka: 'ka-GE', hy: 'hy-AM', uz: 'uz-UZ', kk: 'kk-KZ', ta: 'ta-IN', te: 'te-IN', ml: 'ml-IN', km: 'km-KH', my: 'my-MM',
    };
    recognition.lang = langByLanguage[language];
    recognition.interimResults = false;
    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setPrompt((previous) => (previous.trim() ? `${previous.trim()} ${transcript}` : transcript));
      }
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    setIsListening(true);
    recognition.start();
  };

  const rewriteReply = async (toneInstruction: string) => {
    if (!analysis || isRewriting) return;
    setIsRewriting(true);
    try {
      const reply = await chatFollowUp({
        prompt: analysisPrompt,
        analysis,
        messages: [
          {
            role: 'user',
            text: `Rewrite the suggested reply in this tone: ${toneInstruction}. Return only the rewritten reply text, nothing else.`,
          },
        ],
        language: analysisLanguage,
      });
      setAnalysis({ ...analysis, reply });
    } catch {
    } finally {
      setIsRewriting(false);
    }
  };

  const shareAnalysis = async () => {
    if (!analysis) return;
    const text = `${analysis.summary}\n\n${analysis.reply}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Lumen X', text });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    } catch {
      setShareCopied(false);
    }
  };

  const restoreRead = (entry: SavedRead) => {
    chatRequestIdRef.current += 1;
    setChatMessages([]);
    setChatInput('');
    setChatError('');
    setIsChatting(false);
    setAnalysisPrompt(entry.prompt);
    setAnalysis(entry.analysis);
        setLastInput(entry.prompt ? { prompt: entry.prompt, imageData: null } : null);
    setDeepResult(null);
    setAnalysisLanguage(entry.language);
    setLanguage(entry.language);
    setMode(entry.mode);
    setView('result');
    setErrorMessage('');
    setReadOpen(true);
    setTalkOpen(false); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setDatesOpen(false); setSevenOpen(false);
    setSupportOpen(false);
    setImageDoorOpen(false);
    setShieldOpen(false);
    setAdvisorOpen(false);
    setStudyOpen(false);
    setResearchOpen(false);
  };

  const deleteRead = (id: number) => {
    setHistory((previous) => {
      const next = previous.filter((entry) => entry.id !== id);
      try {
        window.localStorage.setItem('lumen-x-history', JSON.stringify(next));
      } catch {
      }
      return next;
    });
  };

        const speakAnalysis = () => {
    if (!analysis) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(`${analysis.summary}. ${analysis.reply}`);
    const langByLanguage: Record<LumenLanguage, string> = {
      ar: 'ar',
      en: 'en',
      tr: 'tr',
      de: 'de',
      pt: 'pt',
      ru: 'ru',
      es: 'es',
      zh: 'zh',
      ko: 'ko',
      ja: 'ja',
      vi: 'vi',
      dz: 'ar',
      fr: 'fr', it: 'it', nl: 'nl', pl: 'pl', uk: 'uk', hi: 'hi', ur: 'ur', bn: 'bn', id: 'id',
      fa: 'fa', he: 'he', sv: 'sv', el: 'el', cs: 'cs', ro: 'ro', hu: 'hu', th: 'th', az: 'az',
      ms: 'ms', sw: 'sw', am: 'am', no: 'no', da: 'da', fi: 'fi', sk: 'sk', hr: 'hr', sr: 'sr', bg: 'bg', lt: 'lt', ka: 'ka', hy: 'hy', uz: 'uz', kk: 'kk', ta: 'ta', te: 'te', ml: 'ml', km: 'km', my: 'my',
    };
    const prefix = langByLanguage[analysisLanguage];
    utterance.lang = prefix;
    const voices = window.speechSynthesis
      .getVoices()
      .filter((voice) => voice.lang.toLowerCase().startsWith(prefix));
    const femaleHints = ['female', 'woman', 'zira', 'samantha', 'kate', 'serena', 'moira', 'fiona', 'amelie', 'anna', 'katja', 'luciana', 'filiz'];
    const maleHints = ['male', 'man', 'david', 'daniel', 'george', 'arthur', 'thomas', 'pavel', 'emre', 'jorge'];
    const hints = voiceKind === 'female' ? femaleHints : maleHints;
    const savedURI = (() => { try { return window.localStorage.getItem('lumenx_voice_uri') || ''; } catch { return ''; } })();
    const savedVoice = savedURI ? window.speechSynthesis.getVoices().find((voice) => voice.voiceURI === savedURI) : undefined;
    const picked =
      savedVoice ??
      voices.find((voice) => hints.some((hint) => voice.name.toLowerCase().includes(hint))) ??
      (voiceKind === 'female' ? voices[0] : voices[1] ?? voices[0]);
    if (picked) utterance.voice = picked;
    utterance.pitch = currentVoiceProfile().pitch; utterance.rate = currentVoiceProfile().rate;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

          const explainDeep = async () => {
    if (!analysis || !lastInput || isDeepening) return;
    setIsDeepening(true);
    setErrorMessage('');
    try {
      const result = await analyzeInput({ prompt: lastInput.prompt, imageData: lastInput.imageData, language, mode, deep: true });
      if (result.deep) {
        setDeepResult(result.deep);
      } else {
        setErrorMessage('Lumen could not prepare the detailed explanation. Try again.');
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Lumen could not prepare the detailed explanation.');
    } finally {
      setIsDeepening(false);
    }
  };

  const sendChat = async () => {
    const text = chatInput.trim();
    if (!text || !analysis || isChatting) return;
    const nextMessages: LumenChatMessage[] = [...chatMessages, { role: 'user', text, at: Date.now() }];
    setChatMessages(nextMessages);
    setChatInput('');
    setChatError('');
    setIsChatting(true);
    const chatRequestId = ++chatRequestIdRef.current;
    let streamed = '';
    try {
      const reply = await chatFollowUpStream({
        prompt: analysisPrompt,
        analysis,
        messages: nextMessages,
        language: analysisLanguage,
      }, (chunk) => {
        if (chatRequestId !== chatRequestIdRef.current) return;
        streamed += chunk;
        setChatMessages([...nextMessages, { role: 'assistant', text: streamed, at: Date.now() }]);
      });
      if (chatRequestId !== chatRequestIdRef.current) return;
      setChatMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
    } catch (error) {
      if (chatRequestId !== chatRequestIdRef.current) return;
      if (!streamed) {
        try {
          const reply = await chatFollowUp({
            prompt: analysisPrompt,
            analysis,
            messages: nextMessages,
            language: analysisLanguage,
          });
          if (chatRequestId !== chatRequestIdRef.current) return;
          setChatMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
        } catch (fallbackError) {
          if (chatRequestId !== chatRequestIdRef.current) return;
          setChatError(fallbackError instanceof Error && fallbackError.message ? fallbackError.message : 'Lumen could not answer that. Check your connection and try again.');
        }
      } else {
        setChatError(error instanceof Error && error.message ? error.message : 'Lumen could not answer that. Check your connection and try again.');
      }
    } finally {
      if (chatRequestId === chatRequestIdRef.current) setIsChatting(false);
    }
  };
  
  const sendSupport = async () => {
    const text = supportInput.trim();
    if (!text || isSupporting) return;
    const nextMessages: LumenChatMessage[] = [...supportMessages, { role: 'user', text, at: Date.now() }];
    setSupportMessages(nextMessages);
    setSupportInput('');
    setSupportError('');
    setIsSupporting(true);
    const supportRequestId = ++supportRequestIdRef.current;
    let streamed = '';
    try {
      const reply = await supportChatStream({ messages: nextMessages, language }, (chunk) => {
        if (supportRequestId !== supportRequestIdRef.current) return;
        streamed += chunk;
        setSupportMessages([...nextMessages, { role: 'assistant', text: streamed, at: Date.now() }]);
      });
      if (supportRequestId !== supportRequestIdRef.current) return;
      setSupportMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
    } catch (error) {
      if (supportRequestId !== supportRequestIdRef.current) return;
      if (!streamed) {
        try {
          const reply = await supportChat({ messages: nextMessages, language });
          if (supportRequestId !== supportRequestIdRef.current) return;
          setSupportMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
        } catch (fallbackError) {
          if (supportRequestId !== supportRequestIdRef.current) return;
          setSupportError(fallbackError instanceof Error && fallbackError.message ? fallbackError.message : 'Lumen could not answer that. Check your connection and try again.');
        }
      } else {
        setSupportError(error instanceof Error && error.message ? error.message : 'Lumen could not answer that. Check your connection and try again.');
      }
    } finally {
      if (supportRequestId === supportRequestIdRef.current) setIsSupporting(false);
    }
  };
  
  const clearTalkHistory = () => {
    // A new chat is a brand-new conversation; the previous one stays saved in History.
    setCurrentConvoId(`convo-${Date.now()}`);
    setTalkMessages([]);
    setTalkError('');
  };

  const openConversation = (id: string) => {
    const entry = conversations.find((c) => c.id === id);
    if (!entry) return;
    setCurrentConvoId(id);
    setActiveProjectId(entry.projectId ?? null);
    setTalkMessages(entry.messages.map((m) => ({ ...m, audioUrl: undefined })));
    setTalkError('');
    openDoorFromPanel('chat');
  };

  const togglePinConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c));
      try {
        window.localStorage.setItem('lumenx_conversations_v1', JSON.stringify({ list: next, currentId: currentConvoId }));
      } catch { /* ignore */ }
      return next;
    });
  };

  const sortPinnedFirst = (list: StoredConversation[]): StoredConversation[] =>
    [...list].sort((a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false) || b.at - a.at);

  const deleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      try {
        window.localStorage.setItem('lumenx_conversations_v1', JSON.stringify({ list: next, currentId: id === currentConvoId ? '' : currentConvoId }));
      } catch {
        /* ignore */
      }
      return next;
    });
    if (id === currentConvoId) {
      setCurrentConvoId(`convo-${Date.now()}`);
      setTalkMessages([]);
    }
  };

  const sendTalk = async (overrideText?: string) => {
    const text = (overrideText ?? talkInput).trim();
    if (!text || isTalking) return;
    const drawPrompt = drawPromptFrom(text);
    if (drawPrompt) {
      const seed = Math.floor(Math.random() * 1000000);
      const artUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(drawPrompt)}?width=1024&height=1024&seed=${seed}&nologo=true`;
      setTalkMessages([...talkMessages, { role: 'user', text, at: Date.now() }, { role: 'assistant', text: drawPrompt, artUrl, artPrompt: drawPrompt, at: Date.now() }]);
      setTalkInput('');
      setTalkError('');
      return;
    }
    const linkMatch = text.match(/https?:\/\/[^\s]+/);
    if (linkMatch) {
      const linkUrl = linkMatch[0];
      const focus = text.replace(linkUrl, '').trim();
      if (focus.length <= 140) {
        const linkMessages: LumenChatMessage[] = [...talkMessages, { role: 'user', text, at: Date.now() }];
        setTalkMessages(linkMessages);
        setTalkInput('');
        setTalkError('');
        setIsTalking(true);
        const linkRequestId = ++talkRequestIdRef.current;
        try {
          const result = await readLink(linkUrl, focus, language);
          if (linkRequestId !== talkRequestIdRef.current) return;
          const replyText = result.title ? `${result.title}\n\n${result.summary}` : result.summary;
          setTalkMessages([...linkMessages, { role: 'assistant', text: replyText, at: Date.now() }]);
        } catch (linkError) {
          if (linkRequestId !== talkRequestIdRef.current) return;
          setTalkError(linkError instanceof Error && linkError.message ? linkError.message : 'Lumen could not read that link. Check your connection and try again.');
        } finally {
          if (linkRequestId === talkRequestIdRef.current) setIsTalking(false);
        }
        return;
      }
    }
    const nextMessages: LumenChatMessage[] = [...talkMessages, { role: 'user', text, at: Date.now() }];
    setTalkMessages(nextMessages);
    setTalkInput('');
    setTalkError('');
    setIsTalking(true);
    const talkRequestId = ++talkRequestIdRef.current;
    let streamed = '';
    try {
      const reply = await generalChatStream({ messages: nextMessages, language }, (chunk) => {
        if (talkRequestId !== talkRequestIdRef.current) return;
        streamed += chunk;
        setTalkMessages([...nextMessages, { role: 'assistant', text: streamed, at: Date.now() }]);
      });
      if (talkRequestId !== talkRequestIdRef.current) return;
      setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
    } catch (error) {
      if (talkRequestId !== talkRequestIdRef.current) return;
      if (!streamed) {
        try {
          const reply = await generalChat({ messages: nextMessages, language });
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
        } catch (fallbackError) {
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkError(fallbackError instanceof Error && fallbackError.message ? fallbackError.message : 'Lumen could not answer that. Check your connection and try again.');
        }
      } else {
        setTalkError(error instanceof Error && error.message ? error.message : 'Lumen could not answer that. Check your connection and try again.');
      }
    } finally {
      if (talkRequestId === talkRequestIdRef.current) setIsTalking(false);
    }
  };
  
  const regenerateTalk = async () => {
    if (isTalking) return;
    let lastUserIdx = -1;
    for (let i = talkMessages.length - 1; i >= 0; i--) {
      if (talkMessages[i].role === 'user') { lastUserIdx = i; break; }
    }
    if (lastUserIdx < 0) return;
    const baseMessages = talkMessages.slice(0, lastUserIdx + 1);
    setTalkMessages(baseMessages);
    setTalkError('');
    setIsTalking(true);
    const talkRequestId = ++talkRequestIdRef.current;
    let streamed = '';
    try {
      const reply = await generalChatStream({ messages: baseMessages, language }, (chunk) => {
        if (talkRequestId !== talkRequestIdRef.current) return;
        streamed += chunk;
        setTalkMessages([...baseMessages, { role: 'assistant', text: streamed, at: Date.now() }]);
      });
      if (talkRequestId !== talkRequestIdRef.current) return;
      setTalkMessages([...baseMessages, { role: 'assistant', text: reply, at: Date.now() }]);
    } catch (error) {
      if (talkRequestId !== talkRequestIdRef.current) return;
      if (!streamed) {
        try {
          const reply = await generalChat({ messages: baseMessages, language });
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkMessages([...baseMessages, { role: 'assistant', text: reply, at: Date.now() }]);
        } catch (fallbackError) {
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkError(fallbackError instanceof Error && fallbackError.message ? fallbackError.message : 'Lumen could not answer that. Check your connection and try again.');
        }
      } else {
        setTalkError(error instanceof Error && error.message ? error.message : 'Lumen could not answer that. Check your connection and try again.');
      }
    } finally {
      if (talkRequestId === talkRequestIdRef.current) setIsTalking(false);
    }
  };

  const editTalkMessage = (index: number) => {
    const msg = talkMessages[index];
    if (!msg || msg.role !== 'user') return;
    setTalkMessages(talkMessages.slice(0, index));
    setTalkInput(msg.displayText ?? msg.text);
    setTalkError('');
  };

  const sendTalkVoice = async (voiceText: string, audioUrl: string, heardLang?: LumenLanguage, inCall?: boolean) => {
    const text = voiceText.trim();
    if (!text || isTalking) return;
    const nextMessages: LumenChatMessage[] = [...talkMessages, { role: 'user', text, at: Date.now(), ...(audioUrl ? { audioUrl } : {}) }];
    setTalkMessages(nextMessages);
    setTalkError('');
    setIsTalking(true);
    const talkRequestId = ++talkRequestIdRef.current;
    let streamed = '';
    try {
      const reply = await generalChatStream({ messages: nextMessages, language: heardLang ?? language, voiceCall: inCall === true }, (chunk) => {
        if (talkRequestId !== talkRequestIdRef.current) return;
        streamed += chunk;
        setTalkMessages([...nextMessages, { role: 'assistant', text: streamed, at: Date.now(), ...(heardLang ? { voiceLang: heardLang } : {}) }]);
      });
      if (talkRequestId !== talkRequestIdRef.current) return;
      setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now(), ...(heardLang ? { voiceLang: heardLang } : {}) }]);
    } catch (error) {
      if (talkRequestId !== talkRequestIdRef.current) return;
      if (!streamed) {
        try {
          const reply = await generalChat({ messages: nextMessages, language: heardLang ?? language, voiceCall: inCall === true });
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now(), ...(heardLang ? { voiceLang: heardLang } : {}) }]);
        } catch (fallbackError) {
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkError(fallbackError instanceof Error && fallbackError.message ? fallbackError.message : 'Lumen could not answer that. Check your connection and try again.');
        }
      } else {
        setTalkError(error instanceof Error && error.message ? error.message : 'Lumen could not answer that. Check your connection and try again.');
      }
    } finally {
      if (talkRequestId === talkRequestIdRef.current) setIsTalking(false);
    }
  };

  const sendTalkFile = async (typedText: string, fileName: string, fileText: string) => {
    if (isTalking) return;
    const composed = '[Attached file: ' + fileName + ']\n' + fileText + '\n\n' + (typedText || 'Please read this file and tell me what matters in it.');
    const nextMessages: LumenChatMessage[] = [...talkMessages, { role: 'user', text: composed, fileName, displayText: typedText, at: Date.now() }];
    setTalkMessages(nextMessages);
    setTalkInput('');
    setTalkError('');
    setIsTalking(true);
    const talkRequestId = ++talkRequestIdRef.current;
    let streamed = '';
    try {
      const reply = await generalChatStream({ messages: nextMessages, language }, (chunk) => {
        if (talkRequestId !== talkRequestIdRef.current) return;
        streamed += chunk;
        setTalkMessages([...nextMessages, { role: 'assistant', text: streamed, at: Date.now() }]);
      });
      if (talkRequestId !== talkRequestIdRef.current) return;
      setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
    } catch (error) {
      if (talkRequestId !== talkRequestIdRef.current) return;
      if (!streamed) {
        try {
          const reply = await generalChat({ messages: nextMessages, language });
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
        } catch (fallbackError) {
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkError(fallbackError instanceof Error && fallbackError.message ? fallbackError.message : 'Lumen could not answer that. Check your connection and try again.');
        }
      } else {
        setTalkError(error instanceof Error && error.message ? error.message : 'Lumen could not answer that. Check your connection and try again.');
      }
    } finally {
      if (talkRequestId === talkRequestIdRef.current) setIsTalking(false);
    }
  };

  const sendTalkImage = async (typedText: string, imageData: string) => {
    if (isTalking) return;
    const nextMessages: LumenChatMessage[] = [
      ...talkMessages,
      { role: 'user', text: typedText || 'What is in this photo? Read it and tell me what matters.', imageData, at: Date.now() },
    ];
    setTalkMessages(nextMessages);
    setTalkInput('');
    setTalkError('');
    setIsTalking(true);
    const talkRequestId = ++talkRequestIdRef.current;
    let streamed = '';
    try {
      const reply = await generalChatStream({ messages: nextMessages, language }, (chunk) => {
        if (talkRequestId !== talkRequestIdRef.current) return;
        streamed += chunk;
        setTalkMessages([...nextMessages, { role: 'assistant', text: streamed, at: Date.now() }]);
      });
      if (talkRequestId !== talkRequestIdRef.current) return;
      setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
    } catch (error) {
      if (talkRequestId !== talkRequestIdRef.current) return;
      if (!streamed) {
        try {
          const reply = await generalChat({ messages: nextMessages, language });
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
        } catch (fallbackError) {
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkError(fallbackError instanceof Error && fallbackError.message ? fallbackError.message : 'Lumen could not answer that. Check your connection and try again.');
        }
      } else {
        setTalkError(error instanceof Error && error.message ? error.message : 'Lumen could not answer that. Check your connection and try again.');
      }
    } finally {
      if (talkRequestId === talkRequestIdRef.current) setIsTalking(false);
    }
  };

  const sendTalkVideo = async (typedText: string, videoData: string) => {
    if (isTalking) return;
    const nextMessages: LumenChatMessage[] = [
      ...talkMessages,
      { role: 'user', text: typedText || 'Watch this video and tell me what matters in it.', videoData, at: Date.now() },
    ];
    setTalkMessages(nextMessages);
    setTalkInput('');
    setTalkError('');
    setIsTalking(true);
    const talkRequestId = ++talkRequestIdRef.current;
    let streamed = '';
    try {
      const reply = await generalChatStream({ messages: nextMessages, language }, (chunk) => {
        if (talkRequestId !== talkRequestIdRef.current) return;
        streamed += chunk;
        setTalkMessages([...nextMessages, { role: 'assistant', text: streamed, at: Date.now() }]);
      });
      if (talkRequestId !== talkRequestIdRef.current) return;
      setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
    } catch (error) {
      if (talkRequestId !== talkRequestIdRef.current) return;
      if (!streamed) {
        try {
          const reply = await generalChat({ messages: nextMessages, language });
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkMessages([...nextMessages, { role: 'assistant', text: reply, at: Date.now() }]);
        } catch (fallbackError) {
          if (talkRequestId !== talkRequestIdRef.current) return;
          setTalkError(fallbackError instanceof Error && fallbackError.message ? fallbackError.message : 'Lumen could not answer that. Check your connection and try again.');
        }
      } else {
        setTalkError(error instanceof Error && error.message ? error.message : 'Lumen could not answer that. Check your connection and try again.');
      }
    } finally {
      if (talkRequestId === talkRequestIdRef.current) setIsTalking(false);
    }
  };

  const handleDoorFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setDoorError('That file is not an image. Try a PNG, JPG, or WEBP.');
      return;
    }
    setIsDoorImageProcessing(true);
    try {
      const prepared = await prepareImageForAnalysis(file);
      setDoorImageData(prepared);
      setDoorImageName(file.name);
      setDoorResult(null);
      setDoorError('');
    } catch {
      setDoorError('That image could not be prepared. Try a JPG, PNG, or WEBP under 10 MB.');
    } finally {
      setIsDoorImageProcessing(false);
    }
  };

  const sendDoorImage = async () => {
    if (!doorImageData || isDoorReading) return;
    setIsDoorReading(true);
    setDoorError('');
    try {
      const result = await analyzeImage({ imageData: doorImageData, question: doorQuestion.trim(), language });
      setDoorResult(result);
    } catch (error) {
      setDoorError(error instanceof Error && error.message ? error.message : 'Lumen could not read that image. Check your connection and try again.');
    } finally {
      setIsDoorReading(false);
    }
  };
  
  const handleShieldFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setShieldError('That file is not an image. Try a PNG, JPG, or WEBP.');
      return;
    }
    setIsShieldImageProcessing(true);
    try {
      const prepared = await prepareImageForAnalysis(file);
      setShieldImageData(prepared);
      setShieldImageName(file.name);
      setShieldResult(null);
      setShieldError('');
    } catch {
      setShieldError('That image could not be prepared. Try a JPG, PNG, or WEBP under 10 MB.');
    } finally {
      setIsShieldImageProcessing(false);
    }
  };

  const sendShield = async () => {
    if ((!shieldText.trim() && !shieldImageData) || isShieldReading) return;
    setIsShieldReading(true);
    setShieldError('');
    try {
      const result = await checkShield({ text: shieldText.trim(), imageData: shieldImageData, language });
      setShieldResult(result);
    } catch (error) {
      setShieldError(error instanceof Error && error.message ? error.message : 'Lumen could not check that. Check your connection and try again.');
    } finally {
      setIsShieldReading(false);
    }
  };
  
  const sendAdvisor = async () => {
    if (!advisorSituation.trim() || isAdvising) return;
    setIsAdvising(true);
    setAdvisorError('');
    try {
      const result = await adviseMe({ situation: advisorSituation.trim(), language });
      setAdvisorResult(result);
    } catch (error) {
      setAdvisorError(error instanceof Error && error.message ? error.message : 'Lumen could not advise on that. Check your connection and try again.');
    } finally {
      setIsAdvising(false);
    }
  };
  
  const openEar = () => {
    playGreeting();
    setEarOpen(true);
    setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false);
    setTalkOpen(false);
    setReadOpen(false);
    setOptionsOpen(false);
    setSupportOpen(false);
    setImageDoorOpen(false);
    setShieldOpen(false);
    setAdvisorOpen(false);
    setStudyOpen(false);
    setResearchOpen(false);
  };

  const handleEarFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 7 * 1024 * 1024) {
      setEarError('That file is too large — 7 MB maximum. Send a shorter clip.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setEarAudioData(typeof reader.result === 'string' ? reader.result : null);
      setEarFileName(file.name);
      setEarResult(null);
      setEarError('');
    };
    reader.onerror = () => setEarError('That file could not be read.');
    reader.readAsDataURL(file);
  };

  const sendEar = async () => {
    if (!earAudioData || isEarAnalyzing) return;
    setIsEarAnalyzing(true);
    setEarError('');
    try {
      const result = await analyzeEar({ audioData: earAudioData, language });
      setEarResult(result);
    } catch (error) {
      setEarError(error instanceof Error && error.message ? error.message : 'Lumen could not listen to that. Check your connection and try again.');
    } finally {
      setIsEarAnalyzing(false);
    }
  };

  const handleStudyFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStudyError('That file is not an image. Try a PNG, JPG, or WEBP.');
      return;
    }
    setIsStudyImageProcessing(true);
    try {
      const prepared = await prepareImageForAnalysis(file);
      setStudyImageData(prepared);
      setStudyImageName(file.name);
      setStudyTurns([]);
      setStudyError('');
    } catch {
      setStudyError('That image could not be prepared. Try a JPG, PNG, or WEBP under 10 MB.');
    } finally {
      setIsStudyImageProcessing(false);
    }
  };

  const sendStudy = async () => {
    if ((!studyProblem.trim() && !studyImageData) || isSolving) return;
    setIsSolving(true);
    setStudyError('');
    try {
      const result = await solveStudy({ problem: studyProblem.trim(), imageData: studyImageData, language });
      setStudyTurns([{ question: studyProblem.trim() || 'A photographed problem', result }]);
    } catch (error) {
      setStudyError(error instanceof Error && error.message ? error.message : 'Lumen could not solve that. Check your connection and try again.');
    } finally {
      setIsSolving(false);
    }
  };

  const sendStudyFollowUp = async (text: string) => {
    if (!text.trim() || isSolving || studyTurns.length === 0) return;
    setIsSolving(true);
    setStudyError('');
    try {
      const context = studyTurns
        .map((turn, index) => `Turn ${index + 1} — the student asked: ${turn.question}\nYou taught: subject "${turn.result.subject}"; steps: ${turn.result.steps.map((step) => step.title).join(' -> ')}; final answer: ${turn.result.finalAnswer}`)
        .join('\n\n')
        .slice(0, 9000);
      const result = await solveStudy({ problem: text.trim(), context, language });
      setStudyTurns((turns) => [...turns, { question: text.trim(), result }]);
    } catch (error) {
      setStudyError(error instanceof Error && error.message ? error.message : 'Lumen could not continue that. Check your connection and try again.');
    } finally {
      setIsSolving(false);
    }
  };
    const sendResearch = async () => {
    if (!researchQuestion.trim() || isResearching) return;
    setIsResearching(true);
    setResearchError('');
    try {
      const result = await researchTopic({ question: researchQuestion.trim(), language });
      setResearchResult(result);
    } catch (error) {
      setResearchError(error instanceof Error && error.message ? error.message : 'Lumen could not research that. Check your connection and try again.');
    } finally {
      setIsResearching(false);
    }
  };
    const saveProjects = (next: LumenProject[]) => {
    setProjects(next);
    try {
      window.localStorage.setItem('lumen-x-projects', JSON.stringify(next));
    } catch {
      // Storage can be unavailable in private browsing; the panel still works for this session.
    }
  };

  const createProject = () => {
    const title = projectTitle.trim();
    if (!title) return;
    saveProjects([{ id: Date.now(), title, note: '', at: new Date().toISOString() }, ...projects]);
    setProjectTitle('');
  };

  const deleteProject = (id: number) => {
    saveProjects(projects.filter((project) => project.id !== id));
    if (openProjectId === id) setOpenProjectId(null);
    if (activeProjectId === id) setActiveProjectId(null);
  };

  const updateProjectNote = (id: number, note: string) => {
    saveProjects(projects.map((project) => (project.id === id ? { ...project, note } : project)));
  };

  const clearAllData = () => {
    setHistory([]);
    saveProjects([]);
    setConversations([]);
    setTalkMessages([]);
    try {
      window.localStorage.removeItem('lumen-x-history');
      window.localStorage.removeItem('lumen-x-projects');
      window.localStorage.removeItem('lumenx_conversations_v1');
    } catch {
      // Nothing else to do; in-memory state is already cleared.
    }
  };

  // Dabdoob speaks his motto line ONCE per visit: at the first deliberate entry (the chat, a new chat, or any door) — every later entry in the same visit stays silent, and returns never speak
  const playGreeting = () => {
    try {
      if (window.localStorage.getItem('lumenx_signature') === 'off') return;
      if (window.sessionStorage.getItem('lumenx_greeting_played') === '1') return;
      window.sessionStorage.setItem('lumenx_greeting_played', '1');
      const audio = new Audio('/dabdoob-greeting.mp3');
      void audio.play().catch(() => { /* ignore */ });
    } catch { /* ignore */ }
  };

  const openDoorFromPanel = (door: 'chat' | 'study') => {
    setPanelOpen(false);
    setReadOpen(false);
    setSupportOpen(false);
    setImageDoorOpen(false);
    setShieldOpen(false);
    setAdvisorOpen(false);
    setResearchOpen(false);
    setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false);
    setTalkOpen(door === 'chat');
    setStudyOpen(door === 'study');
    playGreeting();
  };
  
  
  
  
  
  
  
                                              
  const resetWorkspace = () => {
    requestIdRef.current += 1; // ignore any answer still on its way
    setIsAnalyzing(false);
    setPrompt('');
    removeImage();
    setAnalysis(null);
    setAnalysisPrompt('');
    chatRequestIdRef.current += 1;
    setChatMessages([]);
    setChatInput('');
    setChatError('');
    setIsChatting(false);
    setView('empty');
    setErrorMessage('');
    setCopied(false);
    setReadOpen(false);
    setTalkOpen(true);
    setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false);
    setSupportOpen(false);
    setImageDoorOpen(false);
    setShieldOpen(false);
    setAdvisorOpen(false);
    setStudyOpen(false);
    setResearchOpen(false);
  };

  return (
    <main className="lumen-shell min-h-[100dvh] w-full">
      
      <div className="relative z-[1] mx-auto flex min-h-[100dvh] w-full max-w-[1480px] gap-4 px-4 py-4 sm:px-6 lg:gap-6 lg:px-8 lg:py-6">
        <aside className="lumen-rail hidden w-[76px] shrink-0 flex-col items-center justify-between rounded-[22px] py-5 lg:flex">
          <div className="flex flex-col items-center gap-9">
            <button type="button" onClick={resetWorkspace} data-testid="button-lumen-home" className="group grid h-11 w-11 place-items-center rounded-[15px] transition-transform duration-200 hover:-rotate-3 active:scale-95" aria-label="Start a new Lumen analysis">
              <img src="/lumen-logo.png" alt="LUMEN X" className="h-11 w-11 rounded-[15px]" />
            </button>
            <div className="flex flex-col items-center gap-5 text-muted-foreground">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary" title="Analysis workspace">
                <ScanSearch className="h-[17px] w-[17px]" strokeWidth={1.6} />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-lg transition-colors hover:bg-secondary hover:text-foreground" title="Private workspace">
                <ShieldCheck className="h-[17px] w-[17px]" strokeWidth={1.6} />
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="status-dot h-2 w-2 rounded-full bg-primary pulse-soft" />
            <span className="font-mono-label text-[8px] uppercase tracking-[.18em] text-muted-foreground [writing-mode:vertical-rl]">online</span>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="appear flex items-center justify-between border-b border-border/70 pb-4 lg:pb-5">
            <button type="button" onClick={resetWorkspace} data-testid="button-lumen-home-mobile" className="group flex items-center gap-3 text-left lg:pointer-events-none" aria-label="Start a new Lumen analysis">
              <img src="/lumen-logo.png" alt="LUMEN X" className="h-9 w-9 rounded-xl lg:hidden" />
              <span>
                <span className="block font-bubble text-[1.18rem] font-bold leading-none text-foreground">LUMEN <span className="text-primary">X</span></span>
                <span className="mt-1 block font-mono-label text-[8px] uppercase tracking-[.21em] text-muted-foreground">a private lens for clarity</span>
                            <span>By Anis Zeribi</span>
                
              </span>
            </button>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-2 text-[10px] uppercase tracking-[.14em] text-muted-foreground sm:flex">
                <span className="status-dot h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Signal clear</span>
              </div>
              <label className="flex items-center gap-2 rounded-lg border border-border/90 bg-card/50 px-2.5 py-2 text-[10px] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
                <Languages className="h-3.5 w-3.5 text-accent" strokeWidth={1.7} />
                <span className="sr-only">Language</span>
                <select value={language} onChange={(event) => setLanguage(event.target.value as LumenLanguage)} aria-label="Language" data-testid="select-language" className="cursor-pointer appearance-none bg-transparent text-[11px] font-semibold text-foreground outline-none">
                  <option value="en">English</option>
                  <option value="ar">العربية</option>
<option value="tr">Türkçe</option>
<option value="de">Deutsch</option>
<option value="pt">Português</option>
                  <option value="ru">Русский</option>
                  <option value="es">Español</option>
                  <option value="zh">中文</option>
                  <option value="ko">한국어</option>
                  <option value="ja">日本語</option>
                  <option value="vi">Tiếng Việt</option>
                  <option value="dz">الدارجة الجزائرية</option>


                </select>
              </label>
                            <button type="button" onClick={() => { setPanelView('menu'); setPanelOpen(true); }} data-testid="button-open-panel" aria-label="Open the Lumen panel" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border/90 bg-card/50 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
                <MoreVertical className="h-4 w-4" strokeWidth={1.7} />
              </button>
              
              
            </div>
          </header>
                    {panelOpen && (
            <div className="fixed inset-0 z-50" data-testid="container-lumen-panel">
              <button type="button" aria-label="Close the panel" onClick={() => setPanelOpen(false)} className="absolute inset-0 h-full w-full cursor-default bg-black/60" />
              <div className={`absolute top-0 flex h-full w-[86%] max-w-[340px] flex-col bg-[#0a0b0a] p-5 ${RTL_LANGS.has(language) ? 'right-0 border-l border-border/70' : 'left-0 border-r border-border/70'}`} dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'}>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2.5">
                    <img src="/lumen-logo.png" alt="LUMEN X" className="h-9 w-9 rounded-xl" />
                    <span className="font-bubble text-[1.05rem] font-bold leading-none text-foreground">LUMEN <span className="text-primary">X</span></span>
                  </span>
                  <button type="button" onClick={() => setPanelOpen(false)} data-testid="button-close-panel" aria-label="Close the panel" className="grid h-9 w-9 place-items-center rounded-lg border border-border/90 text-muted-foreground transition-colors hover:text-foreground">
                    <X className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </div>

                {panelView === 'menu' && (
                  <>
                    <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
                    <button type="button" onClick={startNewChat} data-testid="button-panel-new-chat" className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition-all duration-200 hover:bg-primary/90 active:scale-[.98]">
                      <Plus className="h-4 w-4" strokeWidth={1.9} />
                      {T.nav_new_chat}
                    </button>
                    <div className="mt-5 space-y-1.5">
                      <button type="button" onClick={() => openDoorFromPanel('chat')} data-testid="button-panel-chat" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                        <MessageSquareText className="h-4 w-4 text-accent" strokeWidth={1.7} />
                        {T.nav_chat}
                      </button>
                      <button type="button" onClick={() => openDoorFromPanel('study')} data-testid="button-panel-study" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                        <GraduationCap className="h-4 w-4 text-accent" strokeWidth={1.7} />
                        {T.nav_study}
                      </button>
                      <button type="button" onClick={() => setPanelView('projects')} data-testid="button-panel-projects" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                        <Folder className="h-4 w-4 text-accent" strokeWidth={1.7} />
                        Projects
                        <span className="ml-auto text-xs text-muted-foreground">{projects.length}</span>
                      </button>
                      <button type="button" onClick={() => openAnyDoor('dates')} data-testid="button-panel-dates" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                        <CalendarDays className="h-4 w-4 text-accent" strokeWidth={1.7} />
                        {T.dates_title}
                        <span className="ml-auto text-xs text-muted-foreground">{myDates.filter((d) => daysUntilDate(d.date) >= 0).length}</span>
                      </button>
                    </div>
                      <button type="button" onClick={() => openAnyDoor('seven')} data-testid="button-panel-seven" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                        <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.7} />
                        {(language === 'ar' || language === 'dz') ? 'ذاكرتك · يومك · محفظتك · صحتك · صوتك · ملفاتك · عاداتك' : 'Your Memory · Day · Wallet · Health · Voice · Files · Habits'}
                      </button>
                    <div className="mt-6 flex items-center gap-2 text-accent">
                      <Sparkles className="h-4 w-4" strokeWidth={1.7} />
                      <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em]">{T.services_label}</h3>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      <button type="button" onClick={() => openAnyDoor('read')} data-testid="button-panel-door-read" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><Eye className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_read}</span></button>
                      <button type="button" onClick={() => openAnyDoor('image')} data-testid="button-panel-door-image" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><ScanEye className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_image}</span></button>
                      <button type="button" onClick={() => openAnyDoor('shield')} data-testid="button-panel-door-shield" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><ShieldAlert className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_shield}</span></button>
                      <button type="button" onClick={() => openAnyDoor('support')} data-testid="button-panel-door-support" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><Heart className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_support}</span></button>
                      <button type="button" onClick={() => openAnyDoor('advisor')} data-testid="button-panel-door-advisor" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><Compass className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_advisor}</span></button>
                      <button type="button" onClick={() => openAnyDoor('research')} data-testid="button-panel-door-research" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><Search className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_research}</span></button>
                      <button type="button" onClick={() => { openEar(); setPanelOpen(false); }} data-testid="button-panel-door-ear" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><Ear className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_ear}</span></button>
                      <button type="button" onClick={() => openAnyDoor('news')} data-testid="button-panel-door-news" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><Newspaper className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_news}</span></button>
                      <button type="button" onClick={() => openAnyDoor('weather')} data-testid="button-panel-door-weather" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><CloudSun className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_weather}</span></button>
                      <button type="button" onClick={() => openAnyDoor('lab')} data-testid="button-panel-door-lab" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><FlaskConical className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_lab}</span></button>
                      <button type="button" onClick={() => openAnyDoor('translator')} data-testid="button-panel-door-translator" className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"><Languages className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.8} /><span className="truncate">{T.nav_translator}</span></button>
                    </div>
                    <div className="relative mt-4">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.8} />
                      <input value={convoQuery} onChange={(event) => setConvoQuery(event.target.value)} data-testid="input-conversation-search" dir="auto" placeholder={T.search_conversations} className="h-10 w-full rounded-lg border border-border/90 bg-background/40 pl-9 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50" />
                    </div>
                    <div className="mt-6 flex items-center gap-2 text-accent">
                      <MessageSquareText className="h-4 w-4" strokeWidth={1.7} />
                      <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em]">{T.conversations}</h3>
                    </div>
                    <div className="mt-2 max-h-[30vh] space-y-1 overflow-y-auto">
                      {visibleConversations.length === 0 && (
                        <p className="px-1 py-2 text-sm leading-6 text-muted-foreground">{convoQuery.trim() ? T.no_results : 'Nothing saved yet. Your conversations will appear here.'}</p>
                      )}
                      {sortPinnedFirst(visibleConversations).map((entry) => (
                        <div key={entry.id} className="flex items-center gap-1">
                          <button type="button" onClick={() => openConversation(entry.id)} className="block min-w-0 flex-1 rounded-lg px-3 py-2 text-left transition-colors hover:bg-secondary">
                            <span className={`block truncate text-sm font-medium ${entry.id === currentConvoId ? 'text-primary' : 'text-foreground'}`} dir="auto">{entry.title}</span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">{fmtDate(entry.at)} · {entry.messages.length}</span>
                          </button>
                          <button type="button" onClick={() => togglePinConversation(entry.id)} aria-label="Pin this conversation" className={`grid h-8 w-8 shrink-0 place-items-center rounded-md transition-colors ${entry.pinned ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                            <Pin className="h-3.5 w-3.5" strokeWidth={1.8} fill={entry.pinned ? 'currentColor' : 'none'} />
                          </button>
                          <button type="button" onClick={() => deleteConversation(entry.id)} aria-label="Delete this conversation" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:text-destructive">
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex items-center gap-2 text-accent">
                      <History className="h-4 w-4" strokeWidth={1.7} />
                      <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em]">{T.nav_history}</h3>
                    </div>
                    <div className="mt-2 min-h-0 flex-1 space-y-1 overflow-y-auto">
                      {history.length === 0 && (
                        <p className="px-1 py-2 text-sm leading-6 text-muted-foreground">Nothing saved yet. Your reads will appear here.</p>
                      )}
                      {history.slice(0, 20).map((entry) => (
                        <button key={entry.id} type="button" onClick={() => { restoreRead(entry); setPanelOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-secondary">
                          <span className="block truncate text-sm font-medium text-foreground" dir="auto">{entry.prompt || 'Image read'}</span>
                          <span className="mt-0.5 block text-[11px] text-muted-foreground">{fmtDate(entry.at)} · {entry.mode}</span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-5 space-y-1.5 border-t border-border/70 pt-4">
                      {authSession ? (
                        <button type="button" onClick={() => setPanelView('settings')} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                          {authSession.user.avatar ? (
                            <img src={authSession.user.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
                          ) : (
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">{(authSession.user.name || authSession.user.email || 'L').charAt(0).toUpperCase()}</span>
                          )}
                          <span className="min-w-0 flex-1 truncate text-left">{authSession.user.name || authSession.user.email}</span>
                        </button>
                      ) : (
                        <button type="button" onClick={() => openAuth('in')} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                          <LogOut className="h-4 w-4 rotate-180 text-accent" strokeWidth={1.7} />
                          {T.sign_in}
                        </button>
                      )}
                      <button type="button" onClick={() => void shareApp()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                        <Share2 className="h-4 w-4 text-accent" strokeWidth={1.7} />
                        {T.share_app}{shareDone ? ' ✓' : ''}
                      </button>
                    </div>
                    <div className="mt-4 flex items-center gap-2 border-t border-border/70 pt-4">
                      <button type="button" onClick={() => openDoorFromPanel('chat')} data-testid="button-panel-bottom-chat" className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:bg-primary/90 active:scale-[.98]">
                        <MessageSquareText className="h-4 w-4" strokeWidth={1.7} />
                        Chat
                      </button>
                      <button type="button" onClick={() => setPanelView('settings')} data-testid="button-panel-settings" aria-label="Settings" className="grid h-10 w-11 place-items-center rounded-lg border border-border/90 text-muted-foreground transition-colors hover:text-foreground">
                        <Settings className="h-4 w-4" strokeWidth={1.7} />
                      </button>
                    </div>
                    </div>
                  </>
                )}

                {panelView === 'projects' && (
                  <>
                    <button type="button" onClick={() => setPanelView('menu')} data-testid="button-projects-back" className="mt-5 flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.7} />
                      Back
                    </button>
                    <h3 className="mt-4 font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">{T.nav_projects}</h3>
                    <div className="mt-3 flex items-center gap-2">
                      <input value={projectTitle} onChange={(event) => setProjectTitle(event.target.value)} data-testid="input-project-title" dir="auto" placeholder={T.project_title_ph} maxLength={80} className="h-10 min-w-0 flex-1 rounded-lg border border-border/90 bg-background/40 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50" />
                      <button type="button" onClick={createProject} disabled={!projectTitle.trim()} data-testid="button-create-project" className="flex h-10 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:bg-primary/90 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50">
                        <Plus className="h-4 w-4" strokeWidth={1.9} />
                        {T.create_project}
                      </button>
                    </div>
                    <div className="mt-4 min-h-0 flex-1 space-y-1.5 overflow-y-auto">
                      {projects.length === 0 && (
                        <p className="px-1 py-2 text-sm leading-6 text-muted-foreground">No projects yet. Create your first one above — there is no limit.</p>
                      )}
                      {projects.map((project) => (
                        <div key={project.id} className="rounded-xl border border-border/70 bg-background/40 px-3.5 py-3">
                          <button type="button" onClick={() => { setOpenProjectId(project.id); setPanelView('project'); }} className="block w-full text-left">
                            <span className="block truncate text-sm font-semibold text-foreground" dir="auto">{project.title}</span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">{fmtDate(project.at)} · {conversations.filter((c) => c.projectId === project.id).length}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {panelView === 'project' && activePanelProject && (
                  <>
                    <button type="button" onClick={() => setPanelView('projects')} data-testid="button-project-back" className="mt-5 flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.7} />
                      Back
                    </button>
                    <h3 className="mt-4 truncate text-base font-semibold text-foreground" dir="auto">{activePanelProject.title}</h3>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{fmtDate(activePanelProject.at)}</p>
                    <button type="button" onClick={() => startProjectChat(activePanelProject.id)} data-testid="button-project-new-chat" className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:bg-primary/90 active:scale-[.98]">
                      <Plus className="h-4 w-4" strokeWidth={1.9} />
                      {T.new_chat_project}
                    </button>
                    <div className="mt-6 flex items-center gap-2 text-accent">
                      <MessageSquareText className="h-4 w-4" strokeWidth={1.7} />
                      <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em]">{T.conversations}</h3>
                    </div>
                    <div className="mt-2 space-y-1">
                      {conversations.filter((c) => c.projectId === activePanelProject.id).length === 0 && (
                        <p className="px-1 py-2 text-sm leading-6 text-muted-foreground">Nothing here yet. Start the first chat in this project above.</p>
                      )}
                      {sortPinnedFirst(conversations.filter((c) => c.projectId === activePanelProject.id)).map((entry) => (
                        <div key={entry.id} className="flex items-center gap-1">
                          <button type="button" onClick={() => openConversation(entry.id)} className="block min-w-0 flex-1 rounded-lg px-3 py-2 text-left transition-colors hover:bg-secondary">
                            <span className={`block truncate text-sm font-medium ${entry.id === currentConvoId ? 'text-primary' : 'text-foreground'}`} dir="auto">{entry.title}</span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">{fmtDate(entry.at)} · {entry.messages.length}</span>
                          </button>
                          <button type="button" onClick={() => togglePinConversation(entry.id)} aria-label="Pin this conversation" className={`grid h-8 w-8 shrink-0 place-items-center rounded-md transition-colors ${entry.pinned ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                            <Pin className="h-3.5 w-3.5" strokeWidth={1.8} fill={entry.pinned ? 'currentColor' : 'none'} />
                          </button>
                          <button type="button" onClick={() => deleteConversation(entry.id)} aria-label="Delete this conversation" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:text-destructive">
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 min-h-0 flex-1 overflow-y-auto">
                      <textarea value={activePanelProject.note} onChange={(event) => updateProjectNote(activePanelProject.id, event.target.value)} data-testid={`input-project-note-${activePanelProject.id}`} dir="auto" placeholder={T.project_notes_ph} maxLength={4000} rows={4} className="w-full resize-y rounded-lg border border-border/90 bg-background/40 px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50" />
                      <button type="button" onClick={() => { deleteProject(activePanelProject.id); setPanelView('projects'); }} data-testid={`button-delete-project-${activePanelProject.id}`} className="mt-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10">
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                        Delete project
                      </button>
                    </div>
                  </>
                )}

                {panelView === 'settings' && (
                  <>
                    <button type="button" onClick={() => setPanelView('menu')} data-testid="button-settings-back" className="mt-5 flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.7} />
                      Back
                    </button>
                    <h3 className="mt-4 font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">{T.nav_settings}</h3>
                    <div className="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto">
                      <div>
                        <p className="text-sm font-medium text-foreground">{T.account}</p>
                        {authSession ? (
                          <div className="mt-2 rounded-xl border border-border/90 bg-background/40 p-3">
                            <div className="flex items-center gap-3">
                              {authSession.user.avatar ? (
                                <img src={authSession.user.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                              ) : (
                                <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/15 text-sm font-bold text-primary">{(authSession.user.name || authSession.user.email || 'L').charAt(0).toUpperCase()}</span>
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-foreground">{authSession.user.name || authSession.user.email}</p>
                                <p className="truncate text-xs text-muted-foreground">{authSession.user.email}</p>
                              </div>
                            </div>
                            <p className="mt-2 text-xs leading-5 text-muted-foreground">{T.synced_note}</p>
                            <div className="mt-3 flex gap-2">
                              <button type="button" onClick={() => { void authSignOut(); }} className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-border/90 px-3 text-sm text-foreground"><LogOut className="h-4 w-4" strokeWidth={1.7} />{T.sign_out}</button>
                              <button type="button" onClick={() => { void deleteAccount(); }} className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-red-500/40 px-3 text-sm text-red-400"><Trash2 className="h-4 w-4" strokeWidth={1.7} />{T.delete_account}{deleteArm ? ' ?' : ''}</button>
                            </div>
                            <button type="button" onClick={() => { void (async () => { await authSignOut(); openAuth('in'); })(); }} className="mt-2 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border/90 px-3 text-sm text-foreground"><ArrowLeftRight className="h-4 w-4" strokeWidth={1.7} />{T.switch_account}</button>
                          </div>
                        ) : (
                          <div className="mt-2 rounded-xl border border-border/90 bg-background/40 p-3">
                            <p className="text-xs leading-5 text-muted-foreground">{T.guest_note}</p>
                            <div className="mt-3 flex gap-2">
                              <button type="button" onClick={() => openAuth('in')} className="h-9 flex-1 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">{T.sign_in}</button>
                              <button type="button" onClick={() => openAuth('up')} className="h-9 flex-1 rounded-lg border border-border/90 px-3 text-sm text-foreground">{T.create_account}</button>
                            </div>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Language</p>
                        <div className="mt-2 space-y-1">
                          {([
                            { value: 'en', label: 'English' },
                            { value: 'ar', label: 'العربية' },
                            { value: 'tr', label: 'Türkçe' },
                            { value: 'de', label: 'Deutsch' },
                            { value: 'pt', label: 'Português' },
                            { value: 'ru', label: 'Русский' },
                            { value: 'es', label: 'Español' },
                            { value: 'zh', label: '中文' },
                            { value: 'ko', label: '한국어' },
                            { value: 'ja', label: '日本語' },
                            { value: 'vi', label: 'Tiếng Việt' },
                            { value: 'dz', label: 'الدارجة الجزائرية' },
                            { value: 'fr', label: 'Français' },
                            { value: 'it', label: 'Italiano' },
                            { value: 'nl', label: 'Nederlands' },
                            { value: 'pl', label: 'Polski' },
                            { value: 'uk', label: 'Українська' },
                            { value: 'hi', label: 'हिन्दी' },
                            { value: 'ur', label: 'اردو' },
                            { value: 'bn', label: 'বাংলা' },
                            { value: 'id', label: 'Bahasa Indonesia' },
                            { value: 'fa', label: 'فارسی' },
                            { value: 'he', label: 'עברית' },
                            { value: 'sv', label: 'Svenska' },
                            { value: 'el', label: 'Ελληνικά' },
                            { value: 'cs', label: 'Čeština' },
                            { value: 'ro', label: 'Română' },
                            { value: 'hu', label: 'Magyar' },
                            { value: 'th', label: 'ไทย' },
                            { value: 'az', label: 'Azərbaycan' },
                            { value: 'ms', label: 'Bahasa Melayu' },
                            { value: 'sw', label: 'Kiswahili' },
                            { value: 'am', label: 'አማርኛ' },
                            { value: 'no', label: 'Norsk' },
                            { value: 'da', label: 'Dansk' },
                            { value: 'fi', label: 'Suomi' },
                            { value: 'sk', label: 'Slovenčina' },
                            { value: 'hr', label: 'Hrvatski' },
                            { value: 'sr', label: 'Српски' },
                            { value: 'bg', label: 'Български' },
                            { value: 'lt', label: 'Lietuvių' },
                            { value: 'ka', label: 'ქართული' },
                            { value: 'hy', label: 'Հայերեն' },
                            { value: 'uz', label: "O'zbek" },
                            { value: 'kk', label: 'Қазақша' },
                            { value: 'ta', label: 'தமிழ்' },
                            { value: 'te', label: 'తెలుగు' },
                            { value: 'ml', label: 'മലയാളം' },
                            { value: 'km', label: 'ខ្មែរ' },
                            { value: 'my', label: 'မြန်မာ' },
                          ] as { value: LumenLanguage; label: string }[]).map((option) => (
                            <button key={option.value} type="button" onClick={() => setLanguage(option.value)} data-testid={`button-settings-language-${option.value}`} aria-pressed={language === option.value} className={language === option.value ? 'block w-full rounded-lg bg-primary/15 px-3 py-2 text-left text-sm font-medium text-foreground' : 'block w-full rounded-lg px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'}>
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Voice</p>
                        <div className="mt-2 flex gap-2">
                          {([
                            { value: 'female', label: 'Female voice' },
                            { value: 'male', label: 'Male voice' },
                          ] as { value: 'female' | 'male'; label: string }[]).map((option) => (
                            <button key={option.value} type="button" onClick={() => { setVoiceKind(option.value); try { window.localStorage.setItem('lumenx_voice_kind', option.value); } catch { /* ignore */ } }} data-testid={`button-settings-voice-${option.value}`} aria-pressed={voiceKind === option.value} className={voiceKind === option.value ? 'h-10 flex-1 rounded-lg bg-primary/15 px-3 text-sm font-medium text-foreground' : 'h-10 flex-1 rounded-lg border border-border/90 px-3 text-sm text-muted-foreground transition-colors hover:text-foreground'}>
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <VoicePicker language={language} />
                                            <div>
                        <p className="text-sm font-medium text-foreground">Crystal color</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {[
                            { value: 'emerald', label: 'Emerald', color: 'var(--color-primary)' },
                            { value: 'violet', label: 'Violet', color: '#8b5cf6' },
                            { value: 'ruby', label: 'Ruby', color: '#e11d48' },
                            { value: 'sapphire', label: 'Sapphire', color: '#2563eb' },
                          ].map((option) => (
                            <button key={option.value} type="button" onClick={() => setCrystalTheme(option.value)} className="flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition-all" style={{ background: 'rgba(255,255,255,0.04)', borderColor: crystalTheme === option.value ? option.color : 'rgba(255,255,255,0.12)', boxShadow: crystalTheme === option.value ? `0 0 22px ${option.color}66, inset 0 1px 0 rgba(255,255,255,0.25)` : 'inset 0 1px 0 rgba(255,255,255,0.08)' }}>
                              <span className="h-4 w-4 rounded-full border border-white/40" style={{ background: option.color }} />
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">{T.signature_sound}</p>
                        <button type="button" role="switch" aria-checked={signatureOn} data-testid="button-settings-signature" onClick={() => { const next = !signatureOn; setSignatureOn(next); try { window.localStorage.setItem('lumenx_signature', next ? 'on' : 'off'); } catch { /* ignore */ } }} className={signatureOn ? 'relative h-7 w-12 shrink-0 rounded-full bg-primary transition-colors' : 'relative h-7 w-12 shrink-0 rounded-full bg-muted transition-colors'}>
                          <span className={signatureOn ? 'absolute right-1 top-1 h-5 w-5 rounded-full bg-white' : 'absolute left-1 top-1 h-5 w-5 rounded-full bg-white'} />
                        </button>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{T.memory_title}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{T.memory_text}</p>
                        <textarea value={memoryFacts} onChange={(event) => { setMemoryFacts(event.target.value); try { window.localStorage.setItem('lumenx_memory_facts', event.target.value); } catch { /* ignore */ } }} placeholder={T.memory_placeholder} rows={3} maxLength={1500} className="mt-2 w-full rounded-lg border border-border/90 bg-background/40 px-3 py-2 text-sm leading-6 text-foreground" data-testid="input-settings-memory" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{T.your_data}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{T.your_data_text}</p>
                        <button type="button" onClick={() => { clearAllData(); setDataCleared(true); }} data-testid="button-clear-data" className="mt-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                          {T.clear_data}
                        </button>
                        {dataCleared && (
                          <p className="mt-1 text-sm text-muted-foreground">{T.cleared}</p>
                        )}
                      </div>
                      <div className="border-t border-border/70 pt-4">
                        <p className="font-bubble text-[1.05rem] font-bold leading-none text-foreground">LUMEN <span className="text-primary">X</span></p>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">{T.tagline}</p>
                        <p className="mt-1 select-none text-sm leading-6 text-muted-foreground" style={{ WebkitTouchCallout: 'none', touchAction: 'manipulation' }} onClick={handleDesignerTap}>{T.designed_by}</p>
                        <img src="/year-2027.png" alt="2027" draggable={false} data-testid="img-year-2027" className="mt-2 h-7 w-auto select-none opacity-90" />
                        <div className="mt-4 flex items-center gap-2">
                          <AppTile href="https://www.facebook.com/lumenxapp" label="Facebook" testId="link-facebook" bg="#1877F2">
                            <BrandIcon d={BRAND_PATHS.facebook} className="h-4 w-4" />
                          </AppTile>
                          <AppTile href="https://www.instagram.com/lumenxapp" label="Instagram" testId="link-instagram" bg="linear-gradient(45deg, #FEDA75, #FA7E1E, #D62976, #962FBF, #4F5BD5)">
                            <BrandIcon d={BRAND_PATHS.instagram} className="h-4 w-4" />
                          </AppTile>
                          <AppTile href="https://t.me/LumenX17Bot" label="Telegram" testId="link-telegram" bg="#229ED9">
                            <BrandIcon d={BRAND_PATHS.telegram} className="h-4 w-4" />
                          </AppTile>
                          <AppTile href="https://lumen-x.onrender.com" label="Website" testId="link-website" bg="#1C211C" ring>
                            <Globe className="h-5 w-5 text-primary" strokeWidth={1.7} />
                          </AppTile>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center gap-5">
                          <span className="flex items-center gap-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
                              <BrandIcon d={BRAND_PATHS.googleplay} className="h-5 w-5 text-[#00A0FF]" />
                            </span>
                            <span className="flex flex-col">
                              <span className="text-xs font-medium text-foreground">Google Play</span>
                              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-primary">{T.soon}</span>
                            </span>
                          </span>
                          <span className="flex items-center gap-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm" style={{ background: 'linear-gradient(180deg, #19BFFF, #1D62F0)' }}>
                              <BrandIcon d={BRAND_PATHS.appstore} className="h-4 w-4" />
                            </span>
                            <span className="flex flex-col">
                              <span className="text-xs font-medium text-foreground">App Store</span>
                              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-primary">{T.soon}</span>
                            </span>
                          </span>
                        </div>
                        <p className="mt-5 font-mono-label text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{T.the_designer}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <AppTile href="https://www.facebook.com/aniszeribi17" label="Designer on Facebook" testId="link-designer-facebook" bg="#1877F2">
                            <BrandIcon d={BRAND_PATHS.facebook} className="h-4 w-4" />
                          </AppTile>
                          <AppTile href="https://www.instagram.com/aniszeribi17" label="Designer on Instagram" testId="link-designer-instagram" bg="linear-gradient(45deg, #FEDA75, #FA7E1E, #D62976, #962FBF, #4F5BD5)">
                            <BrandIcon d={BRAND_PATHS.instagram} className="h-4 w-4" />
                          </AppTile>
                          <AppTile href="https://www.tiktok.com/@aniszeribi17" label="Designer on TikTok" testId="link-designer-tiktok" bg="#000000" ring>
                            <BrandIcon d={BRAND_PATHS.tiktok} className="h-4 w-4" />
                          </AppTile>
                          <AppTile href="https://x.com/aniszeribi17" label="Designer on X" testId="link-designer-x" bg="#000000" ring>
                            <BrandIcon d={BRAND_PATHS.x} className="h-4 w-4" />
                          </AppTile>
                          <AppTile href="https://www.snapchat.com/add/aniszeribi17" label="Designer on Snapchat" testId="link-designer-snapchat" bg="#FFFC00">
                            <BrandIcon d={BRAND_PATHS.snapchat} className="h-4 w-4" />
                          </AppTile>
                          <AppTile href="https://www.youtube.com/@aniszeribi17" label="Designer on YouTube" testId="link-designer-youtube" bg="#FF0000">
                            <BrandIcon d={BRAND_PATHS.youtube} className="h-4 w-4" />
                          </AppTile>
                        </div>
                        {statsGateOpen && (
                          <div className="mt-3 rounded-lg border border-border/90 p-3">
                            {savedStatsKey ? (
                              <div className="flex flex-col gap-2">
                                <button type="button" onClick={() => openStatsPage(savedStatsKey)} data-testid="button-open-stats" className="h-10 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">{T.open_numbers}</button>
                                <button type="button" onClick={forgetStatsKey} data-testid="button-forget-stats-key" className="text-left text-xs text-muted-foreground transition-colors hover:text-foreground">{T.forget_word}</button>
                              </div>
                            ) : (
                              <div className="flex flex-col gap-2">
                                <input value={statsKeyInput} onChange={(e) => setStatsKeyInput(e.target.value)} placeholder={T.secret_word_ph} autoComplete="off" data-testid="input-stats-key" className="h-10 rounded-lg border border-border/90 bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground" />
                                <button type="button" onClick={saveStatsKeyAndOpen} data-testid="button-save-stats-key" className="h-10 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">{T.save_open}</button>
                              </div>
                            )}
                            <button type="button" onClick={() => setStatsGateOpen(false)} className="mt-2 text-left text-xs text-muted-foreground transition-colors hover:text-foreground">Close</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          

          <section className="mx-auto grid grid-cols-[minmax(0,1fr)] w-full
            max-w-[1260px] flex-1 items-start gap-9 pb-5 pt-10 sm:pt-14 lg:grid-cols-[minmax(280px,.72fr)_minmax(500px,1.28fr)] lg:gap-x-20 lg:gap-y-10 lg:pb-10 lg:pt-20">
              {!talkOpen && (
            <div className="appear-delay-1 min-w-0 max-w-[480px]
              ">
              <div className="mb-6 flex items-center gap-3">
                <span className="font-mono-label text-[9px] uppercase tracking-[.24em] text-primary">L / 01 — Read the room</span>
                <span className="signal-line h-px w-12" />
              </div>
              <h1 className="font-display text-balance text-[2.5rem]
                font-semibold leading-[.93] tracking-[-.068em] text-foreground sm:text-[4.5rem] lg:text-[5.1rem]">
                Turn<br />
                <span className="text-primary">uncertainty</span><br />
                into signal.
              </h1>
              <p className="mt-7 max-w-[390px] text-[14px] leading-7 text-muted-foreground sm:text-[15px]">
                A private second pair of eyes for the message, screenshot, or situation you cannot quite place.
              </p>
              <div className="mt-9 hidden border-t border-border/70 pt-5 md:block">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-1.5" aria-hidden="true">
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-background bg-primary text-[10px] font-bold text-primary-foreground">01</span>
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-background bg-accent text-[10px] font-bold text-accent-foreground">02</span>
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-background bg-secondary text-[10px] font-bold text-foreground">03</span>
                  </div>
                  <p className="font-mono-label text-[10px] uppercase leading-5 tracking-[.12em] text-muted-foreground">See the signal<br />choose your move</p>
                </div>
              </div>
            </div>
              )}

            <div className="appear appear-delay-2 w-full">
                  {(readOpen || supportOpen || imageDoorOpen || shieldOpen || advisorOpen || studyOpen || researchOpen || newsOpen || weatherOpen || labOpen || translatorOpen) && (
                    <button type="button" onClick={() => { setReadOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); setTalkOpen(true); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); }} data-testid="button-back-to-chat" className="mb-4 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.7} />
                      {T.nav_chat}
                    </button>
                  )}
                  {readOpen && (
              <form onSubmit={handleSubmit} className="luminous-panel rounded-[22px] p-2 sm:p-3">
                <div className="flex items-center gap-2 px-1.5 pb-1 pt-1.5">
                  <DabdoobImg alt="Dabdoob" className="h-8 w-8 rounded-full border border-primary/50 object-cover" />
                  <span className="font-bubble text-sm font-bold text-foreground">Dabdoob</span>
                </div>
                <div className="input-frame rounded-[16px] p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="lumen-prompt" className="font-mono-label text-[9px] uppercase tracking-[.2em] text-muted-foreground">Input / raw context</label>
                    <div className="flex items-center gap-2 text-[9px] uppercase tracking-[.12em] text-muted-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-primary" strokeWidth={1.6} />
                      <span className="hidden sm:inline">Lumen engine</span>
                      <span className="font-mono-label text-[9px] tracking-[.05em] text-muted-foreground/60">{prompt.length.toLocaleString()} / 50,000</span>
                    </div>
                  </div>
                                    <div className="mt-4 flex flex-nowrap gap-1.5" role="group" aria-label="Reading mode">
                    {(
                      [
                        { value: 'read', label: 'Read' },
                        { value: 'scam', label: 'Scam check' },
                        { value: 'conversation', label: 'Conversation' },
                      ] as { value: LumenMode; label: string }[]
                    ).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setMode(option.value)}
                        data-testid={`button-mode-${option.value}`}
                        aria-pressed={mode === option.value}
                        className={
                          mode === option.value
                            ? 'rounded-lg bg-primary px-2.5 py-1.5 text-[10.5px] font-bold text-primary-foreground transition-colors'
                            : 'rounded-lg border border-border/90 px-2.5 py-1.5 text-[10.5px] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground'
                        }
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                   
                  <textarea
                    id="lumen-prompt"
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    data-testid="input-lumen-prompt"
                    placeholder="Paste the unclear thing here."
                    className="mt-5 min-h-[160px] w-full resize-none bg-transparent text-[15px] leading-7 text-foreground outline-none placeholder:text-muted-foreground/55 sm:min-h-[190px] sm:text-[16px]"
                    maxLength={50000}
                  />
                  {imageData && (
                    <div className="appear mt-3 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/[.06] p-2.5">
                      <img src={imageData} alt="Attached reference" data-testid="img-attached-reference" className="h-12 w-12 rounded-lg border border-border object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground">{imageName || 'Attached image'}</p>
                        <p className="mt-1 font-mono-label text-[9px] uppercase tracking-[.1em] text-primary/75">Reference loaded</p>
                      </div>
                      <button type="button" onClick={removeImage} data-testid="button-remove-image" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Remove attached image">
                        <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                      </button>
                      <PrivacyBlurButton src={imageData} onApply={setImageData} language={language} />
                    </div>
                  )}
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <div className="flex items-center gap-2">
                      <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileChange} className="hidden" data-testid="input-image-file" />
                      <button type="button" onClick={() => fileInputRef.current?.click()} data-testid="button-attach-image" className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <ImagePlus className="h-4 w-4 text-accent transition-transform group-hover:-rotate-6" strokeWidth={1.7} />
                        <span className="hidden sm:inline">Attach image</span>
                      </button>
                                            {speechRecognitionAvailable && (
                        <button type="button" onClick={toggleListening} data-testid="button-voice-input" aria-pressed={isListening} className={isListening ? 'group flex items-center gap-2 rounded-lg bg-destructive/15 px-2 py-1.5 text-xs font-medium text-destructive transition-colors' : 'group flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'}>
                          <Mic className="h-4 w-4 text-accent" strokeWidth={1.7} />
                          <span className="hidden sm:inline">{isListening ? 'Listening...' : 'Speak'}</span>
                        </button>
                      )}
                      
                  </div>
                    <button type="submit" disabled={isAnalyzing || isImageProcessing} data-testid="button-analyze" className="group flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-primary px-4 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground shadow-[0_10px_25px_-15px_hsl(73_100%_62%/.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-wait disabled:opacity-65">
                      {isImageProcessing ? (
                        <>
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                          Preparing
                        </>
                      ) : isAnalyzing ? (
                        <>
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                          {T.image_reading}
                        </>
                      ) : (
                        <>
                          Read this
                          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
                        </>
                      )}
                    </button>
                </div>
                </div>
              </form>
                  )}
              <p className="mt-3 flex items-center gap-2 text-[10px] leading-5 text-muted-foreground/70">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.6} />
                Private by design. Lumen reads the context, not your mind.
              </p>
            </div>

            <div className="appear appear-delay-3 min-w-0 lg:col-start-2
              ">              {supportOpen && (
                  
      
                <div className="mb-3">
                  <SupportChat
                    messages={supportMessages}
                    input={supportInput}
                    onInputChange={setSupportInput}
                    onSend={() => void sendSupport()}
                    isSending={isSupporting}
                    error={supportError}
                    language={language}
                  />
                </div>
              )}
              
                          {talkOpen && (
                            <div className="luminous-panel mb-4 rounded-[18px] p-3" data-testid="container-door-options">
                              <button type="button" onClick={() => setOptionsOpen((open) => !open)} data-testid="button-toggle-options" aria-expanded={optionsOpen} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm font-semibold text-foreground transition-colors hover:bg-secondary">
                                <Plus className="h-4 w-4 text-primary" strokeWidth={1.7} />
                                Choose a service
                                <ChevronLeft className={`ml-auto h-4 w-4 text-muted-foreground transition-transform ${optionsOpen ? '-rotate-90' : 'rotate-180'}`} strokeWidth={1.7} />
                              </button>
                              {optionsOpen && (
                                <div className="mt-1 space-y-0.5">
                                  <button type="button" onClick={() => { playGreeting(); setReadOpen(true); setTalkOpen(false); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); }} data-testid="button-option-read" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <Eye className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_read}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setImageDoorOpen(true); setTalkOpen(false); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); }} data-testid="button-option-image" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <ScanEye className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_image}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setShieldOpen(true); setTalkOpen(false); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); }} data-testid="button-option-shield" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <ShieldAlert className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_shield}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setAdvisorOpen(true); setTalkOpen(false); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setStudyOpen(false); setResearchOpen(false); }} data-testid="button-option-advisor" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <Compass className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_advisor}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setStudyOpen(true); setTalkOpen(false); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setResearchOpen(false); }} data-testid="button-option-study" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <GraduationCap className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_study}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setResearchOpen(true); setTalkOpen(false); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); }} data-testid="button-option-research" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <Search className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_research}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setNewsOpen(true); setTalkOpen(false); setEarOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); }} data-testid="button-option-news" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <Newspaper className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_news}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setWeatherOpen(true); setTalkOpen(false); setEarOpen(false); setLabOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); setNewsOpen(false); }} data-testid="button-option-weather" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <CloudSun className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_weather}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setLabOpen(true); setTalkOpen(false); setEarOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); setNewsOpen(false); setWeatherOpen(false); }} data-testid="button-option-lab" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <FlaskConical className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_lab}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setTranslatorOpen(true); setTalkOpen(false); setEarOpen(false); setReadOpen(false); setOptionsOpen(false); setSupportOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); }} data-testid="button-option-translator" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <Languages className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_translator}
                                  </button>
                                  <button type="button" onClick={openEar} data-testid="button-option-ear" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <Ear className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_ear}
                                  </button>
                                  <button type="button" onClick={() => { playGreeting(); setSupportOpen(true); setTalkOpen(false); setEarOpen(false); setNewsOpen(false); setWeatherOpen(false); setLabOpen(false); setTranslatorOpen(false); setReadOpen(false); setOptionsOpen(false); setImageDoorOpen(false); setShieldOpen(false); setAdvisorOpen(false); setStudyOpen(false); setResearchOpen(false); }} data-testid="button-option-support" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
                                    <Heart className="h-[18px] w-[18px] text-primary" strokeWidth={1.7} />
                                    {T.nav_support}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                          {!datesOpen && !(Number((() => { try { return localStorage.getItem('lumenx_focus_until'); } catch { return null; } })() || 0) > Date.now()) && myDates.some((d) => { const n = daysUntilDate(d.date); return n >= 0 && n <= d.remindDays; }) && (
                <button type="button" onClick={() => openAnyDoor('dates')} data-testid="button-dates-reminder" className="mb-3 flex w-full items-center gap-3 rounded-2xl border border-primary/40 bg-primary/[.08] px-4 py-3 text-left shadow-[0_0_24px_rgba(46,178,126,.25)]" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'}>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 text-primary"><Bell className="h-4 w-4" strokeWidth={1.9} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-foreground">{T.dates_reminder}</span>
                    <span className="block truncate text-xs text-muted-foreground" dir="auto">{myDates.filter((d) => { const n = daysUntilDate(d.date); return n >= 0 && n <= d.remindDays; }).sort((a, b) => a.date.localeCompare(b.date)).map((d) => `${d.title} · ${countdownLabel(T, daysUntilDate(d.date))}`).join('  |  ')}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} />
                </button>
              )}
                          {talkOpen && (
                <div className="mb-3">
                  {activeProject && (
                    <div className="mb-3 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/[.06] px-3.5 py-2.5">
                      <Folder className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.8} />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground" dir="auto">{activeProject.title}</span>
                      <button type="button" onClick={() => { setActiveProjectId(null); clearTalkHistory(); }} aria-label="Leave this project" className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground">
                        <X className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    </div>
                  )}
                  <ChatPowers language={language} userTexts={talkMessages.filter((m) => m.role === 'user').map((m) => m.displayText || m.text)} />
                  <ChatTools language={language} onShortcut={(d) => { if (d === 'study') openDoorFromPanel('study'); else if (d === 'ear') openEar(); else openAnyDoor(d); }} />
                  <GeneralChat
                    messages={talkMessages}
                    input={talkInput}
                    onInputChange={setTalkInput}
                    onSend={() => void sendTalk()}
                    onSendExample={(text) => void sendTalk(text)}
                    onSendVoice={(text, audioUrl, lang, inCall) => void sendTalkVoice(text, audioUrl, lang, inCall)}
                    onSendFile={(text, name, content) => void sendTalkFile(text, name, content)}
                    onSendImage={(text, data) => void sendTalkImage(text, data)}
                    onSendVideo={(text, data) => void sendTalkVideo(text, data)}
                    onClearHistory={clearTalkHistory}
                    onRegenerate={() => void regenerateTalk()}
                    onEditMessage={editTalkMessage}
                    isSending={isTalking}
                    error={talkError}
                    language={language}
                  />
                </div>
              )}

                           {imageDoorOpen && (
                <div className="mb-3">
                  <ImageDoor
                    imageData={doorImageData}
                    imageName={doorImageName}
                    question={doorQuestion}
                    result={doorResult}
                    error={doorError}
                    isReading={isDoorReading}
                    isProcessing={isDoorImageProcessing}
                    onFileChange={handleDoorFileChange}
                    onQuestionChange={setDoorQuestion}
                    onAnalyze={() => void sendDoorImage()}
                    onBlurredImage={setDoorImageData}
                    language={language}
                  />
                </div>
              )}

                                 {shieldOpen && (
                <div className="mb-3">
                  <ShieldDoor
                    text={shieldText}
                    imageData={shieldImageData}
                    imageName={shieldImageName}
                    result={shieldResult}
                    error={shieldError}
                    isReading={isShieldReading}
                    isProcessing={isShieldImageProcessing}
                    onTextChange={setShieldText}
                    onFileChange={handleShieldFileChange}
                    onAnalyze={() => void sendShield()}
                    onBlurredImage={setShieldImageData}
                    language={language}
                  />
                </div>
              )}
              
                    {advisorOpen && (
                      <div className="mb-3">
                        <AdvisorDoor
                          situation={advisorSituation}
                          result={advisorResult}
                          error={advisorError}
                          isAdvising={isAdvising}
                          onSituationChange={setAdvisorSituation}
                          onAnalyze={() => void sendAdvisor()}
                          language={language}
                        />
                      </div>
                    )}
              

                                  {studyOpen && (
                      <div className="mb-3">
                        <StudyDoor
                          problem={studyProblem}
                          imageData={studyImageData}
                          imageName={studyImageName}
                          turns={studyTurns}
                          onFollowUp={(text) => void sendStudyFollowUp(text)}
                          error={studyError}
                          isSolving={isSolving}
                          isProcessing={isStudyImageProcessing}
                          onProblemChange={setStudyProblem}
                          onFileChange={handleStudyFileChange}
                          onAnalyze={() => void sendStudy()}
                          onBlurredImage={setStudyImageData}
                          language={language}
                        />
                      </div>
                    )}
                                  {earOpen && (
                      <div className="mb-3">
                        <EarDoor
                          audioData={earAudioData}
                          fileName={earFileName}
                          result={earResult}
                          error={earError}
                          isAnalyzing={isEarAnalyzing}
                          onFileChange={handleEarFileChange}
                          onAnalyze={() => void sendEar()}
                          language={language}
                        />
                      </div>
                    )}
                                  {newsOpen && (
                      <div className="mb-3">
                        <NewsDoor language={language} />
                      </div>
                    )}
                                  {weatherOpen && (
                      <div className="mb-3">
                        <WeatherDoor language={language} />
                      </div>
                    )}
                                  {labOpen && (
                      <div className="mb-3">
                        <LabDoor language={language} />
                      </div>
                    )}
                                  {translatorOpen && (
                      <div className="mb-3">
                        <TranslatorDoor language={language} />
                      </div>
                    )}
                                  {datesOpen && (
                      <div className="mb-3">
                        <DatesDoor language={language} onChange={setMyDates} onHome={closeAllDoors} onSettings={() => { closeAllDoors(); setPanelView('settings'); }} />
                      </div>
                    )}
                                  {sevenOpen && (
                      <div className="mb-3">
                        <SevenDoor language={language} />
                      </div>
                    )}
                                  {researchOpen && (
                      <div className="mb-3">
                        <ResearchDoor
                          question={researchQuestion}
                          result={researchResult}
                          error={researchError}
                          isResearching={isResearching}
                          onQuestionChange={setResearchQuestion}
                          onAnalyze={() => void sendResearch()}
                          language={language}
                        />
                      </div>
                    )}
              
              
                  {!talkOpen && (<>
                    {isAnalyzing && <LoadingState />}
              {!isAnalyzing && view === 'error' && <ErrorState message={errorMessage} onRetry={() => void submitAnalysis()} />}
                            {!isAnalyzing && view === 'result' && analysis && (
                <div className="space-y-3">
                  <AnalysisResult analysis={analysis} language={analysisLanguage} copied={copied} onCopy={copyReply} />
                  <div className="relative flex items-center gap-1 px-1" data-testid="container-answer-actions">
                    <button type="button" onClick={() => void copyReply()} data-testid="button-action-copy" aria-label="Copy reply" className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {copied ? <Check className="h-4 w-4 text-accent" strokeWidth={2.2} /> : <Copy className="h-4 w-4" strokeWidth={1.8} />}
                    </button>
                    <button type="button" onClick={() => setFeedback((current) => (current === 'up' ? null : 'up'))} data-testid="button-action-like" aria-label="Good answer" aria-pressed={feedback === 'up'} className={feedback === 'up' ? 'grid h-8 w-8 place-items-center rounded-lg bg-secondary text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring' : 'grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'}>
                      <ThumbsUp className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                    <button type="button" onClick={() => setFeedback((current) => (current === 'down' ? null : 'down'))} data-testid="button-action-dislike" aria-label="Bad answer" aria-pressed={feedback === 'down'} className={feedback === 'down' ? 'grid h-8 w-8 place-items-center rounded-lg bg-secondary text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring' : 'grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'}>
                      <ThumbsDown className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                    <button type="button" onClick={speakAnalysis} data-testid="button-action-listen" aria-label={isSpeaking ? T.stop : T.listen} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {isSpeaking ? <VolumeX className="h-4 w-4" strokeWidth={1.8} /> : <Volume2 className="h-4 w-4" strokeWidth={1.8} />}
                    </button>
                    <button type="button" onClick={() => void shareAnalysis()} data-testid="button-action-share" aria-label="Share this read" className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {shareCopied ? <Check className="h-4 w-4 text-accent" strokeWidth={2.2} /> : <Share2 className="h-4 w-4" strokeWidth={1.8} />}
                    </button>
                    <button type="button" onClick={() => setMenuOpen((open) => !open)} data-testid="button-results-menu" aria-haspopup="menu" aria-expanded={menuOpen} aria-label="More actions" className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <MoreHorizontal className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                    {menuOpen && (
                      <>
                        <button type="button" aria-hidden="true" tabIndex={-1} onClick={() => setMenuOpen(false)} className="fixed inset-0 z-10 cursor-default" />
                        <div className="absolute bottom-full right-0 z-20 mb-2 w-64 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-border bg-card p-2 shadow-2xl" role="menu">
                          <button type="button" role="menuitem" onClick={() => { setSupportOpen((open) => !open); setMenuOpen(false); }} data-testid="button-support-toggle" aria-pressed={supportOpen} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <Heart className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.7} />
                            Support
                          </button>
                          {view === 'result' && analysis && (
                            <>
                              <div className="my-1.5 h-px bg-border/70" />
                              <div className="flex items-center gap-1.5 px-1.5 py-1">
                                <button type="button" role="menuitem" onClick={() => { speakAnalysis(); setMenuOpen(false); }} data-testid="button-listen" className="inline-flex flex-1 items-center gap-2 rounded-lg bg-foreground px-3 py-2 text-[11px] font-bold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                  {isSpeaking ? <VolumeX className="h-3.5 w-3.5" strokeWidth={1.8} /> : <Volume2 className="h-3.5 w-3.5" strokeWidth={1.8} />}
                                  {isSpeaking ? 'Stop' : 'Listen'}
                                </button>
                                {(
                                  [
                                    { value: 'female', label: 'Female voice' },
                                    { value: 'male', label: 'Male voice' },
                                  ] as { value: 'female' | 'male'; label: string }[]
                                ).map((option) => (
                                  <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => setVoiceKind(option.value)}
                                    data-testid={`button-voice-${option.value}`}
                                    aria-pressed={voiceKind === option.value}
                                    className={
                                      voiceKind === option.value
                                        ? 'rounded-lg bg-primary px-2.5 py-2 text-[10px] font-bold text-primary-foreground transition-colors'
                                        : 'rounded-lg border border-border/90 px-2.5 py-2 text-[10px] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground'
                                    }
                                  >
                                    {option.label}
                                  </button>
                                ))}
                              </div>
                              <button type="button" role="menuitem" onClick={() => { void shareAnalysis(); setMenuOpen(false); }} data-testid="button-share-analysis" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                {shareCopied ? <Check className="h-4 w-4 shrink-0 text-accent" strokeWidth={2.2} /> : <Share2 className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />}
                                {shareCopied ? 'Copied to clipboard' : 'Share this read'}
                              </button>
                              <button type="button" role="menuitem" disabled={isDeepening || !lastInput} onClick={() => { setMenuOpen(false); void explainDeep(); }} data-testid="button-deep" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                                <ScrollText className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} />
                                {isDeepening ? 'Preparing...' : 'Detailed explanation'}
                              </button>
                              {analysis.reply && (
                                <>
                                  <div className="my-1.5 h-px bg-border/70" />
                                  <p className="flex items-center gap-2 px-3 pb-1 pt-1.5 font-mono-label text-[9px] uppercase tracking-[.18em] text-muted-foreground">
                                    <RefreshCw className="h-3.5 w-3.5 text-accent" strokeWidth={1.7} />
                                    Reply in another tone
                                  </p>
                                  <div className="flex flex-wrap gap-1.5 px-1.5 pb-1.5">
                                    {[
                                      { label: 'Warmer', instruction: 'warmer and friendlier' },
                                      { label: 'Firmer', instruction: 'firmer and more direct' },
                                      { label: 'Shorter', instruction: 'much shorter and to the point' },
                                      { label: 'Formal', instruction: 'formal and professional' },
                                    ].map((tone) => (
                                      <button
                                        key={tone.label}
                                        type="button"
                                        disabled={isRewriting}
                                        onClick={() => { setMenuOpen(false); void rewriteReply(tone.instruction); }}
                                        data-testid={`button-tone-${tone.label.toLowerCase()}`}
                                        className="rounded-lg border border-border/90 px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-wait disabled:opacity-60"
                                      >
                                        {tone.label}
                                      </button>
                                    ))}
                                    {isRewriting && <span className="flex items-center text-[11px] text-muted-foreground">Rewriting...</span>}
                                  </div>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                  <FollowUpChat
                    messages={chatMessages}
                    input={chatInput}
                    onInputChange={setChatInput}
                    onSend={() => void sendChat()}
                    isSending={isChatting}
                    error={chatError}
                    language={analysisLanguage}
                  />
                                    {(deepResult || isDeepening) && (
                    <div className="luminous-panel rounded-[18px] p-5 sm:p-6" data-testid="container-deep">
                    <div className="flex items-center gap-2 text-accent">
                      <ScrollText className="h-4 w-4" strokeWidth={1.7} />
                      <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Detailed explanation</h2>
                    </div>
                    {isDeepening && !deepResult && (
                      <p className="mt-4 flex items-center gap-2.5 text-sm text-muted-foreground" aria-live="polite">
                        <span className="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
                        Preparing...
                      </p>
                    )}
                    {deepResult && (
                      <div className="mt-4 space-y-5">
                        <p className="text-sm leading-6 text-foreground">{deepResult.overview}</p>
                        <div className="space-y-3">
                          {deepResult.points.map((point, index) => (
                            <div key={index} className="rounded-xl border border-border/70 bg-background/35 px-4 py-3.5">
                              <h3 className="text-sm font-semibold text-foreground">{point.title}</h3>
                              <p className="mt-1 text-sm leading-6 text-muted-foreground">{point.detail}</p>
                              {point.evidence && (
                                <blockquote className="mt-2 border-l-2 border-primary/50 pl-3 text-sm italic leading-6 text-foreground/85">“{point.evidence}”</blockquote>
                              )}
                            </div>
                          ))}
                        </div>
                        <div>
                          <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Sender tone and intent</h3>
                          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{deepResult.senderTone}</p>
                        </div>
                        {deepResult.hiddenMeanings.length > 0 && (
                          <div>
                            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Between the lines</h3>
                            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
                              {deepResult.hiddenMeanings.map((item, index) => (
                                <li key={index}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {deepResult.hardWords.length > 0 && (
                          <div>
                            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Hard words</h3>
                            <ul className="mt-1.5 space-y-1 text-sm leading-6 text-muted-foreground">
                              {deepResult.hardWords.map((item, index) => (
                                <li key={index}>
                                  <span className="font-semibold text-foreground">{item.word}</span> — {item.meaning}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {deepResult.ambiguities.length > 0 && (
                          <div>
                            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Could mean two things</h3>
                            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
                              {deepResult.ambiguities.map((item, index) => (
                                <li key={index}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  )}
                 
                </div>
              )}
                  </>)}
      
              
            </div>
          </section>

          <footer className="flex items-center justify-between border-t border-border/65 py-4 text-[9px] uppercase tracking-[.18em] text-muted-foreground/65">
            <span className="flex items-center gap-2"><Paperclip className="h-3 w-3" /> A clear read, one moment at a time</span>
            <span className="font-mono-label text-primary/80">L X / 01</span>
          </footer>
        </div>
      </div>
      {authOpen && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 sm:items-center sm:p-6" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-t-3xl border border-border/80 bg-[#101214] p-5 sm:rounded-3xl">
            <div className="flex items-start justify-between">
              <img src="/lumen-logo-clear.png" alt="LUMEN X" className="h-20 w-20" />
              <button type="button" onClick={() => setAuthOpen(false)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-border/80 text-muted-foreground"><X className="h-4 w-4" strokeWidth={1.8} /></button>
            </div>
            <h3 className="mt-3 text-lg font-semibold text-foreground">{authMode === 'in' ? T.auth_title_in : T.auth_title_up}</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{T.guest_note}</p>
            {(authProviders.facebook || authProviders.google) && (
              <div className="mt-4 space-y-2">
                {authProviders.facebook && (
                  <button type="button" onClick={() => signInOAuth('facebook')} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1877F2] px-3 text-sm font-medium text-white"><BrandIcon d={BRAND_PATHS['facebook']} className="h-4 w-4 text-white" />{T.continue_facebook}</button>
                )}
                {authProviders.google && (
                  <button type="button" onClick={() => signInOAuth('google')} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-3 text-sm font-medium text-[#1f1f1f]"><span className="text-base font-extrabold text-[#4285F4]">G</span>{T.continue_google}</button>
                )}
              </div>
            )}
            <form onSubmit={submitAuth} className="mt-4 space-y-2">
              <label className="block">
                <span className="text-xs text-muted-foreground">{T.email_label}</span>
                <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} autoComplete="email" className="mt-1 h-11 w-full rounded-xl border border-border/90 bg-background/50 px-3 text-sm text-foreground" />
              </label>
              <label className="block">
                <span className="text-xs text-muted-foreground">{T.password_label}</span>
                <input type="password" required minLength={6} value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} autoComplete={authMode === 'in' ? 'current-password' : 'new-password'} className="mt-1 h-11 w-full rounded-xl border border-border/90 bg-background/50 px-3 text-sm text-foreground" />
              </label>
              {authNote && <p className="text-xs leading-5 text-amber-300">{authNote}</p>}
              <button type="submit" disabled={authBusy} className="h-11 w-full rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">{authMode === 'in' ? T.sign_in : T.create_account}</button>
            </form>
            <div className="mt-3 flex items-center justify-between text-xs">
              <button type="button" onClick={() => { setAuthMode(authMode === 'in' ? 'up' : 'in'); setAuthNote(''); }} className="font-medium text-primary">{authMode === 'in' ? T.create_account : T.sign_in}</button>
              {authMode === 'in' && (<button type="button" onClick={() => { void forgotAuth(); }} className="text-muted-foreground">{T.forgot_password}</button>)}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function EmptyState() {
  return (
    <div className="luminous-panel rounded-[20px] p-5 sm:p-7" data-testid="status-empty">
      <div className="flex items-start gap-4">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/[.08] text-primary">
          <Lightbulb className="h-[18px] w-[18px]" strokeWidth={1.6} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-label text-[9px] uppercase tracking-[.2em] text-primary">Ready when you are</span>
            <span className="h-1 w-1 rounded-full bg-accent" />
          </div>
          <p className="mt-3 font-display text-[1.45rem] font-semibold leading-tight tracking-[-.04em] text-foreground">Bring the unclear thing.</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Lumen will separate the signal from the noise, then give you a clear next step.</p>
        </div>
      </div>
      <div className="mt-7 grid gap-2.5 sm:grid-cols-3">
        {["A message I don't understand", 'A screenshot with too much going on', 'A paragraph I need to answer'].map((item, index) => (
          <div key={item} data-testid={`text-example-${index + 1}`} className="rounded-xl border border-border/70 bg-background/35 px-3 py-3.5 text-xs leading-5 text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground">
            <span className="mb-3 block font-mono-label text-[9px] text-accent">0{index + 1}</span>
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="luminous-panel relative overflow-hidden rounded-[20px] p-5 sm:p-7" aria-live="polite" data-testid="status-analyzing">
      <div className="absolute left-0 top-0 h-px w-1/3 signal-line scan-line" aria-hidden="true" />
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl border border-primary/20 bg-primary/[.08] text-primary">
          <ScanEye className="h-[17px] w-[17px] pulse-soft" strokeWidth={1.7} />
        </div>
        <div>
          <p className="font-display text-xl font-semibold tracking-[-.03em] text-foreground">Lumen is looking closer</p>
          <p className="mt-1 font-mono-label text-[9px] uppercase tracking-[.14em] text-muted-foreground">Finding the useful thread...</p>
        </div>
      </div>
      <div className="mt-8 space-y-3.5" aria-hidden="true">
        <div className="h-2 w-[82%] animate-pulse rounded-full bg-muted" />
        <div className="h-2 w-[94%] animate-pulse rounded-full bg-muted" />
        <div className="h-2 w-[66%] animate-pulse rounded-full bg-muted" />
        <div className="mt-7 h-20 animate-pulse rounded-xl border border-border/60 bg-muted/50" />
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-[20px] border border-destructive/25 bg-destructive/[.06] p-5 sm:p-7" role="alert" data-testid="status-analysis-error">
      <div className="flex items-start gap-4">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-destructive/20 bg-destructive/10 text-destructive">
          <CircleAlert className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </div>
        <div>
          <p className="font-display text-[1.45rem] font-semibold leading-tight tracking-[-.04em] text-foreground">That read got interrupted.</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
          <button type="button" onClick={onRetry} data-testid="button-retry-analysis" className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.8} />
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

function AnalysisResult({
  analysis,
  language,
  copied,
  onCopy,
}: {
  analysis: LumenAnalysis;
  language: LumenLanguage;
  copied: boolean;
  onCopy: () => void;
}) {
  
      const [copiedOption, setCopiedOption] = useState<number | null>(null);

  const copyOption = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOption(index);
      window.setTimeout(() => setCopiedOption(null), 1800);
    } catch {
      setCopiedOption(null);
    }
  };
  return (
    <div className="space-y-3" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-language={language} data-testid="container-analysis-result">
      <article className="result-summary relative overflow-hidden rounded-[20px] border border-primary/25 p-5 sm:p-7">
        <div className="absolute right-5 top-5 h-14 w-14 rounded-full border border-primary/25" aria-hidden="true" />
        <div className="absolute right-8 top-8 h-8 w-8 rounded-full border border-accent/30" aria-hidden="true" />
        <div className="relative flex items-center justify-between gap-3">
          <span className="font-mono-label text-[9px] uppercase tracking-[.2em] text-primary">Lumen read / short version</span>
          <span className="flex items-center gap-2 font-mono-label text-[9px] uppercase tracking-[.14em] text-muted-foreground"><span className="status-dot h-1.5 w-1.5 rounded-full bg-primary" /> Clear</span>
        </div>
        <p className="relative mt-6 max-w-[620px] font-display text-[1.65rem] font-semibold leading-[1.15] tracking-[-.045em] text-foreground sm:text-[2rem]" data-testid="text-analysis-summary">{analysis.summary}</p>
      </article>
      {analysis.risk && (
        <article
          className={
            analysis.risk.level === 'high'
              ? 'rounded-[18px] border border-destructive/40 bg-destructive/[.08] p-5 sm:p-6'
              : analysis.risk.level === 'medium'
                ? 'rounded-[18px] border border-accent/40 bg-accent/[.08] p-5 sm:p-6'
                : 'rounded-[18px] border border-primary/30 bg-primary/[.06] p-5 sm:p-6'
          }
          data-testid="container-risk"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" strokeWidth={1.7} />
            <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">
              Scam risk / {analysis.risk.level}
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5" data-testid="list-risk-signals">
            {analysis.risk.signals.map((signal, index) => (
              <li key={`${signal}-${index}`} className="flex gap-3 text-sm leading-6 text-foreground">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70" />
                <span>{signal}</span>
              </li>
            ))}
          </ul>
        </article>
      )}
      
      <div className="grid gap-3 sm:grid-cols-2">
        <article className="luminous-panel rounded-[18px] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-accent">
            <Eye className="h-4 w-4" strokeWidth={1.7} />
            <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">What it means</h2>
          </div>
          <ul className="mt-5 space-y-3" data-testid="list-what-it-means">
            {analysis.whatItMeans.map((meaning, index) => (
              <li key={`${meaning}-${index}`} className="flex gap-3 text-sm leading-6 text-foreground">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>{meaning}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="luminous-panel rounded-[18px] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-accent">
            <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Your next move</h2>
          </div>
          <p className="mt-5 text-sm leading-6 text-foreground" data-testid="text-analysis-next-step">{analysis.nextStep}</p>
        </article>
      </div>

      <article className="rounded-[18px] border border-accent/25 bg-accent/[.07] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-accent">
            <MessageSquareText className="h-4 w-4" strokeWidth={1.7} />
            <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Words you can send</h2>
          </div>
          <span className="rounded-md border border-accent/30 bg-background/30 px-2.5 py-1.5 font-mono-label text-[9px] uppercase tracking-[.12em] text-accent" data-testid="text-reply-tone">{analysis.replyTone}</span>
        </div>
        <p className="mt-5 text-[15px] leading-7 text-foreground" data-testid="text-analysis-reply">{analysis.reply}</p>
        <button type="button" onClick={onCopy} data-testid="button-copy-reply" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-xs font-bold text-background transition-all hover:-translate-y-0.5 hover:bg-foreground/90 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {copied ? <Check className="h-3.5 w-3.5" strokeWidth={2.2} /> : <Clipboard className="h-3.5 w-3.5" strokeWidth={1.8} />}
          {copied ? 'Copied to clipboard' : 'Copy reply'}
        </button>
      </article>
            {analysis.replyOptions && analysis.replyOptions.length > 0 && (
        <article className="luminous-panel rounded-[18px] p-5 sm:p-6" data-testid="container-reply-options">
          <div className="flex items-center gap-2 text-accent">
            <MessageSquareText className="h-4 w-4" strokeWidth={1.7} />
            <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">More ways to say it</h2>
          </div>
          <div className="mt-5 space-y-3">
            {analysis.replyOptions.map((option, index) => (
              <div key={`${option.tone}-${index}`} className="rounded-xl border border-border/70 bg-background/35 px-4 py-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-label text-[9px] uppercase tracking-[.12em] text-accent">{option.tone}</span>
                  <button type="button" onClick={() => void copyOption(option.text, index)} data-testid={`button-copy-option-${index}`} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {copiedOption === index ? <Check className="h-3 w-3" strokeWidth={2.2} /> : <Clipboard className="h-3 w-3" strokeWidth={1.8} />}
                    {copiedOption === index ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="mt-2.5 text-sm leading-6 text-foreground">{option.text}</p>
              </div>
            ))}
          </div>
        </article>
      )}
      <QuickActions language={language} text={[analysis.summary, ...analysis.whatItMeans, analysis.nextStep, analysis.reply].join('\n')} />
    </div>
  );
}
function HistoryPanel({
  history,
  onRestore,
  onDelete,
}: {
  history: SavedRead[];
  onRestore: (entry: SavedRead) => void;
  onDelete: (id: number) => void;
}) {
  return (
    <article className="luminous-panel rounded-[20px] p-5 sm:p-7" data-testid="container-history">
      <div className="flex items-center gap-2 text-accent">
        <History className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">My past reads</h2>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">Saved on this device only. Tap one to reopen it.</p>
      <div className="mt-4 space-y-2">
        {history.map((entry) => (
          <div key={entry.id} className="group flex items-center gap-2 rounded-xl border border-border/70 bg-background/35 px-3.5 py-3 transition-colors hover:border-primary/30">
            <button type="button" onClick={() => onRestore(entry)} data-testid={`button-history-${entry.id}`} className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="block truncate text-sm font-medium text-foreground">{entry.analysis.summary}</span>
              <span className="mt-0.5 block font-mono-label text-[9px] uppercase tracking-[.1em] text-muted-foreground">
                {new Date(entry.at).toLocaleDateString()} / {entry.mode} / {entry.language}
              </span>
            </button>
            <button type="button" onClick={() => onDelete(entry.id)} data-testid={`button-history-delete-${entry.id}`} aria-label="Delete this saved read" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <X className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>
        ))}
      </div>
    </article>
  );
}

function FollowUpChat({
  messages,
  input,
  onInputChange,
  onSend,
  isSending,
  error,
  language,
}: {
  messages: LumenChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  isSending: boolean;
  error: string;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  const handleChatSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSend();
  };

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-follow-up-chat">
      <div className="flex items-center gap-2 text-accent">
        <MessageSquareText className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Follow-up</h2>
      </div>
      <p dir="ltr" className="mt-3 text-left text-sm leading-6 text-muted-foreground">Ask a follow-up about this read — Lumen remembers the message and the analysis.</p>

      {messages.length > 0 && (
        <div className="mt-5 space-y-2.5" data-testid="list-chat-messages">
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={
                message.role === 'user'
                  ? 'rounded-xl border border-primary/20 bg-primary/[.07] px-3.5 py-3 text-sm leading-6 text-foreground'
                  : 'rounded-xl border border-border/70 bg-background/35 px-3.5 py-3 text-sm leading-6 text-foreground'
              }
            >
              <span className="mb-1.5 block font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">
                {message.role === 'user' ? T.you : T.lumen}
              </span>
              <span className="whitespace-pre-wrap" dir="auto">{message.text}</span>
            </div>
          ))}
          {isSending && (
            <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-background/35 px-3.5 py-3 text-sm text-muted-foreground" aria-live="polite">
              <span className="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
              {T.thinking}
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-chat-error">{error}</p>
      )}

      <form onSubmit={handleChatSubmit} className="sticky bottom-3 z-20 mt-5 flex items-center gap-2 rounded-2xl border border-border/80 bg-[#101210]/95 p-2 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85)] backdrop-blur">
        <input
          type="text"
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          data-testid="input-chat-message" dir="ltr"
          placeholder={T.followup_ph}
          maxLength={4000}
          className="h-11 min-w-0 flex-1 rounded-lg border border-border/90 bg-background/40 px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
        />
        <button type="submit" disabled={isSending || !input.trim()} data-testid="button-send-chat" aria-label="Send follow-up question" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
          <Send className="h-4 w-4" strokeWidth={1.9} />
        </button>
      </form>
    </article>
  );
}
const SUPPORT_INTRO: Partial<Record<LumenLanguage, string>> = {
  it: 'Uno spazio tranquillo per parlare di ciò che hai in mente. Sono un compagno di supporto dentro questa app: ti ascolto, ti aiuto a organizzare i pensieri, a separare i fatti dalle paure e a ritrovare il tuo equilibrio. Non sono un medico né un terapeuta — non faccio diagnosi né cure. Se ciò che porti ti sembra pesante o duraturo, un vero professionista è la porta giusta.',
  nl: 'Een rustige ruimte om te praten over wat je bezighoudt. Ik ben een ondersteunende metgezel in deze app: ik luister, help je je gedachten te ordenen, feiten van angsten te scheiden en je evenwicht terug te vinden. Ik ben geen arts of therapeut — ik stel geen diagnoses en behandel niet. Als wat je draagt zwaar of blijvend voelt, is een echte professional de juiste deur.',
  pl: 'Spokojna przestrzeń, aby porozmawiać o tym, co masz na myśli. Jestem towarzyszem wsparcia w tej aplikacji: słucham, pomagam ci uporządkować myśli, oddzielić fakty od lęków i odzyskać równowagę. Nie jestem lekarzem ani terapeutą — nie stawiam diagnoz ani nie leczę. Jeśli to, co niesiesz, wydaje się ciężkie lub trwałe, właściwymi drzwiami jest prawdziwy specjalista.',
  uk: 'Спокійний простір, щоб поговорити про те, що в тебе на душі. Я — супутник підтримки в цьому застосунку: я слухаю, допомагаю впорядкувати думки, відокремити факти від страхів і знову знайти рівновагу. Я не лікар і не терапевт — я не ставлю діагнози і не лікую. Якщо те, що ти несеш, здається важким або тривалим, правильна двері — справжній фахівець.',
  hi: 'अपने मन की बात करने के लिए एक शांत जगह। मैं इस ऐप के अंदर एक समर्थन साथी हूँ: मैं सुनता हूँ, आपके विचारों को व्यवस्थित करने, तथ्यों को डर से अलग करने और फिर से अपना संतुलन पाने में मदद करता हूँ। मैं डॉक्टर या चिकित्सक नहीं हूँ — मैं निदान या उपचार नहीं करता। यदि जो बोझ आप उठा रहे हैं वह भारी या स्थायी लगे, तो एक वास्तविक पेशेवर ही सही दरवाज़ा है।',
  ur: 'اپنے ذہن کی بات کرنے کے لیے ایک پرسکون جگہ۔ میں اس ایپ کے اندر ایک معاون ساتھی ہوں: میں سنتا ہوں، آپ کے خیالات کو منظم کرنے، حقائق کو خوف سے الگ کرنے اور دوبارہ اپنا توازن پانے میں مدد کرتا ہوں۔ میں ڈاکٹر یا معالج نہیں ہوں — میں تشخیص یا علاج نہیں کرتا۔ اگر جو بوجھ آپ اٹھا رہے ہیں وہ بھاری یا دیرپا لگے، تو ایک حقیقی پیشہ ور ہی درست دروازہ ہے۔',
  bn: 'আপনার মনের কথা বলার জন্য একটি শান্ত জায়গা। আমি এই অ্যাপের ভিতরে একজন সমর্থন সঙ্গী: আমি শুনি, আপনার চিন্তাভাবনা গুছিয়ে নিতে, ভয় থেকে তথ্য আলাদা করতে এবং আবার আপনার ভারসাম্য খুঁজে পেতে সাহায্য করি। আমি ডাক্তার বা থেরাপিস্ট নই — আমি রোগ নির্ণয় বা চিকিৎসা করি না। আপনি যা বহন করছেন তা যদি ভারী বা দীর্ঘস্থায়ী মনে হয়, একজন প্রকৃত পেশাদারই সঠিক দরজা।',
  id: 'Ruang yang tenang untuk membicarakan apa yang ada di pikiran Anda. Saya adalah pendamping dukungan di dalam aplikasi ini: saya mendengarkan, membantu Anda menata pikiran, memisahkan fakta dari ketakutan, dan menemukan kembali keseimbangan Anda. Saya bukan dokter atau terapis — saya tidak mendiagnosis atau mengobati. Jika apa yang Anda pikul terasa berat atau menetap, seorang profesional sungguhan adalah pintu yang tepat.',
  fa: 'فضایی آرام برای صحبت درباره آنچه در ذهن شماست. من یک همراه پشتیبان درون این برنامه‌ام: گوش می‌دهم، کمکتان می‌کنم افکارتان را مرتب کنید، واقعیت‌ها را از ترس‌ها جدا کنید و تعادلتان را دوباره پیدا کنید. من پزشک یا درمانگر نیستم — تشخیص نمی‌دهم و درمان نمی‌کنم. اگر آنچه حمل می‌کنید سنگین یا ماندگار به نظر می‌رسد، یک متخصص واقعی در درست است.',
  he: 'מרחב רגוע לדבר על מה שמעסיק אותך. אני בן לוויה לתמיכה בתוך האפליקציה הזו: אני מקשיב, עוזר לך לארגן את המחשבות, להפריד עובדות מפחדים ולמצוא שוב את האיזון שלך. אני לא רופא ולא מטפל — אני לא מאבחן ולא מטפל. אם מה שאתה נושא מרגיש כבד או מתמשך, איש מקצוע אמיתי הוא הדלת הנכונה.',
  sv: 'Ett lugnt utrymme för att prata om det du har på hjärtat. Jag är en stödjande följeslagare i den här appen: jag lyssnar, hjälper dig att organisera dina tankar, skilja fakta från rädslor och hitta din balans igen. Jag är ingen läkare eller terapeut — jag ställer inga diagnoser och behandlar inte. Om det du bär känns tungt eller varaktigt är en riktig professionell den rätta dörren.',
  el: 'Ένας ήρεμος χώρος για να μιλήσεις για ό,τι έχεις στο μυαλό σου. Είμαι ένας σύντροφος υποστήριξης μέσα σε αυτή την εφαρμογή: ακούω, σε βοηθώ να οργανώσεις τις σκέψεις σου, να ξεχωρίσεις τα γεγονότα από τους φόβους και να βρεις ξανά την ισορροπία σου. Δεν είμαι γιατρός ούτε θεραπευτής — δεν κάνω διαγνώσεις ούτε θεραπείες. Αν αυτό που κουβαλάς φαίνεται βαρύ ή διαρκές, ένας πραγματικός επαγγελματίας είναι η σωστή πόρτα.',
  cs: 'Klidný prostor, kde si můžeš promluvit o tom, co máš na mysli. Jsem podpůrný společník v této aplikaci: naslouchám, pomáhám ti uspořádat myšlenky, oddělit fakta od strachů a znovu najít rovnováhu. Nejsem lékař ani terapeut — nestanovuji diagnózy ani neléčím. Pokud to, co neseš, působí těžce nebo trvale, je správnými dveřmi skutečný odborník.',

  ro: 'Un spațiu calm pentru a vorbi despre ce ai pe suflet. Sunt un companion de sprijin în această aplicație: ascult, te ajut să-ți organizezi gândurile, să separi faptele de temeri și să-ți regăsești echilibrul. Nu sunt medic sau terapeut — nu pun diagnostice și nu tratez. Dacă ceea ce porți pare greu sau de durată, un profesionist adevărat este ușa potrivită.',
  hu: 'Nyugodt tér, ahol beszélhetsz arról, ami a fejedben jár. Támogató társ vagyok ebben az alkalmazásban: meghallgatlak, segítek rendszerezni a gondolataidat, elválasztani a tényeket a félelmektől és újra megtalálni az egyensúlyodat. Nem vagyok orvos vagy terapeuta — nem állítok fel diagnózist és nem kezelek. Ha az, amit cipelsz, nehéznek vagy tartósnak tűnik, egy valódi szakember a helyes ajtó.',
  th: 'พื้นที่สงบสำหรับพูดคุยเกี่ยวกับสิ่งที่อยู่ในใจของคุณ ฉันเป็นเพื่อนคู่คิดด้านการสนับสนุนในแอปนี้: ฉันรับฟัง ช่วยคุณจัดระเบียบความคิด แยกข้อเท็จจริงออกจากความกลัว และค้นหาความสมดุลของคุณอีกครั้ง ฉันไม่ใช่แพทย์หรือนักบำบัด — ฉันไม่วินิจฉัยหรือรักษา หากสิ่งที่คุณแบกรับรู้สึกหนักหรือยืดเยื้อ ผู้เชี่ยวชาญตัวจริงคือประตูที่ถูกต้อง',
  az: 'Ağlınızda olanlar haqqında danışmaq üçün sakit bir məkan. Mən bu tətbiqdə dəstək yoldaşıyam: dinləyirəm, düşüncələrinizi qaydaya salmağa, faktları qorxulardan ayırmağa və tarazlığınızı yenidən tapmağa kömək edirəm. Mən həkim və ya terapevt deyiləm — diaqnoz qoymuram və müalicə etmirəm. Daşıdığınız şey ağır və ya davamlı görünürsə, əsl peşəkar düzgün qapıdır.',
  ms: 'Ruang yang tenang untuk membicarakan apa yang ada dalam fikiran anda. Saya adalah pendamping sokongan di dalam aplikasi ini: saya mendengar, membantu anda menyusun fikiran, memisahkan fakta daripada ketakutan, dan mencari semula keseimbangan anda. Saya bukan doktor atau ahli terapi — saya tidak mendiagnosis atau merawat. Jika apa yang anda tanggung terasa berat atau berpanjangan, seorang profesional sebenar adalah pintu yang tepat.',
  sw: 'Nafasi tulivu ya kuzungumza juu ya kilicho akilini mwako. Mimi ni mwenza wa msaada ndani ya programu hii: ninasikiliza, ninakusaidia kupanga mawazo yako, kutenganisha ukweli na hofu, na kupata usawa wako tena. Mimi si daktari wala mtaalamu wa tiba — sitambui wala sitibu. Ikiwa unachobeba kinaonekana kizito au cha kudumu, mtaalamu halisi ndiye mlango sahihi.',
  am: 'በአእምሮዎ ውስጥ ስላለው ነገር ለመነጋገር ጸጥ ያለ ቦታ። እኔ በዚህ መተግበሪያ ውስጥ የድጋፍ ጓደኛ ነኝ፡ እሰማለሁ፣ ሀሳቦችዎን ለማደራጀት፣ እውነታዎችን ከፍርሃት ለመለየት እና ሚዛንዎን እንደገና ለማግኘት እረዳለሁ። እኔ ሐኪም ወይም ቴራፒስት አይደለሁም — አይመረምርምም አልፈውስምም። የሚሸከሙት ነገር ከባድ ወይም ዘላቂ ሆኖ ከተሰማ፣ እውነተኛ ባለሙያ ትክክለኛው በር ነው።',
  no: 'Et rolig rom for å snakke om det du har på hjertet. Jeg er en støttende følgesvenn i denne appen: jeg lytter, hjelper deg å organisere tankene dine, skille fakta fra frykt og finne balansen din igjen. Jeg er ingen lege eller terapeut — jeg stiller ingen diagnoser og behandler ikke. Hvis det du bærer føles tungt eller varig, er en ekte profesjonell den rette døren.',
  da: 'Et roligt rum til at tale om det, du har på sinde. Jeg er en støttende ledsager i denne app: jeg lytter, hjælper dig med at organisere dine tanker, adskille fakta fra frygt og finde din balance igen. Jeg er ikke læge eller terapeut — jeg diagnosticerer eller behandler ikke. Hvis det, du bærer, føles tungt eller vedvarende, er en rigtig professionel den rigtige dør.',
  fi: 'Rauhallinen tila puhua siitä, mitä sinulla on mielessäsi. Olen tukena oleva kumppani tässä sovelluksessa: kuuntelen, autan sinua järjestämään ajatuksesi, erottamaan tosiasiat peloista ja löytämään tasapainosi uudelleen. En ole lääkäri tai terapeutti — en tee diagnooseja enkä hoida. Jos kantamasi tuntuu raskaalta tai pysyvältä, oikea ovi on todellinen ammattilainen.',
  sk: 'Pokojný priestor, kde si môžeš prehovoriť o tom, čo máš na mysli. Som podporný spoločník v tejto aplikácii: počúvam, pomáham ti usporiadať myšlienky, oddeliť fakty od strachov a znovu nájsť rovnováhu. Nie som lekár ani terapeut — nestanovujem diagnózy ani neliečim. Ak to, čo nesieš, pôsobí ťažko alebo trvalo, správnymi dverami je skutočný odborník.',
  hr: 'Miran prostor za razgovor o onome što ti je na umu. Ja sam suputnik podrške u ovoj aplikaciji: slušam, pomažem ti organizirati misli, odvojiti činjenice od strahova i ponovno pronaći ravnotežu. Nisam liječnik ni terapeut — ne postavljam dijagnoze niti liječim. Ako se ono što nosiš čini teškim ili trajnim, pravi stručnjak su prava vrata.',
  sr: 'Миран простор за разговор о ономе што ти је на уму. Ја сам сапутник подршке у овој апликацији: слушам, помажем ти да организујеш мисли, одвојиш чињенице од страхова и поново пронађеш равнотежу. Нисам лекар ни терапеут — не постављам дијагнозе нити лечим. Ако се оно што носиш чини тешким или трајним, прави стручњак су права врата.',

  bg: 'Спокойно пространство, където да говориш за това, което ти е на ума. Аз съм спътник за подкрепа в това приложение: слушам, помагам ти да подредиш мислите си, да отделиш фактите от страховете и отново да намериш равновесието си. Не съм лекар или терапевт — не поставям диагнози и не лекувам. Ако това, което носиш, изглежда тежко или трайно, истинският специалист е правилната врата.',
  lt: 'Rami erdvė pasikalbėti apie tai, kas tau rūpi. Esu palaikymo palydovas šioje programėlėje: klausausi, padedu tau sutvarkyti mintis, atskirti faktus nuo baimių ir vėl rasti pusiausvyrą. Nesu gydytojas ar terapeutas — nenustatau diagnozių ir negydau. Jei tai, ką neši, atrodo sunku ar ilgalaikis, tikras specialistas yra teisingos durys.',
  ka: 'მშვიდი სივრცე იმაზე სასაუბროდ, რაც გულში გაქვთ. მე ამ აპლიკაციაში მხარდაჭერის თანამგზავრი ვარ: ვუსმენ, გეხმარებით აზრების დალაგებაში, ფაქტების შიშებისგან გამიჯვნასა და წონასწორობის ხელახლა პოვნაში. მე არ ვარ ექიმი ან თერაპევტი — დიაგნოზს არ ვსვამ და არ ვმკურნალობ. თუ ის, რასაც ატარებთ, მძიმე ან ხანგრძლივი გეჩვენებათ, ნამდვილი პროფესიონალი სწორი კარია.',
  hy: 'Հանգիստ տարածք՝ խոսելու այն մասին, ինչ ունեք ձեր մտքում։ Ես այս հավելվածում աջակցության ուղեկից եմ՝ լսում եմ, օգնում եմ կազմակերպել ձեր մտքերը, առանձնացնել փաստերը վախերից և կրկին գտնել ձեր հավասարակշռությունը։ Ես բժիշկ կամ թերապևտ չեմ՝ չեմ ախտորոշում և չեմ բուժում։ Եթե այն, ինչ կրում եք, ծանր կամ տևական է թվում, իսկական մասնագետն է ճիշտ դուռը։',
  uz: 'Aqlingizdagi narsalar haqida gaplashish uchun tinch makon. Men ushbu ilovada qo\'llab-quvvatlash hamrohiman: tinglayman, fikrlaringizni tartibga solishga, faktlarni qo\'rquvlardan ajratishga va muvozanatingizni qayta topishga yordam beraman. Men shifokor yoki terapevt emasman — tashxis qo\'ymayman va davolamayman. Ko\'tarib yurganingiz og\'ir yoki uzoq davom etadigan bo\'lib tuyulsa, haqiqiy mutaxassis to\'g\'ri eshikdir.',
  kk: 'Ойыңыздағы нәрсе туралы сөйлесуге арналған тыныш кеңістік. Мен осы қолданбадағы қолдау серігімін: тыңдаймын, ойларыңызды реттеуге, фактілерді қорқыныштардан бөлуге және тепе-теңдігіңізді қайта табуға көмектесемін. Мен дәрігер де, терапевт те емеспін — диагноз қоймаймын және емдемеймін. Көтеріп жүргеніңіз ауыр немесе ұзақ болып көрінсе, нағыз маман — дұрыс есік.',
  ta: 'உங்கள் மனதில் உள்ளதைப் பற்றி பேசுவதற்கான அமைதியான இடம். நான் இந்த ஆப்ஸில் உள்ள ஆதரவு துணை: நான் கேட்கிறேன், உங்கள் எண்ணங்களை ஒழுங்கமைக்க, உண்மைகளை பயங்களிலிருந்து பிரிக்க மற்றும் உங்கள் சமநிலையை மீண்டும் கண்டுபிடிக்க உதவுகிறேன். நான் மருத்துவர் அல்லது சிகிச்சையாளர் அல்ல — நான் நோயறிதல் அல்லது சிகிச்சை செய்வதில்லை. நீங்கள் சுமப்பது கனமாகவோ அல்லது நீடித்ததாகவோ உணர்ந்தால், உண்மையான நிபுணர் சரியான கதவு.',
  te: 'మీ మనసులో ఉన్నదాని గురించి మాట్లాడటానికి ప్రశాంతమైన స్థలం. నేను ఈ యాప్‌లో మద్దతు సహచరుడిని: నేను వింటాను, మీ ఆలోచనలను నిర్వహించడానికి, వాస్తవాలను భయాల నుండి వేరు చేయడానికి మరియు మీ సమతుల్యతను మళ్లీ కనుగొనడానికి సహాయం చేస్తాను. నేను వైద్యుడిని లేదా చికిత్సకుడిని కాదు — నేను నిర్ధారణ చేయను లేదా చికిత్స చేయను. మీరు మోస్తున్నది భారంగా లేదా శాశ్వతంగా అనిపిస్తే, నిజమైన నిపుణుడు సరైన ద్వారం.',
  ml: 'നിങ്ങളുടെ മനസ്സിലുള്ളതിനെക്കുറിച്ച് സംസാരിക്കാനുള്ള ശാന്തമായ ഇടം. ഞാൻ ഈ ആപ്പിനുള്ളിലെ ഒരു പിന്തുണാ കൂട്ടാളിയാണ്: ഞാൻ കേൾക്കുന്നു, നിങ്ങളുടെ ചിന്തകൾ ക്രമീകരിക്കാനും വസ്തുതകളെ ഭയങ്ങളിൽ നിന്ന് വേർതിരിക്കാനും നിങ്ങളുടെ സന്തുലിതാവസ്ഥ വീണ്ടും കണ്ടെത്താനും സഹായിക്കുന്നു. ഞാൻ ഒരു ഡോക്ടറോ തെറാപ്പിസ്റ്റോ അല്ല — ഞാൻ രോഗനിർണയം നടത്തുകയോ ചികിത്സിക്കുകയോ ചെയ്യുന്നില്ല. നിങ്ങൾ ചുമക്കുന്നത് ഭാരമുള്ളതോ നീണ്ടുനിൽക്കുന്നതോ ആയി തോന്നുന്നുവെങ്കിൽ, ഒരു യഥാർത്ഥ പ്രൊഫഷണലാണ് ശരിയായ വാതിൽ.',
  km: 'ទីកន្លែងស្ងប់ស្ងាត់ដើម្បីនិយាយអំពីអ្វីដែលនៅក្នុងចិត្តរបស់អ្នក។ ខ្ញុំជាដៃគូគាំទ្រនៅក្នុងកម្មវិធីនេះ៖ ខ្ញុំស្តាប់ ជួយអ្នករៀបចំគំនិតរបស់អ្នក បំបែកការពិតពីការភ័យខ្លាច និងស្វែងរកតុល្យភាពរបស់អ្នកម្តងទៀត។ ខ្ញុំមិនមែនជាវេជ្ជបណ្ឌិត ឬអ្នកព្យាបាលទេ — ខ្ញុំមិនធ្វើរោគវិនិច្ឆ័យ ឬព្យាបាលទេ។ ប្រសិនបើអ្វីដែលអ្នកកំពុងផ្ទុកមានអារម្មណ៍ថាធ្ងន់ ឬយូរអង្វែង អ្នកជំនាញពិតប្រាកដគឺជាទ្វារត្រឹមត្រូវ។',
  my: 'သင့်စိတ်ထဲမှာ ရှိတာကို ပြောဖို့ အေးချမ်းတဲ့ နေရာတစ်ခု။ ကျွန်ုပ်သည် ဤအက်ပ်အတွင်းရှိ ပံ့ပိုးမှု အဖော်တစ်ဦးဖြစ်သည်- ကျွန်ုပ် နားထောင်ပါသည်၊ သင့်အတွေးများကို စနစ်တကျ စီစဉ်ရန်၊ အချက်အလက်များကို ကြောက်ရွံ့မှုများနှင့် ခွဲခြားရန်၊ သင့်ဟန်ချက်ကို ပြန်လည်ရှာဖွေရန် ကူညီပါသည်။ ကျွန်ုပ်သည် ဆရာဝန် သို့မဟုတ် ကုထုံးပညာရှင် မဟုတ်ပါ — ကျွန်ုပ် ရောဂါရှာဖွေခြင်း သို့မဟုတ် ကုသခြင်း မပြုလုပ်ပါ။ သင် သယ်ဆောင်နေသောအရာသည် လေးလံသော သို့မဟုတ် ကြာရှည်ခံသည်ဟု ခံစားရပါက၊ စစ်မှန်သော ပညာရှင်တစ်ဦးသည် မှန်ကန်သော တံခါးဖြစ်သည်။',

  ar: 'هذه مساحة هادئة للكلام على ما بداخلك. أنا مساعد دعم داخل التطبيق: أسمعك، وأساعدك ترتب أفكارك وتفرق بين الحقائق والمخاوف، وترجع لتوازنك. أنا لست طبيباً ولا معالجاً، ولا أشخّص ولا أعالج — وإذا كان ما تمر به ثقيلاً أو مستمراً، فالمختص الحقيقي هو الباب الصحيح.',
  en: 'A calm space to talk through what is on your mind. I am a support companion inside this app: I listen, help you organize your thoughts, separate facts from fears, and find your balance again. I am not a doctor or a therapist — I do not diagnose or treat. If what you are carrying feels heavy or lasting, a real professional is the right door.',
  tr: 'Zihnindekileri konuşmak için sakin bir alan. Ben bu uygulamanın içindeki bir destek arkadaşıyım: seni dinlerim, düşüncelerini düzenlemene, gerçekleri korkulardan ayırmana ve dengeni yeniden bulmana yardım ederim. Doktor ya da terapist değilim; tanı koymam, tedavi önermem. Taşıdığın şey ağır ya da kalıcı geliyorsa, doğru kapı gerçek bir uzmandır.',
  de: 'Ein ruhiger Raum, um auszusprechen, was dich beschäftigt. Ich bin ein Begleiter zur Unterstützung in dieser App: Ich höre zu, helfe dir, deine Gedanken zu ordnen, Fakten von Ängsten zu trennen und dein Gleichgewicht wiederzufinden. Ich bin kein Arzt und kein Therapeut — ich stelle keine Diagnosen und behandle nicht. Wenn das, was du trägst, schwer oder anhaltend ist, ist ein echter Fachmann die richtige Tür.',
  pt: 'Um espaço calmo para falar do que vai na sua mente. Sou um companheiro de apoio dentro desta aplicação: ouço-o, ajudo-o a organizar os pensamentos, a separar factos de medos e a reencontrar o equilíbrio. Não sou médico nem terapeuta — não faço diagnósticos nem tratamentos. Se o que carrega parecer pesado ou duradouro, um profissional a sério é a porta certa.',
  ru: 'Спокойное пространство, чтобы поговорить о том, что у вас на душе. Я — помощник поддержки внутри этого приложения: я слушаю, помогаю упорядочить мысли, отделить факты от страхов и снова найти равновесие. Я не врач и не терапевт — я не ставлю диагнозы и не лечу. Если то, что вы несёте, кажется тяжёлым или длительным, правильная дверь — настоящий специалист.',
  es: 'Un espacio tranquilo para hablar de lo que tienes en mente. Soy un compañero de apoyo dentro de esta aplicación: te escucho, te ayudo a organizar tus pensamientos, a separar los hechos de los miedos y a recuperar tu equilibrio. No soy médico ni terapeuta: no diagnostico ni trato. Si lo que llevas te parece pesado o duradero, la puerta correcta es un profesional de verdad.',
  fr: "Un espace calme pour parler de ce qui vous préoccupe. Je suis un compagnon de soutien dans cette application : je vous écoute, je vous aide à organiser vos pensées, à séparer les faits des peurs et à retrouver votre équilibre. Je ne suis ni médecin ni thérapeute — je ne diagnostique ni ne traite. Si ce que vous portez semble lourd ou durable, un vrai professionnel est la bonne porte.",
  zh: '一个可以平静谈谈心事的空间。我是这个应用里的支持伙伴：我倾听你，帮助你整理思绪，把事实和恐惧分开，重新找回平衡。我不是医生，也不是治疗师——我不做诊断，也不提供治疗。如果你背负的东西让你觉得沉重或持续很久，真正的专业人士才是正确的门。',
  ko: '마음에 있는 이야기를 차분히 나눌 수 있는 공간입니다. 저는 이 앱 안의 지원 동반자입니다: 당신의 이야기를 듣고, 생각을 정리하고, 사실과 두려움을 구분하고, 다시 균형을 찾도록 돕습니다. 저는 의사도 치료사도 아닙니다 — 진단하거나 치료하지 않습니다. 짊어진 것이 무겁거나 오래 지속된다고 느껴진다면, 진짜 전문가가 올바른 문입니다.',
  ja: '心にあることを落ち着いて話せる場所です。私はこのアプリ内のサポートパートナーです：あなたの話を聞き、考えを整理し、事実と不安を分け、バランスを取り戻すお手伝いをします。私は医師でもセラピストでもありません——診断も治療もしません。抱えているものが重く、長く続くと感じるなら、本当の専門家が正しい扉です。',
  vi: 'Một không gian yên tĩnh để nói về những điều trong lòng bạn. Tôi là người bạn đồng hành hỗ trợ trong ứng dụng này: tôi lắng nghe, giúp bạn sắp xếp suy nghĩ, tách sự thật khỏi nỗi sợ và tìm lại sự cân bằng. Tôi không phải bác sĩ hay nhà trị liệu — tôi không chẩn đoán hay điều trị. Nếu điều bạn đang mang cảm thấy nặng nề hoặc kéo dài, một chuyên gia thật sự là cánh cửa đúng.',
  dz: 'بلاصة هادئة باش تحكي على اللي في قلبك. أنا مساعد دعم داخل هاذ التطبيق: نسمعك، ونعاونك ترتب أفكارك وتفرق بين الحقائق والمخاوف، وترجع لتوازنك. أنا ماشي طبيب وماشي معالج، ما نشخص ما نعالج — وإذا كان اللي راك هازو ثقيل ولا طول، المختص الحقيقي هو الباب الصحيح.',
};


// ---- Your Quick Actions: call / email / copy / open / directions, on-device ----
interface QuickItem { kind: 'phone' | 'email' | 'link' | 'address'; value: string; }
function detectQuickItems(text: string): QuickItem[] {
  if (!text) return [];
  const items: QuickItem[] = [];
  const seen = new Set<string>();
  const push = (kind: QuickItem['kind'], value: string) => {
    const v = value.trim().replace(/[.,;:)\]]+$/, '');
    const key = kind + ':' + v.toLowerCase();
    if (v && !seen.has(key) && items.filter((i) => i.kind === kind).length < 2) { seen.add(key); items.push({ kind, value: v }); }
  };
  for (const m of text.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) push('email', m[0]);
  for (const m of text.matchAll(/https?:\/\/[^\s<>"')\]]+/g)) push('link', m[0]);
  for (const m of text.matchAll(/(?<![\w@.])www\.[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(\/[^\s<>"')\]]*)?/g)) push('link', 'https://' + m[0]);
  // Phones: international, parenthesised, or grouped national numbers. Plain
  // numbers and dates (with / or - between short groups) do not match.
  const phoneRes = [
    /\+\d{1,3}[\s.-]?\(?\d{2,4}\)?(?:[\s.-]\d{2,4}){2,4}/g,
    /\(\d{3}\)\s?\d{3}[-. ]\d{4}/g,
    /(?<![\d/])0\d(?:[\s.-]\d{2}){4}(?![\d/])/g,
    /(?<![\d/])0\d{2,3}(?:[\s.-]\d{3}){2}(?![\d/])/g,
    /(?<![\d/])0\d{3}(?:[\s.-]\d{2}){3}(?![\d/])/g,
    /(?<![\d/])0\d{9}(?![\d/])/g,
  ];
  for (const re of phoneRes) {
    for (const m of text.matchAll(re)) {
      const digits = m[0].replace(/\D/g, '');
      if (digits.length >= 8 && digits.length <= 15) push('phone', m[0]);
    }
  }
  // Addresses: a labelled line, or a line with a street word and a number.
  const streetWords = /(street|avenue|boulevard|road|rue|avenue|impasse|شارع|طريق|حي|نهج|زنقة)/i;
  for (const rawLine of text.split('\n')) {
    const line = rawLine.replace(/^[\s\-•*]+/, '').trim();
    if (line.length < 8 || line.length > 140) continue;
    const labelled = line.match(/^(?:address|adresse|العنوان)\s*[:：]\s*(.+)$/i);
    if (labelled) { push('address', labelled[1]); continue; }
    if (streetWords.test(line) && /\d/.test(line) && !/@|https?:/.test(line)) push('address', line);
  }
  return items;
}
function QuickActions({ text, language }: { text: string; language: LumenLanguage }) {
  const T = uiText(language);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const items = detectQuickItems(text);
  if (items.length === 0) return null;
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setCopiedValue(value); window.setTimeout(() => setCopiedValue(null), 1800); } catch { setCopiedValue(null); }
  };
  const rowBase = 'flex w-full items-center gap-3 rounded-[22px] border px-4 py-3.5 text-start transition-transform active:scale-[.98]';
  const primaryStyle = { borderColor: 'color-mix(in srgb, var(--color-accent) 65%, transparent)', background: 'linear-gradient(135deg,#35c98a,#1d8f63 60%,#14684a)', boxShadow: '0 8px 28px color-mix(in srgb, var(--color-primary) 45%, transparent), inset 0 1px 0 rgba(255,255,255,.35)', color: '#f2fff8' } as const;
  const glassStyle = { borderColor: 'color-mix(in srgb, var(--color-accent) 38%, transparent)', background: 'linear-gradient(150deg,color-mix(in srgb, var(--color-primary) 14%, transparent),rgba(3,26,18,.72))', boxShadow: 'inset 0 1px 0 color-mix(in srgb, var(--color-accent) 22%, transparent)', color: '#eafff3' } as const;
  const iconBox = (bright: boolean) => ({ background: bright ? 'rgba(255,255,255,.18)' : 'color-mix(in srgb, var(--color-primary) 22%, transparent)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.25)' }) as const;
  const Row = ({ icon, label, sub, bright, testid, href, onClick }: { icon: React.ReactNode; label: string; sub: string; bright?: boolean; testid: string; href?: string; onClick?: () => void }) => {
    const inner = (<>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl" style={iconBox(!!bright)}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-black leading-tight">{label}</span>
        <span className="block truncate text-xs font-semibold opacity-75" dir="auto">{sub}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 opacity-80 rtl:rotate-180" strokeWidth={2.2} />
    </>);
    const cls = rowBase; const st = bright ? primaryStyle : glassStyle;
    return href
      ? <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} data-testid={testid} className={cls} style={st}>{inner}</a>
      : <button type="button" onClick={onClick} data-testid={testid} className={cls} style={st}>{inner}</button>;
  };
  const kindIcon = (kind: QuickItem['kind'], cls: string) =>
    kind === 'phone' ? <Phone className={cls} strokeWidth={2} /> :
    kind === 'email' ? <Mail className={cls} strokeWidth={2} /> :
    kind === 'link' ? <ArrowUpRight className={cls} strokeWidth={2.2} /> :
    <Navigation className={cls} strokeWidth={2} />;
  return (
    <div className="mt-3 overflow-hidden rounded-[28px] p-3.5" data-testid="container-quick-actions"
      style={{ background: 'linear-gradient(165deg, color-mix(in srgb, var(--color-primary) 18%, transparent), rgba(3,26,18,.94) 48%, color-mix(in srgb, var(--color-primary) 10%, transparent))', border: '1px solid color-mix(in srgb, var(--color-accent) 42%, transparent)', boxShadow: '0 0 34px color-mix(in srgb, var(--color-primary) 28%, transparent), inset 0 1px 0 color-mix(in srgb, var(--color-accent) 30%, transparent)' }}>
      <span className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-black uppercase tracking-widest"
        style={{ borderColor: 'color-mix(in srgb, var(--color-accent) 45%, transparent)', background: 'rgba(2,20,14,.6)', color: '#eafff3' }}>
        <span className="grid h-5 w-5 place-items-center rounded-md text-[#06231a]" style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))' }}>
          <Zap className="h-3 w-3" strokeWidth={2.6} />
        </span>
        {T.quick_actions_title}
      </span>
      <div className="flex flex-col gap-2.5">
        {items.map((item) => (
          <div key={item.kind + item.value} className="flex flex-col gap-2.5">
            <div className="flex items-center gap-3 rounded-[22px] border px-4 py-3" style={glassStyle}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#06231a]" style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))' }}>
                {kindIcon(item.kind, 'h-5 w-5')}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-black" dir="auto">{item.value}</span>
                <span className="block text-[11px] font-semibold opacity-70">
                  {item.kind === 'phone' ? T.qa_call : item.kind === 'email' ? T.qa_email : item.kind === 'link' ? T.qa_open : T.qa_directions}
                </span>
              </span>
              <MoreVertical className="h-5 w-5 shrink-0 opacity-60" strokeWidth={2} />
            </div>
            {item.kind === 'phone' && <Row bright testid="button-qa-call" href={'tel:' + item.value.replace(/[\s().-]/g, '')}
              icon={<Phone className="h-6 w-6" strokeWidth={2} />} label={T.qa_call} sub={item.value} />}
            {item.kind === 'email' && <Row bright testid="button-qa-email" href={'mailto:' + item.value}
              icon={<Mail className="h-6 w-6" strokeWidth={2} />} label={T.qa_email} sub={item.value} />}
            {item.kind === 'link' && <Row bright testid="button-qa-open" href={item.value}
              icon={<ArrowUpRight className="h-6 w-6" strokeWidth={2.2} />} label={T.qa_open} sub={item.value.replace(/^https?:\/\//, '')} />}
            {item.kind === 'address' && <Row bright testid="button-qa-directions" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(item.value)}
              icon={<Navigation className="h-6 w-6" strokeWidth={2} />} label={T.qa_directions} sub={item.value} />}
            <Row testid="button-qa-copy" onClick={() => void copy(item.value)}
              icon={copiedValue === item.value ? <Check className="h-6 w-6" style={{ color: 'var(--color-accent)' }} strokeWidth={2.4} /> : <Copy className="h-6 w-6" style={{ color: 'var(--color-accent)' }} strokeWidth={1.9} />}
              label={copiedValue === item.value ? T.qa_copied : T.qa_copy} sub={item.value} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Your Flashcards: flip cards, 3-question quiz, 1/3/7-day review ----
// Emerald glass to match the approved preview: body var(--color-primary), glint var(--color-accent).
const FLASHCARDS_KEY = 'lumenx_flashcards_v1';
interface SavedDeck { id: number; title: string; flashcards: LumenFlashcard[]; quiz: LumenQuizQuestion[]; dueAt: number; }
function loadSavedDecks(): SavedDeck[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(FLASHCARDS_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((d) => d && Array.isArray(d.flashcards) && d.flashcards.length > 0) : [];
  } catch { return []; }
}
function saveDeckForReview(deck: LumenFlashcardDeck, days: number) {
  const decks = loadSavedDecks().filter((d) => d.title !== deck.title);
  decks.push({ id: Date.now(), title: deck.title, flashcards: deck.flashcards, quiz: deck.quiz, dueAt: Date.now() + days * 86400000 });
  try { window.localStorage.setItem(FLASHCARDS_KEY, JSON.stringify(decks.slice(-30))); } catch { /* storage full: deck still usable now */ }
}
const emeraldGlass: React.CSSProperties = {
  background: 'linear-gradient(150deg, color-mix(in srgb, var(--color-primary) 16%, transparent), color-mix(in srgb, var(--color-primary) 5%, transparent) 55%, color-mix(in srgb, var(--color-accent) 10%, transparent))',
  border: '1px solid color-mix(in srgb, var(--color-accent) 38%, transparent)',
  boxShadow: '0 0 24px color-mix(in srgb, var(--color-primary) 22%, transparent), inset 0 1px 0 color-mix(in srgb, var(--color-accent) 25%, transparent)',
};
function DeckView({ deck, language }: { deck: LumenFlashcardDeck; language: LumenLanguage }) {
  const T = uiText(language);
  const [tab, setTab] = useState<'cards' | 'quiz' | 'review'>('cards');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [savedDays, setSavedDays] = useState<number | null>(null);
  const card = deck.flashcards[Math.min(index, deck.flashcards.length - 1)];
  const answered = Object.keys(answers).length;
  const score = deck.quiz.reduce((sum, q, i) => sum + (answers[i] === q.correctIndex ? 1 : 0), 0);
  const knownCount = Object.values(known).filter(Boolean).length;
  const dueToday = loadSavedDecks().filter((d) => d.dueAt <= Date.now()).length;
  const move = (next: number) => { setIndex(Math.max(0, Math.min(deck.flashcards.length - 1, next))); setFlipped(false); };
  const mark = (isKnown: boolean) => { setKnown((k) => ({ ...k, [index]: isKnown })); if (index < deck.flashcards.length - 1) move(index + 1); else setFlipped(false); };
  const tabs = [
    { key: 'cards' as const, label: T.flashcards_tab, icon: Layers },
    { key: 'quiz' as const, label: T.flashcards_quiz, icon: CircleHelp },
    { key: 'review' as const, label: T.flashcards_review, icon: Clock3 },
  ];
  return (
    <div className="overflow-hidden rounded-[28px] p-4" data-testid="container-flashcards-deck"
      style={{ background: 'linear-gradient(165deg, color-mix(in srgb, var(--color-primary) 20%, transparent), rgba(3,26,18,.92) 45%, color-mix(in srgb, var(--color-primary) 10%, transparent))', border: '1px solid color-mix(in srgb, var(--color-accent) 42%, transparent)', boxShadow: '0 0 34px color-mix(in srgb, var(--color-primary) 28%, transparent), inset 0 1px 0 color-mix(in srgb, var(--color-accent) 30%, transparent)' }}>
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-[#06231a]" style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))', boxShadow: '0 4px 18px color-mix(in srgb, var(--color-primary) 50%, transparent)' }}>
          <Layers className="h-5 w-5" strokeWidth={2.2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-black text-foreground">{T.flashcards_title}</p>
          {deck.title && <p className="truncate text-xs font-semibold" style={{ color: 'var(--color-accent)' }} dir="auto">{deck.title}</p>}
        </div>
        <span className="shrink-0 rounded-full px-3 py-1.5 text-[11px] font-black text-[#06231a]" style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))' }}>
          {dueToday} {T.flashcards_due_today}
        </span>
      </div>

      <div className="mb-4 flex rounded-full border p-1" style={{ borderColor: 'color-mix(in srgb, var(--color-accent) 35%, transparent)', background: 'rgba(2,20,14,.55)' }} role="tablist" aria-label={T.flashcards_title}>
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = tab === key;
          return (
            <button key={key} type="button" role="tab" aria-selected={active} onClick={() => setTab(key)} data-testid={`button-flashcards-tab-${key}`}
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-bold transition-all active:scale-[.98]"
              style={active ? { background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))', color: '#06231a', boxShadow: '0 4px 18px color-mix(in srgb, var(--color-primary) 50%, transparent)' } : { color: 'var(--color-accent)' }}>
              <Icon className="h-4 w-4" strokeWidth={2.1} />{label}
            </button>
          );
        })}
      </div>

      {tab === 'cards' && (
        <div>
          <div className="mb-3 rounded-2xl p-3.5" style={emeraldGlass}>
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-sm font-black text-foreground" dir="auto">{deck.title || T.flashcards_title}</p>
              <span className="shrink-0 text-xs font-bold" style={{ color: 'var(--color-accent)' }}>{knownCount}/{deck.flashcards.length}</span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{deck.flashcards.length} {T.flashcards_tab} • {dueToday} {T.flashcards_due_today}</p>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full" style={{ background: 'color-mix(in srgb, var(--color-accent) 18%, transparent)' }}>
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${deck.flashcards.length ? (knownCount / deck.flashcards.length) * 100 : 0}%`, background: 'linear-gradient(90deg,var(--color-primary),var(--color-accent))' }} />
            </div>
          </div>

          <div style={{ perspective: '1000px' }}>
            <button type="button" onClick={() => setFlipped((f) => !f)} data-testid="button-flashcard-flip" aria-label={T.flashcards_tap_reveal}
              className="relative block min-h-[230px] w-full text-left transition-transform duration-500" style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
              <span className="absolute inset-0 flex flex-col rounded-[24px] px-5 py-5" style={{ ...emeraldGlass, backfaceVisibility: 'hidden', background: 'linear-gradient(155deg, color-mix(in srgb, var(--color-primary) 34%, transparent), color-mix(in srgb, var(--color-primary) 10%, transparent) 60%, color-mix(in srgb, var(--color-accent) 16%, transparent))' }}>
                <span className="flex items-center justify-between text-[11px] font-black tracking-widest" style={{ color: 'var(--color-accent)' }}>
                  <span>{T.flashcard_card.toUpperCase()}&nbsp;&nbsp;{String(index + 1).padStart(2, '0')} / {String(deck.flashcards.length).padStart(2, '0')}</span>
                  <Bookmark className="h-4 w-4" strokeWidth={2} />
                </span>
                <span className="flex flex-1 items-center justify-center text-center text-xl font-bold leading-8 text-foreground" dir="auto">{card.q}</span>
                <span className="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground"><Repeat className="h-3.5 w-3.5" strokeWidth={2} />{T.flashcards_tap_reveal}</span>
              </span>
              <span className="absolute inset-0 flex flex-col rounded-[24px] px-5 py-5" style={{ ...emeraldGlass, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: 'linear-gradient(155deg, color-mix(in srgb, var(--color-accent) 30%, transparent), color-mix(in srgb, var(--color-primary) 12%, transparent) 60%, color-mix(in srgb, var(--color-primary) 20%, transparent))' }}>
                <span className="flex items-center justify-between text-[11px] font-black tracking-widest" style={{ color: 'var(--color-accent)' }}>
                  <span>{T.flashcard_card.toUpperCase()}&nbsp;&nbsp;{String(index + 1).padStart(2, '0')} / {String(deck.flashcards.length).padStart(2, '0')}</span>
                  <Check className="h-4 w-4" strokeWidth={2.4} />
                </span>
                <span className="flex flex-1 items-center justify-center text-center text-lg leading-8 text-foreground" dir="auto">{card.a}</span>
                <span className="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground"><Repeat className="h-3.5 w-3.5" strokeWidth={2} />{T.flashcard_flip}</span>
              </span>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <button type="button" onClick={() => mark(false)} data-testid="button-flashcard-again"
              className="flex h-12 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold text-red-300 transition-all active:scale-95"
              style={{ background: 'rgba(220,60,60,.10)', border: '1px solid rgba(220,60,60,.45)' }}>
              <X className="h-4 w-4" strokeWidth={2.6} />{T.flashcards_again}
            </button>
            <button type="button" onClick={() => mark(true)} data-testid="button-flashcard-know"
              className="flex h-12 items-center justify-center gap-1.5 rounded-2xl text-sm font-black text-[#06231a] transition-all active:scale-95"
              style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))', boxShadow: '0 4px 18px color-mix(in srgb, var(--color-primary) 50%, transparent)' }}>
              <Check className="h-4 w-4" strokeWidth={2.8} />{T.flashcards_know}
            </button>
            <button type="button" onClick={() => setTab('review')} data-testid="button-flashcard-review"
              className="flex h-12 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold transition-all active:scale-95"
              style={{ ...emeraldGlass, color: 'var(--color-accent)' }}>
              <Clock3 className="h-4 w-4" strokeWidth={2.2} />{T.flashcards_review}
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <button type="button" onClick={() => move(index - 1)} disabled={index === 0} aria-label="Previous card" data-testid="button-flashcard-prev" className="grid h-9 w-9 place-items-center rounded-full border disabled:opacity-35" style={{ borderColor: 'color-mix(in srgb, var(--color-accent) 40%, transparent)', color: 'var(--color-accent)' }}><ChevronLeft className="h-5 w-5" strokeWidth={2} /></button>
            <div className="flex justify-center gap-1.5">
              {deck.flashcards.map((_, i) => (
                <span key={i} className="h-1.5 rounded-full transition-all" style={{ width: i === index ? 18 : 6, background: known[i] ? 'var(--color-accent)' : i === index ? 'var(--color-primary)' : 'color-mix(in srgb, var(--color-accent) 30%, transparent)' }} />
              ))}
            </div>
            <button type="button" onClick={() => move(index + 1)} disabled={index >= deck.flashcards.length - 1} aria-label="Next card" data-testid="button-flashcard-next" className="grid h-9 w-9 place-items-center rounded-full border disabled:opacity-35" style={{ borderColor: 'color-mix(in srgb, var(--color-accent) 40%, transparent)', color: 'var(--color-accent)' }}><ChevronRight className="h-5 w-5" strokeWidth={2} /></button>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        deck.quiz.length > 0 ? (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-foreground"><CircleHelp className="h-4 w-4" style={{ color: 'var(--color-accent)' }} strokeWidth={1.9} />{T.flashcards_quiz}</span>
              {answered === deck.quiz.length && <span className="rounded-full px-3 py-1 text-xs font-black text-[#06231a]" style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))' }}>{T.flashcards_score}: {score} / {deck.quiz.length}</span>}
            </div>
            <div className="space-y-4">
              {deck.quiz.map((q, qi) => (
                <div key={qi} className="rounded-2xl p-3.5" style={emeraldGlass}>
                  <p className="mb-2.5 text-sm font-semibold leading-6 text-foreground" dir="auto">{qi + 1}. {q.q}</p>
                  <div className="space-y-2">
                    {q.options.map((option, oi) => {
                      const chosen = answers[qi] === oi;
                      const revealed = answers[qi] !== undefined;
                      const correct = oi === q.correctIndex;
                      return (
                        <button key={oi} type="button" disabled={revealed} onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))} data-testid={`button-quiz-${qi}-${oi}`}
                          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-all active:scale-[.99]"
                          style={revealed && correct ? { ...emeraldGlass, border: '1px solid var(--color-accent)' } : revealed && chosen ? { background: 'rgba(220,60,60,.12)', border: '1px solid rgba(220,60,60,.55)' } : { background: 'color-mix(in srgb, var(--color-primary) 5%, transparent)', border: '1px solid color-mix(in srgb, var(--color-accent) 22%, transparent)' }}>
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-black text-[#06231a]" style={{ background: revealed && correct ? 'var(--color-accent)' : 'color-mix(in srgb, var(--color-accent) 35%, transparent)' }}>{'ABC'[oi]}</span>
                          <span className="flex-1 text-sm leading-6 text-foreground" dir="auto">{option}</span>
                          {revealed && correct && <Check className="h-5 w-5 shrink-0" style={{ color: 'var(--color-accent)' }} strokeWidth={2.6} />}
                          {revealed && chosen && !correct && <X className="h-5 w-5 shrink-0 text-red-400" strokeWidth={2.6} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : <p className="py-6 text-center text-sm font-semibold text-muted-foreground">{T.flashcards_quiz}</p>
      )}

      {tab === 'review' && (
        <div>
          <span className="mb-2.5 flex items-center gap-2 text-sm font-bold text-foreground"><Clock3 className="h-4 w-4" style={{ color: 'var(--color-accent)' }} strokeWidth={1.9} />{T.flashcards_review}</span>
          <div className="grid grid-cols-3 gap-2.5">
            {[1, 3, 7].map((days) => (
              <button key={days} type="button" onClick={() => { saveDeckForReview(deck, days); setSavedDays(days); }} data-testid={`button-review-${days}d`}
                className="rounded-2xl py-3.5 text-lg font-black transition-all active:scale-95"
                style={savedDays === days ? { background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))', color: '#06231a', boxShadow: '0 4px 18px color-mix(in srgb, var(--color-primary) 45%, transparent)' } : { ...emeraldGlass, color: 'var(--color-accent)' }}>
                {days}d
              </button>
            ))}
          </div>
          {savedDays !== null && <p className="mt-2 text-center text-xs font-semibold" style={{ color: 'var(--color-accent)' }}>{T.flashcards_saved.replace('{d}', String(savedDays))}</p>}
          <p className="mt-3 text-center text-xs font-semibold text-muted-foreground">{dueToday} {T.flashcards_due_today}</p>
        </div>
      )}
    </div>
  );
}

// ---- Your Level: poster-style panel (current level, wave card, segmented, slider, chips) ----
const LEVEL_KEY = 'lumenx_level_v1';
function savedLevel(): LumenLevel {
  try { const v = localStorage.getItem(LEVEL_KEY); return v === 'simplify' || v === 'deepen' ? v : 'normal'; } catch { return 'normal'; }
}
function LevelSection({ source, language }: { source: string; language: LumenLanguage }) {
  const T = uiText(language);
  const [level, setLevel] = useState<LumenLevel>(() => savedLevel());
  const [pending, setPending] = useState<LumenLevel>(() => savedLevel());
  const [rewritten, setRewritten] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!source || source.trim().length < 40) return null;
  const choose = async (next: LumenLevel) => {
    setLevel(next); setPending(next); setError('');
    try { localStorage.setItem(LEVEL_KEY, next); } catch { /* private mode */ }
    if (next === 'normal') { setRewritten(''); return; }
    setBusy(true);
    try { setRewritten(await rewriteAtLevel({ source, level: next, language })); }
    catch (e) { setError(e instanceof Error ? e.message : ''); setRewritten(''); }
    finally { setBusy(false); }
  };
  const options: { key: LumenLevel; label: string; desc: string; focus: string; calm: string; depth: string }[] = [
    { key: 'simplify', label: T.level_simplify, desc: T.level_desc_simplify, focus: '64%', calm: T.level_val_high, depth: T.level_val_light },
    { key: 'normal', label: T.level_normal, desc: T.level_desc_normal, focus: '82%', calm: T.level_val_high, depth: T.level_val_balanced },
    { key: 'deepen', label: T.level_deepen, desc: T.level_desc_deepen, focus: '96%', calm: T.level_val_balanced, depth: T.level_val_deep },
  ];
  const cur = options.find((o) => o.key === pending) ?? options[1];
  const idx = options.findIndex((o) => o.key === pending);
  return (
    <div className="mt-4" data-testid="container-level-section">
      <div className="relative overflow-hidden rounded-[26px] p-5" style={{ ...emeraldGlass, background: 'linear-gradient(160deg, color-mix(in srgb, var(--color-primary) 22%, #000), color-mix(in srgb, var(--color-primary) 34%, #000) 55%, color-mix(in srgb, var(--color-primary) 48%, #000))' }}>
        <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-16 h-44 w-full opacity-70" viewBox="0 0 400 180" preserveAspectRatio="none">
          {[0,1,2,3,4,5].map((i) => (
            <path key={i} d={`M0 ${70+i*14} C 90 ${20+i*10}, 170 ${130-i*6}, 260 ${70+i*8} S 370 ${40+i*10}, 400 ${80+i*8}`} fill="none" stroke={i===2?'var(--color-accent)':'color-mix(in srgb, var(--color-accent) 35%, transparent)'} strokeWidth={i===2?2:1} />
          ))}
          <circle cx="300" cy="62" r="34" fill="color-mix(in srgb, var(--color-accent) 20%, transparent)" />
        </svg>
        <div className="relative">
          <p className="text-[11px] font-black uppercase tracking-[.22em]" style={{ color: 'var(--color-accent)' }}>{T.level_current}</p>
          <h3 className="mt-1 text-4xl font-black text-white">{cur.label}<span style={{ color: 'var(--color-accent)' }}>.</span></h3>
          <p className="mt-1 max-w-[240px] text-sm leading-5 text-white/75">{cur.desc}</p>
          <div className="mt-24 flex rounded-full border p-1" style={{ borderColor: 'color-mix(in srgb, var(--color-accent) 40%, transparent)', background: 'rgba(0,0,0,.65)' }} role="group" aria-label={T.level_title}>
            {options.map((o) => {
              const active = pending === o.key;
              return (
                <button key={o.key} type="button" disabled={busy} onClick={() => setPending(o.key)} data-testid={`button-level-${o.key}`} aria-pressed={active}
                  className="flex h-11 flex-1 items-center justify-center rounded-full text-sm font-bold transition-all active:scale-[.98] disabled:opacity-60"
                  style={active ? { background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))', color: '#06231a', boxShadow: '0 4px 18px color-mix(in srgb, var(--color-primary) 55%, transparent)' } : { color: '#f2f3ec' }}>
                  {o.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-white/60">
            <span>{T.level_less}</span>
            <input type="range" min={0} max={2} step={1} value={idx} disabled={busy} aria-label={T.level_title}
              onChange={(e) => setPending(options[Number(e.target.value)].key)}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full"
              style={{ background: `linear-gradient(90deg,var(--color-accent) ${(idx/2)*100}%, color-mix(in srgb, var(--color-accent) 25%, transparent) ${(idx/2)*100}%)`, accentColor: 'var(--color-accent)' }} />
            <span>{T.level_more}</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[{k:T.level_focus,v:cur.focus},{k:T.level_calm,v:cur.calm},{k:T.level_depth,v:cur.depth}].map((c) => (
              <div key={c.k} className="rounded-2xl border px-3 py-2.5 text-center" style={{ borderColor: 'color-mix(in srgb, var(--color-accent) 30%, transparent)', background: 'color-mix(in srgb, var(--color-primary) 10%, transparent)' }}>
                <p className="text-[11px] font-bold text-white/65">{c.k}</p>
                <p className="text-sm font-black text-white">{c.v}</p>
              </div>
            ))}
          </div>
          <button type="button" disabled={busy} onClick={() => void choose(pending)} data-testid="button-level-continue"
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full text-base font-black transition-all active:scale-[.99] disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))', color: '#06231a', boxShadow: '0 6px 22px color-mix(in srgb, var(--color-primary) 50%, transparent)' }}>
            {busy ? T.level_rewriting : T.level_continue} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
          <p className="mt-2 text-center text-[11px] text-white/50">{T.level_title} · {level === pending ? cur.label : options.find((o)=>o.key===level)?.label}</p>
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
      {rewritten && (
        <div className="mt-3 rounded-2xl p-4" style={emeraldGlass} data-testid="container-level-rewritten">
          <p className="whitespace-pre-wrap text-sm leading-6 text-foreground" dir="auto">{rewritten}</p>
        </div>
      )}
    </div>
  );
}

function FlashcardsSection({ source, language }: { source: string; language: LumenLanguage }) {
  const T = uiText(language);
  const [deck, setDeck] = useState<LumenFlashcardDeck | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const make = async () => {
    setBusy(true); setError('');
    try { setDeck(await makeFlashcards({ source, language })); }
    catch (e) { setError(e instanceof Error ? e.message : ''); }
    finally { setBusy(false); }
  };
  return (
    <div className="mt-5 border-t border-border/70 pt-4" data-testid="container-flashcards-section">
      <div className="mb-3 flex items-center gap-2">
        <Layers className="h-4 w-4" style={{ color: 'var(--color-accent)' }} strokeWidth={1.9} />
        <h3 className="text-sm font-black text-foreground">{T.flashcards_title}</h3>
      </div>
      {!deck && (
        <button type="button" onClick={() => void make()} disabled={busy} data-testid="button-flashcards-make"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-bold text-[#06231a] transition-all active:scale-[.98] disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))', boxShadow: '0 4px 18px color-mix(in srgb, var(--color-primary) 40%, transparent)' }}>
          {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#06231a]/30 border-t-[#06231a]" /> : <Layers className="h-4 w-4" strokeWidth={2.2} />}
          {busy ? T.flashcards_making : T.flashcards_make}
        </button>
      )}
      {error && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
      {deck && <DeckView deck={deck} language={language} />}
    </div>
  );
}

function FlashcardsDue({ language }: { language: LumenLanguage }) {
  const T = uiText(language);
  const [due, setDue] = useState<SavedDeck[]>([]);
  const [open, setOpen] = useState<SavedDeck | null>(null);
  useEffect(() => { setDue(loadSavedDecks().filter((d) => d.dueAt <= Date.now())); }, []);
  if (due.length === 0) return null;
  return (
    <div className="mt-4 rounded-2xl p-4" style={emeraldGlass} data-testid="container-flashcards-due">
      <p className="mb-2.5 flex items-center gap-2 text-sm font-black text-foreground"><Clock3 className="h-4 w-4" style={{ color: 'var(--color-accent)' }} strokeWidth={2} />{T.flashcards_due}</p>
      <div className="flex flex-wrap gap-2">
        {due.map((d) => (
          <button key={d.id} type="button" onClick={() => setOpen(open?.id === d.id ? null : d)} data-testid={`button-due-deck-${d.id}`}
            className="rounded-full px-4 py-2 text-xs font-bold text-[#06231a]" style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-primary))' }} dir="auto">
            {d.title || T.flashcards_title}
          </button>
        ))}
      </div>
      {open && <div className="mt-4"><DeckView deck={open} language={language} /></div>}
    </div>
  );
}


// ---- Your Privacy Blur: on-device finger blur before upload ----
function PrivacyBlurButton({ src, onApply, language }: { src: string; onApply: (data: string) => void; language: LumenLanguage }) {
  const T = uiText(language);
  const [open, setOpen] = useState(false);
  const [brush, setBrush] = useState(64);
  const [canUndo, setCanUndo] = useState(false);
  const [tool, setTool] = useState<'brush' | 'pixel' | 'eraser' | 'face'>('brush');
  const originalRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const undoRef = useRef<string[]>([]);

  useEffect(() => {
    if (!open) return;
    undoRef.current = [];
    setCanUndo(false);
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      originalRef.current = img;
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = src;
  }, [open, src]);

  const stamp = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const r = (brush / rect.width) * canvas.width;
    if (tool === 'eraser' && originalRef.current) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(originalRef.current, 0, 0, canvas.width, canvas.height); ctx.restore(); return; }
    const size = Math.max(4, Math.round(r * (tool === 'pixel' ? 0.06 : 0.12)));
    const tmp = document.createElement('canvas');
    tmp.width = size; tmp.height = size;
    const tctx = tmp.getContext('2d');
    if (!tctx) return;
    tctx.drawImage(canvas, x - r, y - r, r * 2, r * 2, 0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, size, size, x - r, y - r, r * 2, r * 2);
    ctx.restore();
  };

  const undo = () => {
    const prev = undoRef.current.pop();
    setCanUndo(undoRef.current.length > 0);
    const canvas = canvasRef.current;
    if (!prev || !canvas) return;
    const img = new Image();
    img.onload = () => canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.src = prev;
  };

  const reset = () => {
    const canvas = canvasRef.current;
    if (!canvas || !originalRef.current) return;
    undoRef.current.push(canvas.toDataURL('image/jpeg', 0.9));
    setCanUndo(true);
    canvas.getContext('2d')?.drawImage(originalRef.current, 0, 0, canvas.width, canvas.height);
  };
  const intensity = Math.round(((brush - 24) / 136) * 100);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} data-testid="button-privacy-blur" className="mt-2 flex items-center gap-2 rounded-lg border border-[var(--color-primary)]/50 bg-[var(--color-primary)]/10 px-3 py-2 text-xs font-semibold text-foreground shadow-[0_0_18px_rgba(46,178,126,.25)] transition-colors hover:bg-[var(--color-primary)]/20">
        <Eye className="h-4 w-4 text-[var(--color-accent)]" strokeWidth={1.8} />
        {T.pb_open}
      </button>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/85 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-label={T.pb_title}>
          <div className="w-full max-w-lg rounded-[24px] border border-[var(--color-primary)]/40 bg-[#04120b]/95 p-4 shadow-[0_0_60px_rgba(46,178,126,.35)]" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'}>
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={undo} disabled={!canUndo} className="text-sm font-semibold text-foreground disabled:opacity-40" data-testid="button-blur-undo">{T.pb_undo}</button>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-foreground">{T.pb_title}<Eye className="h-4 w-4 text-[var(--color-accent)]" /></h3>
              <button type="button" data-testid="button-blur-done" onClick={() => { const c = canvasRef.current; if (c) onApply(c.toDataURL('image/jpeg', 0.92)); setOpen(false); }} className="rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] px-4 py-1.5 text-xs font-bold text-black shadow-[0_0_20px_rgba(125,228,173,.5)]">{T.pb_done}</button>
            </div>
            <p className="mt-2 text-center text-xs leading-5 text-muted-foreground">{T.pb_hint}</p>
            <div className="relative mt-3">
              <canvas
                ref={canvasRef}
                data-testid="canvas-privacy-blur"
                className="max-h-[48vh] w-full touch-none select-none rounded-xl border border-dashed border-white/40 object-contain"
                onPointerDown={(e) => { e.preventDefault(); (e.target as HTMLElement).setPointerCapture(e.pointerId); const c = canvasRef.current; if (c) { undoRef.current.push(c.toDataURL('image/jpeg', 0.9)); if (undoRef.current.length > 20) undoRef.current.shift(); setCanUndo(true); } drawingRef.current = true; stamp(e.clientX, e.clientY); }}
                onPointerMove={(e) => { if (drawingRef.current) { e.preventDefault(); stamp(e.clientX, e.clientY); } }}
                onPointerUp={() => { drawingRef.current = false; }}
                onPointerCancel={() => { drawingRef.current = false; }}
              />
              {['-top-1 -left-1','-top-1 left-1/2','-top-1 -right-1','top-1/2 -left-1','top-1/2 -right-1','-bottom-1 -left-1','-bottom-1 left-1/2','-bottom-1 -right-1'].map((pos) => (
                <span key={pos} className={`pointer-events-none absolute ${pos} h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/40 bg-white`} />
              ))}
            </div>
            <div className="mt-4 flex items-center justify-center gap-6">
              {([['brush', Paintbrush], ['pixel', LayoutGrid], ['eraser', Eraser], ['face', ScanFace]] as const).map(([name, Icon]) => (
                <button key={name} type="button" onClick={() => setTool(name)} data-testid={`button-blur-tool-${name}`} className={tool === name ? 'flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-accent)] text-black shadow-[0_0_22px_rgba(46,178,126,.6)]' : 'flex h-11 w-11 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-white/10'}>
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs font-semibold text-foreground">{T.pb_intensity}</span>
              <input type="range" min={24} max={160} value={brush} onChange={(e) => setBrush(Number(e.target.value))} className="flex-1 accent-[var(--color-primary)]" data-testid="input-blur-brush" />
              <span className="w-10 text-end text-xs font-bold text-[var(--color-accent)]">{intensity}%</span>
            </div>
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={reset} data-testid="button-blur-reset" className="h-11 flex-1 rounded-xl border border-[var(--color-primary)]/40 text-sm font-semibold text-foreground transition-colors hover:bg-white/5">{T.pb_reset}</button>
              <button type="button" data-testid="button-blur-apply" onClick={() => { const c = canvasRef.current; if (c) onApply(c.toDataURL('image/jpeg', 0.92)); setOpen(false); }} className="h-11 flex-1 rounded-xl bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-sm font-bold text-black shadow-[0_0_26px_rgba(46,178,126,.55)]">{T.pb_apply}</button>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="mt-3 w-full text-center text-xs font-semibold text-muted-foreground" data-testid="button-blur-cancel-top">{T.pb_cancel}</button>
          </div>
        </div>
      )}
    </>
  );
}

function StudyDoor({
  problem,
  imageData,
  imageName,
  turns,
  onFollowUp,
  error,
  isSolving,
  isProcessing,
  onProblemChange,
  onFileChange,
  onAnalyze,
  onBlurredImage,
  language,
}: {
  problem: string;
  imageData: string | null;
  imageName: string;
  turns: { question: string; result: LumenStudyRead }[];
  onFollowUp: (text: string) => void;
  error: string;
  isSolving: boolean;
  isProcessing: boolean;
  onProblemChange: (value: string) => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onAnalyze: () => void;
  onBlurredImage?: (data: string) => void;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  const studyFileRef = useRef<HTMLInputElement>(null);
  const [followUp, setFollowUp] = useState('');

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-study-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <GraduationCap className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Your study</h2>
      </div>
      <p dir="ltr" className="mt-3 text-left text-sm leading-6 text-muted-foreground">{T.study_intro}</p>
      <FlashcardsDue language={language} />

      <textarea
        value={problem}
        onChange={(event) => onProblemChange(event.target.value)}
        data-testid="input-study-problem" dir="ltr"
        placeholder={T.study_ph}
        maxLength={20000}
        rows={4}
        className="mt-5 w-full resize-y rounded-lg border border-border/90 bg-background/40 px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
      />

      <input ref={studyFileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onFileChange} className="hidden" data-testid="input-study-image-file" />
      <button type="button" onClick={() => studyFileRef.current?.click()} disabled={isProcessing} data-testid="button-study-choose-image" className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-wait disabled:opacity-60">
        <ImagePlus className="h-4 w-4 text-accent" strokeWidth={1.7} />
        {isProcessing ? 'Preparing...' : imageName ? imageName : T.study_attach}
      </button>

      {imageData && (<>
        <img src={imageData} alt="The problem you shared" className="mt-4 max-h-64 w-full rounded-xl border border-border/70 object-contain" data-testid="img-study-preview" />
        {onBlurredImage && <PrivacyBlurButton src={imageData} onApply={onBlurredImage} language={language} />}
      </>)}

      <button type="button" onClick={onAnalyze} disabled={(!problem.trim() && !imageData) || isSolving || isProcessing} data-testid="button-study-analyze" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
        {isSolving ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
            {T.study_teaching}
          </>
        ) : (
          <>
            <GraduationCap className="h-4 w-4" strokeWidth={1.9} />
            {T.study_button}
          </>
        )}
      </button>

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-study-error">{error}</p>
      )}

      {turns.map((turn, turnIndex) => {
        const result = turn.result;
        return (
        <div key={turnIndex} className="mt-5 space-y-3" data-testid="container-study-result">
          {turnIndex > 0 && (
            <p className="text-sm font-medium leading-6 text-foreground" dir="auto">{turn.question}</p>
          )}
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Subject</h3>
            <p className="mt-1.5 text-sm font-medium leading-6 text-foreground" dir="auto">{result.subject}</p>
          </div>
          {result.givens.length > 0 && (
            <div>
              <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">{T.key_points}</h3>
              <ul className="mt-1.5 space-y-1.5">
                {result.givens.map((given, index) => (
                  <li key={index} className="text-sm leading-6 text-muted-foreground" dir="auto">• {given}</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">{T.the_steps}</h3>
            <ol className="mt-1.5 space-y-3">
              {result.steps.map((step, index) => (
                <li key={index} className="rounded-xl border border-border/70 bg-background/40 px-4 py-3.5">
                  <p className="text-sm font-semibold leading-6 text-foreground" dir="auto">{index + 1}. {step.title}</p>
                  <p className="mt-1 text-sm leading-6 text-foreground" dir="auto">{step.work}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground" dir="auto">{step.why}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-xl border border-primary/25 bg-primary/[.06] px-4 py-3.5">
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">{T.final_answer}</h3>
            <p className="mt-1.5 text-sm font-semibold leading-6 text-foreground" dir="auto">{result.finalAnswer}</p>
          </div>
          {result.check && (
            <div>
              <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">{T.how_checked}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground" dir="auto">{result.check}</p>
            </div>
          )}
          {result.watchOut && (
            <div>
              <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">{T.watch_out}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground" dir="auto">{result.watchOut}</p>
            </div>
          )}
          <QuickActions language={language} text={[result.subject, result.finalAnswer, ...(result.givens ?? [])].join('\n')} />
          <LevelSection language={language} source={[result.subject, ...result.steps.map((step) => `${step.title}: ${step.work}`), result.finalAnswer].join('\n')} />
          <FlashcardsSection language={language} source={[result.subject, ...result.steps.map((step) => `${step.title}: ${step.work}`), result.finalAnswer].join('\n')} />
        </div>
        );
      })}

      {turns.length > 0 && (
        <div className="mt-5 border-t border-border/70 pt-4">
          <textarea
            value={followUp}
            onChange={(event) => setFollowUp(event.target.value)}
            data-testid="input-study-followup" dir="auto"
            placeholder={T.followup_lesson_ph}
            maxLength={20000}
            rows={2}
            className="w-full resize-y rounded-lg border border-border/90 bg-background/40 px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
          />
          <button type="button" onClick={() => { if (followUp.trim()) { onFollowUp(followUp.trim()); setFollowUp(''); } }} disabled={!followUp.trim() || isSolving || isProcessing} data-testid="button-study-followup" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary/40 px-4 text-xs font-bold uppercase tracking-[.04em] text-foreground transition-all duration-200 hover:bg-primary/10 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50">
            <GraduationCap className="h-4 w-4" strokeWidth={1.9} />
            {isSolving ? T.study_teaching : T.continue_lesson}
          </button>
        </div>
      )}
    </article>
  );
}



const DRAW_START = /^(?:please\s+)?(ارسم(?:\s+لي)?|رسم|draw|drawing|paint|generate an image of|create an image of|dessine|dessiner|dibuja|dibujar|zeichne|çiz|resim yap|disegna|desenhe|desenhar|teken|narysuj|нарисуй|намалюй|vẽ|gambar|lukis|بکش|צייר|rita|ζωγράφισε|nakresli|desenează|rajzolj|วาด|çək|ሳል|tegn|piirrä|нацртај|нарисувай|nupiešk|დახატე|նկարիր|chiz|сал|வரை|గీయండి|വരയ്ക്കുക|គូរ|ဆွဲပါ)(?=[\s:：،,。.]|$)[\s:：،,。.]*/iu;
const DRAW_START_CJK = /^(画|畫|描いて|그려)[\s:：、]*/u;

function drawPromptFrom(text: string): string | null {
  const trimmed = text.trim();
  const m = trimmed.match(DRAW_START) || trimmed.match(DRAW_START_CJK);
  if (!m) return null;
  const rest = trimmed.slice(m[0].length).trim();
  return rest.length >= 2 ? rest : null;
}

function ArtImage({ src, prompt, drawingLabel, failLabel }: { src: string; prompt: string; drawingLabel: string; failLabel: string }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <p className="mb-2 text-sm text-muted-foreground">{failLabel}</p>;
  }
  return (
    <span className="mb-2 block">
      {!loaded && <span className="mb-1 block text-xs text-muted-foreground">{drawingLabel}</span>}
      <img src={src} alt={prompt} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} className="max-h-72 w-full rounded-lg border border-border/60 object-contain" />
    </span>
  );
}

const NEWS_TOPIC_KEYS = [
  { key: 'world', labelKey: 'topic_world' },
  { key: 'technology', labelKey: 'topic_technology' },
  { key: 'space', labelKey: 'topic_space' },
  { key: 'sports', labelKey: 'topic_sports' },
  { key: 'business', labelKey: 'topic_business' },
  { key: 'health', labelKey: 'topic_health' },
  { key: 'fun', labelKey: 'topic_fun' },
] as const;


function weatherKey(code: number): 'w_clear' | 'w_cloudy' | 'w_fog' | 'w_drizzle' | 'w_rain' | 'w_snow' | 'w_storm' {
  if (code === 0 || code === 1) return 'w_clear';
  if (code === 2 || code === 3) return 'w_cloudy';
  if (code === 45 || code === 48) return 'w_fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'w_drizzle';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'w_rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'w_snow';
  if ([95, 96, 99].includes(code)) return 'w_storm';
  return 'w_cloudy';
}

const WEATHER_EMOJI: Record<string, string> = {
  w_clear: '\u2600\uFE0F',
  w_cloudy: '\u2601\uFE0F',
  w_fog: '\uD83C\uDF2B\uFE0F',
  w_drizzle: '\uD83C\uDF26\uFE0F',
  w_rain: '\uD83C\uDF27\uFE0F',
  w_snow: '\u2744\uFE0F',
  w_storm: '\u26C8\uFE0F',
};



interface StoredConversation {
  id: string;
  title: string;
  at: number;
  messages: LumenChatMessage[];
  projectId?: number;
  pinned?: boolean;
}

let talkStoreCache: { list: StoredConversation[]; currentId: string; messages: LumenChatMessage[] } | null = null;

function loadTalkStore(): { list: StoredConversation[]; currentId: string; messages: LumenChatMessage[] } {
  if (talkStoreCache) return talkStoreCache;
  let list: StoredConversation[] = [];
  let currentId = '';
  try {
    const raw = window.localStorage.getItem('lumenx_conversations_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as { list?: StoredConversation[]; currentId?: string };
      if (Array.isArray(parsed.list)) {
        list = parsed.list.filter((c) => c && typeof c.id === 'string' && Array.isArray(c.messages));
      }
      if (typeof parsed.currentId === 'string') currentId = parsed.currentId;
    }
    if (list.length === 0) {
      const old = window.localStorage.getItem('lumenx_talk_history_v1');
      if (old) {
        const parsedOld = JSON.parse(old) as LumenChatMessage[];
        if (Array.isArray(parsedOld) && parsedOld.length > 0) {
          const firstUser = parsedOld.find((m) => m.role === 'user');
          const migrated: StoredConversation = {
            id: `convo-${Date.now()}`,
            title: (firstUser?.displayText ?? firstUser?.text ?? 'Conversation').slice(0, 60),
            at: Date.now(),
            messages: parsedOld,
          };
          list = [migrated];
          currentId = migrated.id;
        }
        window.localStorage.removeItem('lumenx_talk_history_v1');
      }
    }
  } catch {
    /* storage unavailable */
  }
  if (!currentId) currentId = `convo-${Date.now()}`;
  const current = list.find((c) => c.id === currentId);
  const messages = (current ? current.messages : [])
    .filter((m) => m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'assistant'))
    .map((m) => ({ ...m, audioUrl: undefined }));
  talkStoreCache = { list, currentId, messages };
  return talkStoreCache;
}

function downloadTextFile(filename: string, text: string) {
  try {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    /* download unavailable */
  }
}

const LANG_OPTIONS: { value: LumenLanguage; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
  { value: 'tr', label: 'Türkçe' },
  { value: 'de', label: 'Deutsch' },
  { value: 'pt', label: 'Português' },
  { value: 'ru', label: 'Русский' },
  { value: 'es', label: 'Español' },
  { value: 'zh', label: '中文' },
  { value: 'ko', label: '한국어' },
  { value: 'ja', label: '日本語' },
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'dz', label: 'الدارجة الجزائرية' },
  { value: 'fr', label: 'Français' },
  { value: 'it', label: 'Italiano' },
  { value: 'nl', label: 'Nederlands' },
  { value: 'pl', label: 'Polski' },
  { value: 'uk', label: 'Українська' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'ur', label: 'اردو' },
  { value: 'bn', label: 'বাংলা' },
  { value: 'id', label: 'Bahasa Indonesia' },
  { value: 'fa', label: 'فارسی' },
  { value: 'he', label: 'עברית' },
  { value: 'sv', label: 'Svenska' },
  { value: 'el', label: 'Ελληνικά' },
  { value: 'cs', label: 'Čeština' },
  { value: 'ro', label: 'Română' },
  { value: 'hu', label: 'Magyar' },
  { value: 'th', label: 'ไทย' },
  { value: 'az', label: 'Azərbaycan' },
  { value: 'ms', label: 'Bahasa Melayu' },
  { value: 'sw', label: 'Kiswahili' },
  { value: 'am', label: 'አማርኛ' },
  { value: 'no', label: 'Norsk' },
  { value: 'da', label: 'Dansk' },
  { value: 'fi', label: 'Suomi' },
  { value: 'sk', label: 'Slovenčina' },
  { value: 'hr', label: 'Hrvatski' },
  { value: 'sr', label: 'Српски' },
  { value: 'bg', label: 'Български' },
  { value: 'lt', label: 'Lietuvių' },
  { value: 'ka', label: 'ქართული' },
  { value: 'hy', label: 'Հայերեն' },
  { value: 'uz', label: "O'zbek" },
  { value: 'kk', label: 'Қазақша' },
  { value: 'ta', label: 'தமிழ்' },
  { value: 'te', label: 'తెలుగు' },
  { value: 'ml', label: 'മലയാളം' },
  { value: 'km', label: 'ខ្មែរ' },
  { value: 'my', label: 'မြန်မာ' },
];


// ---- Your Dates: important dates with reminders, on-device (+ cloud sync key) ----
type LumenDateCategory = 'family' | 'work' | 'travel' | 'personal' | 'study';
interface LumenDateItem { id: number; title: string; date: string; note: string; remindDays: number; category: LumenDateCategory; }
const DATES_KEY = 'lumenx_dates_v1';
function loadMyDates(): LumenDateItem[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(DATES_KEY) || '[]') as unknown;
    if (!Array.isArray(raw)) return [];
    const cats: LumenDateCategory[] = ['family', 'work', 'travel', 'personal', 'study'];
    return raw.filter((d): d is LumenDateItem => !!d && typeof d === 'object'
      && typeof (d as LumenDateItem).title === 'string' && typeof (d as LumenDateItem).date === 'string')
      .map((d) => ({ id: Number(d.id) || Date.now(), title: d.title, date: d.date, note: typeof d.note === 'string' ? d.note : '', remindDays: Math.max(0, Math.min(30, Number(d.remindDays) || 0)), category: cats.includes(d.category) ? d.category : 'personal' }));
  } catch { return []; }
}
function saveMyDates(list: LumenDateItem[]) {
  try { window.localStorage.setItem(DATES_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}
function daysUntilDate(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return -9999;
  const target = new Date(y, m - 1, d); const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}
function countdownLabel(T: ReturnType<typeof uiText>, n: number): string {
  if (n === 0) return T.dates_today;
  if (n === 1) return T.dates_tomorrow;
  if (n > 1) return T.dates_days_left.replace('{n}', String(n));
  return T.dates_past;
}

function DatesDoor({ language, onChange, onHome, onSettings }: { language: LumenLanguage; onChange: (list: LumenDateItem[]) => void; onHome: () => void; onSettings: () => void }) {
  const T = uiText(language);
  const [list, setList] = useState<LumenDateItem[]>(() => loadMyDates());
  const [editing, setEditing] = useState<LumenDateItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [remindDays, setRemindDays] = useState(1);
  const [category, setCategory] = useState<LumenDateCategory>('personal');
  const [query, setQuery] = useState('');
  const [notifyState, setNotifyState] = useState<string>(() => (typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'));

  const CATS: { key: LumenDateCategory; label: string; Icon: typeof Cake; bg: string }[] = [
    { key: 'family', label: T.dates_cat_family, Icon: Cake, bg: 'linear-gradient(145deg,#fb7185,#e11d48)' },
    { key: 'work', label: T.dates_cat_work, Icon: Briefcase, bg: 'linear-gradient(145deg,#34d399,#059669)' },
    { key: 'travel', label: T.dates_cat_travel, Icon: Plane, bg: 'linear-gradient(145deg,#38bdf8,#2563eb)' },
    { key: 'personal', label: T.dates_cat_personal, Icon: Heart, bg: 'linear-gradient(145deg,#a78bfa,#7c3aed)' },
    { key: 'study', label: T.dates_cat_study, Icon: GraduationCap, bg: 'linear-gradient(145deg,#fbbf24,#d97706)' },
  ];
  const catOf = (k: LumenDateCategory) => CATS.find((c) => c.key === k) ?? CATS[3];

  const commit = (next: LumenDateItem[]) => { setList(next); saveMyDates(next); onChange(next); };
  const sorted = [...list].sort((a, b) => {
    const da = daysUntilDate(a.date); const db = daysUntilDate(b.date);
    if (da >= 0 && db >= 0) return da - db;
    if (da >= 0) return -1;
    if (db >= 0) return 1;
    return db - da;
  });
  const upcoming = sorted.filter((d) => daysUntilDate(d.date) >= 0);
  const q = query.trim().toLowerCase();
  const visible = q ? sorted.filter((d) => d.title.toLowerCase().includes(q) || d.note.toLowerCase().includes(q) || catOf(d.category).label.toLowerCase().includes(q)) : sorted;

  useEffect(() => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const todayKey = new Date().toISOString().slice(0, 10);
    let notified: string[] = [];
    try { notified = JSON.parse(window.localStorage.getItem('lumenx_dates_notified') || '[]') as string[]; } catch { notified = []; }
    const due = loadMyDates().filter((d) => { const n = daysUntilDate(d.date); return n >= 0 && n <= d.remindDays && !notified.includes(`${d.id}:${todayKey}`); });
    due.forEach((d) => {
      try { new Notification(T.dates_title, { body: `${d.title} · ${countdownLabel(T, daysUntilDate(d.date))}` }); } catch { /* ignore */ }
      notified.push(`${d.id}:${todayKey}`);
    });
    if (due.length) { try { window.localStorage.setItem('lumenx_dates_notified', JSON.stringify(notified.slice(-60))); } catch { /* ignore */ } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => { setEditing(null); setTitle(''); setDate(''); setNote(''); setRemindDays(1); setCategory('personal'); setShowForm(true); };
  const openEdit = (item: LumenDateItem) => { setEditing(item); setTitle(item.title); setDate(item.date); setNote(item.note); setRemindDays(item.remindDays); setCategory(item.category); setShowForm(true); };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !date) return;
    if (editing) commit(list.map((d) => (d.id === editing.id ? { ...d, title: title.trim(), date, note: note.trim(), remindDays, category } : d)));
    else commit([...list, { id: Date.now(), title: title.trim(), date, note: note.trim(), remindDays, category }]);
    setShowForm(false); setEditing(null);
  };
  const remove = (id: number) => { commit(list.filter((d) => d.id !== id)); if (editing?.id === id) { setShowForm(false); setEditing(null); } };
  const enableNotify = async () => {
    if (typeof Notification === 'undefined') return;
    try { setNotifyState(await Notification.requestPermission()); } catch { /* ignore */ }
  };
  const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) => {
    try { return new Intl.DateTimeFormat(language === 'dz' ? 'ar-DZ' : language, opts).format(d); } catch { return ''; }
  };
  const fullLabel = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return fmt(new Date(y, m - 1, d), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) || dateStr;
  };

  return (
    <article className="overflow-hidden rounded-[22px] border border-[var(--color-primary)]/25 bg-[#03130c] p-4 shadow-[0_18px_50px_rgba(0,0,0,.45)] sm:p-5" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-dates-door">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[26px] font-extrabold leading-none text-white">{T.dates_title}</h2>
            <span className="rounded-full bg-[var(--color-primary)]/25 px-2.5 py-1 text-[11px] font-bold text-[var(--color-accent)]">{T.dates_upcoming.replace('{n}', String(upcoming.length))}</span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-white/55"><CalendarDays className="h-3.5 w-3.5" strokeWidth={1.8} />{fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <DabdoobImg alt="Dabdoob" className="h-11 w-11 shrink-0 rounded-full border-2 border-[var(--color-primary)]/60 object-cover" />
      </div>

      <label className="mt-4 flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[.05] px-3">
        <Search className="h-4 w-4 shrink-0 text-white/45" strokeWidth={1.9} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={T.dates_search} dir="auto" data-testid="input-dates-search" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40" />
      </label>

      {sorted.length === 0 && !showForm && <p className="mt-5 text-sm leading-6 text-white/60">{T.dates_empty}</p>}

      <div className="mt-3.5 space-y-2.5">
        {visible.map((item) => {
          const n = daysUntilDate(item.date);
          const past = n < 0;
          const nearest = !past && upcoming[0]?.id === item.id;
          const cat = catOf(item.category);
          const Icon = cat.Icon;
          return (
            <div key={item.id} className={`flex items-center gap-3 rounded-2xl border p-3 ${past ? 'border-white/5 bg-white/[.02] opacity-45' : 'border-white/10 bg-white/[.045]'}`} data-testid={`card-date-${item.id}`}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] text-white shadow-lg" style={{ background: cat.bg }}><Icon className="h-6 w-6" strokeWidth={1.9} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold text-white" dir="auto">{item.title}</p>
                <p className="mt-0.5 truncate text-xs text-white/50">{fullLabel(item.date)} • {cat.label}</p>
                {item.note && <p className="mt-0.5 truncate text-xs text-white/40" dir="auto">{item.note}</p>}
                <p className="mt-1 flex items-center gap-1 text-[11px] text-white/40"><Bell className="h-3 w-3 text-[var(--color-accent)]" strokeWidth={1.9} />{item.remindDays === 0 ? T.dates_remind_same : T.dates_remind.replace('{n}', String(item.remindDays))}</p>
              </div>
              <span className={`shrink-0 rounded-xl px-2.5 py-2 text-center text-[11px] font-extrabold leading-tight ${nearest ? 'bg-gradient-to-b from-[var(--color-accent)] to-[var(--color-primary)] text-[#06281a] shadow-[0_6px_20px_rgba(46,178,126,.5)]' : 'bg-[var(--color-primary)]/15 text-[var(--color-accent)]'}`}>{countdownLabel(T, n)}</span>
              <span className="flex shrink-0 flex-col gap-1">
                <button type="button" onClick={() => openEdit(item)} aria-label={T.dates_edit} data-testid={`button-date-edit-${item.id}`} className="grid h-7 w-7 place-items-center rounded-md text-white/50 transition-colors hover:text-white"><Pencil className="h-3.5 w-3.5" strokeWidth={1.8} /></button>
                <button type="button" onClick={() => remove(item.id)} aria-label={T.dates_delete} data-testid={`button-date-delete-${item.id}`} className="grid h-7 w-7 place-items-center rounded-md text-white/50 transition-colors hover:text-red-400"><Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} /></button>
              </span>
            </div>
          );
        })}
      </div>

      {showForm ? (
        <form onSubmit={submit} className="mt-4 space-y-2.5 rounded-2xl border border-[var(--color-primary)]/30 bg-white/[.04] p-4" data-testid="form-date">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={T.dates_title_ph} dir="auto" data-testid="input-date-title" className="h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm text-white outline-none focus:border-[var(--color-primary)]/60" />
          <div className="flex gap-2">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} data-testid="input-date-day" className="h-11 min-w-0 flex-1 rounded-lg border border-white/10 bg-black/30 px-3 text-sm text-white outline-none [color-scheme:dark] focus:border-[var(--color-primary)]/60" />
            <select value={remindDays} onChange={(e) => setRemindDays(Number(e.target.value))} data-testid="select-date-remind" aria-label={T.dates_remind_label} className="h-11 shrink-0 cursor-pointer rounded-lg border border-white/10 bg-black/30 px-2 text-sm text-white outline-none focus:border-[var(--color-primary)]/60">
              {[0, 1, 2, 3, 7, 14, 30].map((d) => <option key={d} value={d}>{d === 0 ? T.dates_remind_same : T.dates_remind.replace('{n}', String(d))}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={T.dates_category}>
            {CATS.map((c) => {
              const Icon = c.Icon;
              return (
                <button key={c.key} type="button" onClick={() => setCategory(c.key)} aria-pressed={category === c.key} data-testid={`button-date-cat-${c.key}`} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${category === c.key ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/20 text-[var(--color-accent)]' : 'border-white/10 text-white/55 hover:text-white'}`}>
                  <span className="grid h-5 w-5 place-items-center rounded-md text-white" style={{ background: c.bg }}><Icon className="h-3 w-3" strokeWidth={2} /></span>{c.label}
                </button>
              );
            })}
          </div>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={T.dates_note_ph} dir="auto" data-testid="input-date-note" className="h-11 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm text-white outline-none focus:border-[var(--color-primary)]/60" />
          <div className="flex gap-2">
            <button type="submit" disabled={!title.trim() || !date} data-testid="button-date-save" className="h-11 flex-1 rounded-xl bg-gradient-to-b from-[var(--color-accent)] to-[var(--color-primary)] text-sm font-bold text-[#06281a] shadow-[0_6px_20px_rgba(46,178,126,.45)] transition-opacity disabled:opacity-50">{T.dates_save}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} data-testid="button-date-cancel" className="h-11 shrink-0 rounded-xl border border-white/15 px-4 text-sm font-medium text-white/60 transition-colors hover:text-white">{T.dates_cancel}</button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={openAdd} data-testid="button-date-add" className="mt-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[var(--color-accent)] to-[var(--color-primary)] text-[16px] font-extrabold text-[#06281a] shadow-[0_10px_30px_rgba(46,178,126,.55)] transition-transform active:scale-[.99]">
          <Plus className="h-5 w-5" strokeWidth={2.6} />{T.dates_add}
        </button>
      )}

      <nav className="mt-4 flex items-end justify-around border-t border-white/[.07] pt-3" data-testid="nav-dates-bottom">
        <button type="button" onClick={onHome} data-testid="button-dates-home" className="flex w-16 flex-col items-center gap-1 text-[11px] font-medium text-white/50 transition-colors hover:text-white"><HomeIcon className="h-5 w-5" strokeWidth={1.9} />{T.dates_home}</button>
        <span className="flex w-16 flex-col items-center gap-1 text-[11px] font-bold text-[var(--color-accent)]"><CalendarDays className="h-5 w-5" strokeWidth={2} />{T.dates_title}<span className="h-1 w-1 rounded-full bg-[var(--color-primary)]" /></span>
        <button type="button" onClick={openAdd} aria-label={T.dates_add} data-testid="button-dates-plus" className="-mt-5 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-b from-[var(--color-accent)] to-[var(--color-primary)] text-[#06281a] shadow-[0_8px_24px_rgba(46,178,126,.55)] transition-transform active:scale-95"><Plus className="h-6 w-6" strokeWidth={2.6} /></button>
        <button type="button" onClick={() => void enableNotify()} data-testid="button-dates-alerts" className={`flex w-16 flex-col items-center gap-1 text-[11px] font-medium transition-colors hover:text-white ${notifyState === 'granted' ? 'text-[var(--color-accent)]' : 'text-white/50'}`}><Bell className="h-5 w-5" strokeWidth={1.9} />{T.dates_alerts}</button>
        <button type="button" onClick={onSettings} data-testid="button-dates-settings" className="flex w-16 flex-col items-center gap-1 text-[11px] font-medium text-white/50 transition-colors hover:text-white"><Settings className="h-5 w-5" strokeWidth={1.9} />{T.nav_settings}</button>
      </nav>
    </article>
  );
}

function TranslatorDoor({ language }: { language: LumenLanguage }) {
  const T = uiText(language);
  const [from, setFrom] = useState<string>('auto');
  const [to, setTo] = useState<LumenLanguage>(language === 'ar' || language === 'dz' ? 'en' : 'ar');
  const [text, setText] = useState('');
  const [imageData, setImageData] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const swap = () => {
    if (from === 'auto') {
      setFrom(to);
      setTo(language);
    } else {
      const previousFrom = from as LumenLanguage;
      setFrom(to);
      setTo(previousFrom);
    }
    if (result) {
      setText(result);
      setResult('');
    }
  };

  const onPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const run = async () => {
    if (busy || (!text.trim() && !imageData)) return;
    setBusy(true);
    setError('');
    try {
      const out = await translateText({ text: text.trim(), from, to, imageData: imageData || undefined, language });
      setResult(out);
    } catch (runError) {
      setError(runError instanceof Error && runError.message ? runError.message : 'Translation failed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const speakResult = () => {
    if (!result || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(result);
    const voice = resolveSpeakVoice(to);
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    else utterance.lang = VOICE_LOCALE[to];
    utterance.pitch = currentVoiceProfile().pitch; utterance.rate = currentVoiceProfile().rate;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-translator-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <Languages className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">{T.nav_translator}</h2>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{T.translator_intro}</p>

      <div className="mt-4 flex items-center gap-2">
        <select value={from} onChange={(event) => setFrom(event.target.value)} className="h-11 min-w-0 flex-1 rounded-lg border border-border/90 bg-background/40 px-2 text-sm text-foreground" data-testid="select-translator-from">
          <option value="auto">{T.detect_lang}</option>
          {LANG_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <button type="button" onClick={swap} aria-label="Swap languages" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-border/90 text-muted-foreground transition-colors hover:text-foreground" data-testid="button-translator-swap">
          <ArrowLeftRight className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <select value={to} onChange={(event) => setTo(event.target.value as LumenLanguage)} className="h-11 min-w-0 flex-1 rounded-lg border border-border/90 bg-background/40 px-2 text-sm text-foreground" data-testid="select-translator-to">
          {LANG_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder={T.translator_placeholder} rows={4} maxLength={4000} className="mt-3 w-full rounded-lg border border-border/90 bg-background/40 px-3 py-2 text-sm leading-6 text-foreground" data-testid="input-translator-text" />

      {imageData && (
        <div className="relative mt-3">
          <img src={imageData} alt="The photo to translate" className="max-h-48 w-full rounded-lg border border-border/60 object-contain" />
          <PrivacyBlurButton src={imageData} onApply={setImageData} language={language} />
          <button type="button" onClick={() => setImageData('')} aria-label="Remove the photo" className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:text-foreground">
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => void run()} disabled={busy || (!text.trim() && !imageData)} className="h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-60" data-testid="button-translator-run">
          {busy ? T.thinking : T.translator_run}
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-11 items-center gap-2 rounded-lg border border-border/90 px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40" data-testid="button-translator-photo">
          <Paperclip className="h-4 w-4" strokeWidth={1.8} />
          {T.translator_photo}
        </button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onPhoto} />
      </div>

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert">{error}</p>
      )}

      {result && (
        <div className="mt-4 rounded-xl border border-primary/25 bg-primary/[.06] px-4 py-3">
          <p className="whitespace-pre-wrap text-sm leading-6 text-foreground" dir="auto">{result}</p>
          <span className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={speakResult} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary" data-testid="button-translator-listen">
              <Volume2 className="h-3 w-3" strokeWidth={1.8} />
              {T.listen}
            </button>
            <button type="button" onClick={() => downloadTextFile('lumen-x-translation.txt', result)} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary" data-testid="button-translator-download">
              <Download className="h-3 w-3" strokeWidth={1.8} />
              {T.download}
            </button>
          </span>
        </div>
      )}
    </article>
  );
}

interface PyodideLike {
  loadPackage: (names: string[]) => Promise<void>;
  runPython: (code: string) => { toJs: (opts?: unknown) => { out: string; err: string | null; imgs: string[] } };
  globals: { set: (name: string, value: unknown) => void };
}

const LAB_RUNNER = [
  'import sys, io, base64, contextlib',
  '_buf = io.StringIO()',
  '_err = None',
  'with contextlib.redirect_stdout(_buf):',
  '    try:',
  "        exec(compile(USER_CODE, '<lab>', 'exec'), {'__name__': '__main__'})",
  '    except Exception as e:',
  '        _err = f"{type(e).__name__}: {e}"',
  '_imgs = []',
  'try:',
  '    import matplotlib.pyplot as _plt',
  '    for _n in _plt.get_fignums():',
  '        _fig = _plt.figure(_n)',
  '        _b = io.BytesIO()',
  "        _fig.savefig(_b, format='png', dpi=110, bbox_inches='tight')",
  '        _imgs.append(base64.b64encode(_b.getvalue()).decode())',
  "    _plt.close('all')",
  'except Exception:',
  '    pass',
  "{'out': _buf.getvalue(), 'err': _err, 'imgs': _imgs}",
].join('\n');

function LabDoor({ language }: { language: LumenLanguage }) {
  const T = uiText(language);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loadingEngine, setLoadingEngine] = useState(false);
  const [running, setRunning] = useState(false);
  const pyRef = useRef<PyodideLike | null>(null);

  const ensureEngine = async (): Promise<PyodideLike> => {
    if (pyRef.current) return pyRef.current;
    setLoadingEngine(true);
    try {
      const w = window as unknown as { loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideLike> };
      if (!w.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('script load failed'));
          document.head.appendChild(script);
        });
      }
      if (!w.loadPyodide) throw new Error('engine unavailable');
      const py = await w.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' });
      await py.loadPackage(['numpy', 'matplotlib']);
      py.runPython("import matplotlib\nmatplotlib.use('Agg')");
      pyRef.current = py;
      return py;
    } finally {
      setLoadingEngine(false);
    }
  };

  const run = async () => {
    const source = code.trim();
    if (!source || running) return;
    setRunning(true);
    setError('');
    setOutput('');
    setImages([]);
    try {
      const py = await ensureEngine();
      py.globals.set('USER_CODE', source);
      const result = py.runPython(LAB_RUNNER);
      const obj = result.toJs({ dict_converter: Object.fromEntries });
      setOutput(obj.out || '');
      setImages((obj.imgs || []).map((b64: string) => `data:image/png;base64,${b64}`));
      if (obj.err) setError(obj.err);
    } catch {
      setError('The code engine could not start. Check your connection and try again.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-lab-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <FlaskConical className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">{T.nav_lab}</h2>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{T.lab_intro}</p>

      <textarea value={code} onChange={(event) => setCode(event.target.value)} placeholder={T.lab_placeholder} rows={9} dir="ltr" spellCheck={false} className="mt-4 w-full rounded-lg border border-border/90 bg-background/40 px-3 py-2 font-mono text-xs leading-5 text-foreground" data-testid="input-lab-code" />
      <button type="button" onClick={() => void run()} disabled={running || loadingEngine || !code.trim()} className="mt-3 h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-60" data-testid="button-lab-run">
        {T.lab_run}
      </button>

      {loadingEngine && (
        <div className="mt-4 flex items-center gap-2.5 text-sm text-muted-foreground" aria-live="polite">
          <span className="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
          {T.lab_loading}
        </div>
      )}

      {error && (
        <pre dir="ltr" className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-destructive/40 bg-destructive/[.06] px-4 py-3 text-left font-mono text-xs leading-5 text-destructive" role="alert">{error}</pre>
      )}

      {(output || images.length > 0) && (
        <div className="mt-4">
          <p className="font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">{T.lab_output}</p>
          {output && (
            <pre dir="ltr" className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-xl border border-border/70 bg-background/35 px-4 py-3 text-left font-mono text-xs leading-5 text-foreground">{output}</pre>
          )}
          {images.map((src, i) => (
            <img key={i} src={src} alt="Chart from your code" className="mt-2 w-full rounded-xl border border-border/70 bg-white" />
          ))}
        </div>
      )}
    </article>
  );
}

function WeatherDoor({ language }: { language: LumenLanguage }) {
  const T = uiText(language);
  const [city, setCity] = useState('');
  const [data, setData] = useState<LumenWeatherResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const name = city.trim();
    if (!name || loading) return;
    setLoading(true);
    setError('');
    try {
      setData(await fetchWeather(name, language));
    } catch (loadError) {
      setError(loadError instanceof Error && loadError.message ? loadError.message : 'Weather could not be loaded. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const cur = data?.current;
  const curKey = cur ? weatherKey(cur.weather_code) : 'w_cloudy';

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-weather-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <CloudSun className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">{T.nav_weather}</h2>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{T.weather_intro}</p>

      <form onSubmit={(event) => void submit(event)} className="mt-4 flex gap-2">
        <input value={city} onChange={(event) => setCity(event.target.value)} placeholder={T.weather_placeholder} className="h-11 min-w-0 flex-1 rounded-lg border border-border/90 bg-background/40 px-3 text-sm text-foreground" data-testid="input-weather-city" />
        <button type="submit" disabled={loading} className="h-11 shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-60" data-testid="button-weather-get">
          {T.weather_get}
        </button>
      </form>

      {loading && (
        <div className="mt-5 flex items-center gap-2.5 text-sm text-muted-foreground" aria-live="polite">
          <span className="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
          {T.thinking}
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert">{error}</p>
      )}

      {data && cur && (
        <div className="mt-5">
          <div className="rounded-xl border border-primary/25 bg-primary/[.06] px-4 py-4">
            <p className="text-sm font-medium text-foreground">{data.name}{data.country ? `, ${data.country}` : ''}</p>
            <p className="mt-1 flex items-center gap-2 text-4xl font-semibold text-foreground">
              <span>{WEATHER_EMOJI[curKey]}</span>
              {Math.round(cur.temperature_2m)}°
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{T[curKey]}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-border/80 px-2.5 py-1">{T.weather_feels}: {Math.round(cur.apparent_temperature)}°</span>
              <span className="rounded-full border border-border/80 px-2.5 py-1">{T.weather_humidity}: {Math.round(cur.relative_humidity_2m)}%</span>
              <span className="rounded-full border border-border/80 px-2.5 py-1">{T.weather_wind}: {Math.round(cur.wind_speed_10m)} km/h</span>
            </div>
          </div>
          <p className="mt-4 font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">{T.weather_days}</p>
          <div className="mt-2 space-y-2">
            {data.daily.time.map((day, i) => {
              const key = weatherKey(data.daily.weather_code[i]);
              return (
                <div key={day} className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/35 px-4 py-2.5 text-sm">
                  <span className="text-muted-foreground">{new Date(`${day}T12:00:00`).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  <span className="flex items-center gap-2 text-foreground"><span>{WEATHER_EMOJI[key]}</span>{T[key]}</span>
                  <span className="text-foreground">{Math.round(data.daily.temperature_2m_min[i])}° – {Math.round(data.daily.temperature_2m_max[i])}°</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
}

function NewsDoor({ language }: { language: LumenLanguage }) {
  const T = uiText(language);
  const [topic, setTopic] = useState<string>('world');
  const [data, setData] = useState<LumenNewsResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async (nextTopic: string) => {
    setTopic(nextTopic);
    setLoading(true);
    setError('');
    try {
      setData(await fetchNews(nextTopic, language));
    } catch (loadError) {
      setError(loadError instanceof Error && loadError.message ? loadError.message : 'News could not be loaded. Try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load('world');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const [chat, setChat] = useState<{ role: 'user' | 'assistant'; text: string; sources?: { title: string; uri: string }[] }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState('');

  const sendChat = async () => {
    const text = chatInput.trim();
    if (!text || chatBusy) return;
    setChatInput('');
    setChatError('');
    const history = chat.slice(-4).map((m) => `${m.role === 'user' ? 'Visitor' : 'Lumen'}: ${m.text.slice(0, 300)}`).join('\n');
    const framed = `You are the chat inside the Your News section of an app. The visitor is asking for news in conversation. Give the LATEST news matching their request, with dates, briefly and clearly.${history ? `\nConversation so far:\n${history}` : ''}\nVisitor's new request: ${text}`;
    setChat((prev) => [...prev, { role: 'user', text }]);
    setChatBusy(true);
    try {
      const res = await researchTopic({ question: framed, language });
      setChat((prev) => [...prev, { role: 'assistant', text: res.answer, sources: res.sources }]);
    } catch (sendError) {
      setChatError(sendError instanceof Error && sendError.message ? sendError.message : 'News could not be loaded. Try again.');
    } finally {
      setChatBusy(false);
    }
  };

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-news-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <Newspaper className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">{T.nav_news}</h2>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{T.news_intro}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {NEWS_TOPIC_KEYS.map((item) => (
          <button key={item.key} type="button" onClick={() => void load(item.key)} data-testid={`button-news-topic-${item.key}`} aria-pressed={topic === item.key} className={topic === item.key ? 'rounded-full bg-primary/15 px-3.5 py-2 text-sm font-medium text-foreground' : 'rounded-full border border-border/90 px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground'}>
            {T[item.labelKey]}
          </button>
        ))}
      </div>

      {loading && (
        <div className="mt-5 flex items-center gap-2.5 text-sm text-muted-foreground" aria-live="polite">
          <span className="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
          {T.thinking}
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert">{error}</p>
      )}

      {data && !loading && (
        <div className="mt-5 space-y-3">
          {data.briefing && (
            <div className="rounded-xl border border-primary/25 bg-primary/[.06] px-4 py-3">
              <p className="font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">{T.news_briefing}</p>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-foreground">{data.briefing}</p>
            </div>
          )}
          {data.items.map((item, i) => (
            <a key={`${item.link}-${i}`} href={item.link} target="_blank" rel="noreferrer" className="block rounded-xl border border-border/70 bg-background/35 px-4 py-3 transition-colors hover:border-primary/40" data-testid={`link-news-item-${i}`}>
              <span className="block text-sm font-medium leading-6 text-foreground">{item.title}</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {item.source}
                {item.publishedAt ? ` · ${new Date(item.publishedAt).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : ''}
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="mt-6 border-t border-border/70 pt-5">
        {chat.length > 0 && (
          <div className="space-y-3">
            {chat.map((m, i) => (
              m.role === 'user' ? (
                <div key={i} className="ml-auto w-fit max-w-[92%] rounded-2xl rounded-br-md bg-primary/15 px-4 py-2.5">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-foreground" dir="auto">{m.text}</p>
                </div>
              ) : (
                <div key={i} className="rounded-2xl rounded-bl-md border border-border/70 bg-background/35 px-4 py-3">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-foreground" dir="auto">{m.text}</p>
                  {m.sources && m.sources.length > 0 && (
                    <ul className="mt-2 space-y-1 border-t border-border/50 pt-2">
                      {m.sources.map((source, si) => (
                        <li key={si} className="text-xs leading-5">
                          <a href={source.uri} target="_blank" rel="noreferrer" className="text-primary underline decoration-primary/40 underline-offset-2 transition-colors hover:decoration-primary" dir="auto">{source.title}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            ))}
          </div>
        )}
        {chatBusy && (
          <div className="mt-4 flex items-center gap-2.5 text-sm text-muted-foreground" aria-live="polite">
            <span className="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
            {T.thinking}
          </div>
        )}
        {chatError && (
          <p className="mt-3 text-sm leading-6 text-destructive" role="alert">{chatError}</p>
        )}
        <div className="mt-4 flex items-center gap-2">
          <input
            value={chatInput}
            onChange={(event) => setChatInput(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void sendChat(); } }}
            data-testid="input-news-chat" dir="auto"
            placeholder={T.followup_ph}
            maxLength={500}
            className="h-11 min-w-0 flex-1 rounded-lg border border-border/90 bg-background/40 px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
          />
          <button type="button" onClick={() => void sendChat()} disabled={!chatInput.trim() || chatBusy} data-testid="button-news-chat-send" aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-all duration-200 hover:bg-primary/90 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50">
            <Send className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </article>
  );
}

function ResearchDoor({
  question,
  result,
  error,
  isResearching,
  onQuestionChange,
  onAnalyze,
  language,
}: {
  question: string;
  result: LumenResearchResult | null;
  error: string;
  isResearching: boolean;
  onQuestionChange: (value: string) => void;
  onAnalyze: () => void;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-research-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <Search className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Your research</h2>
      </div>
      <p dir="ltr" className="mt-3 text-left text-sm leading-6 text-muted-foreground">{T.research_intro}</p>

      <textarea
        value={question}
        onChange={(event) => onQuestionChange(event.target.value)}
        data-testid="input-research-question" dir="ltr"
        placeholder={T.research_ph}
        maxLength={4000}
        rows={3}
        className="mt-5 w-full resize-y rounded-lg border border-border/90 bg-background/40 px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
      />

      <button type="button" onClick={onAnalyze} disabled={!question.trim() || isResearching} data-testid="button-research-analyze" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
        {isResearching ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
            Researching
          </>
        ) : (
          <>
            <Search className="h-4 w-4" strokeWidth={1.9} />
            {T.research_button}
          </>
        )}
      </button>

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-research-error">{error}</p>
      )}

      {result && (
        <div className="mt-5 space-y-3" data-testid="container-research-result">
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">The answer</h3>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-foreground" dir="auto">{result.answer}</p>
          </div>
          {result.sources.length > 0 && (
            <div>
              <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Sources</h3>
              <ul className="mt-1.5 space-y-1.5">
                {result.sources.map((source, index) => (
                  <li key={index} className="text-sm leading-6">
                    <a href={source.uri} target="_blank" rel="noreferrer" className="text-primary underline decoration-primary/40 underline-offset-2 transition-colors hover:decoration-primary" dir="auto">{source.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <QuickActions language={language} text={result.answer} />
          <LevelSection language={language} source={result.answer} />
          <FlashcardsSection language={language} source={result.answer} />
        </div>
      )}
    </article>
  );
}


// ---- Your Ear: the result as a branded image card (official logo) ----
async function shareEarCard(result: LumenEarResult, language: LumenLanguage): Promise<void> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#070907';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 300, 40, W / 2, 300, 680);
  glow.addColorStop(0, 'rgba(52,211,153,0.20)');
  glow.addColorStop(1, 'rgba(52,211,153,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  let logo: HTMLImageElement | null = null;
  try {
    logo = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('logo failed'));
      img.src = '/lumen-logo-clear.png';
    });
  } catch {
    logo = null;
  }
  if (logo) {
    ctx.drawImage(logo, cx - 150, 70, 300, 300);
  } else {
    const cy = 220;
    const s = 72;
    const grad = ctx.createLinearGradient(cx - s, cy - s, cx + s, cy + s);
    grad.addColorStop(0, '#6ee7b7');
    grad.addColorStop(1, 'var(--color-primary)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 38;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - s, cy - s);
    ctx.lineTo(cx + s, cy + s);
    ctx.moveTo(cx + s, cy - s);
    ctx.lineTo(cx - s, cy + s);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4f7f2';
  ctx.font = '700 62px system-ui, sans-serif';
  ctx.fillText('L U M E N   X', cx, 462);
  ctx.fillStyle = '#6ee7b7';
  ctx.font = '600 34px system-ui, sans-serif';
  ctx.fillText(uiText(language).nav_ear, cx, 516);
  ctx.fillStyle = 'color-mix(in srgb, var(--color-accent) 50%, transparent)';
  ctx.fillRect(cx - 60, 552, 120, 3);
  ctx.textAlign = 'left';
  const song = result.song;
  const analysis = result.analysis;
  if (song) {
    ctx.fillStyle = 'rgba(244,247,242,0.55)';
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText('IDENTIFIED BY SOUND FINGERPRINT', 84, 640);
    ctx.fillStyle = '#f4f7f2';
    ctx.font = '700 56px system-ui, sans-serif';
    wrapCardText(ctx, song.title, 84, 716, W - 168, 68, 2);
    ctx.fillStyle = '#e8ede6';
    ctx.font = '400 42px system-ui, sans-serif';
    ctx.fillText(song.artist, 84, 872);
    const meta = [song.album, song.releaseDate ? song.releaseDate.slice(0, 4) : ''].filter(Boolean).join(' • ');
    if (meta) {
      ctx.fillStyle = 'rgba(244,247,242,0.6)';
      ctx.font = '400 32px system-ui, sans-serif';
      ctx.fillText(meta, 84, 928);
    }
    if (analysis.tone.length > 0) {
      ctx.fillStyle = 'rgba(244,247,242,0.75)';
      ctx.font = '400 34px system-ui, sans-serif';
      ctx.fillText('Tone: ' + analysis.tone.join(' • '), 84, 1010);
    }
  } else {
    ctx.fillStyle = '#e8ede6';
    ctx.font = '600 46px system-ui, sans-serif';
    wrapCardText(ctx, analysis.headline, 84, 668, W - 168, 62, 4);
    if (analysis.tone.length > 0) {
      ctx.fillStyle = 'rgba(244,247,242,0.75)';
      ctx.font = '400 34px system-ui, sans-serif';
      ctx.fillText('Tone: ' + analysis.tone.join(' • '), 84, 980);
    }
    ctx.fillStyle = 'rgba(244,247,242,0.75)';
    ctx.font = '400 34px system-ui, sans-serif';
    ctx.fillText('Energy: ' + analysis.energy, 84, 1032);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(244,247,242,0.62)';
  ctx.font = '500 29px system-ui, sans-serif';
  ctx.fillText('lumen-x.onrender.com', cx, H - 106);
  ctx.fillStyle = 'rgba(244,247,242,0.38)';
  ctx.font = '400 25px system-ui, sans-serif';
  ctx.fillText(uiText(language).designed_by, cx, H - 60);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;
  const file = new File([blob], 'lumen-x-ear-result.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean; share?: (data: { files: File[] }) => Promise<void> };
  if (nav.canShare && nav.share && nav.canShare({ files: [file] })) {
    try {
      await nav.share({ files: [file] });
      return;
    } catch {
      /* user closed the share sheet — fall through to download */
    }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'lumen-x-ear-result.png';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function EarDoor({
  audioData,
  fileName,
  result,
  error,
  isAnalyzing,
  onFileChange,
  onAnalyze,
  language,
}: {
  audioData: string | null;
  fileName: string;
  result: LumenEarResult | null;
  error: string;
  isAnalyzing: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onAnalyze: () => void;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  const earFileRef = useRef<HTMLInputElement>(null);
  const isVideo = typeof audioData === 'string' && audioData.startsWith('data:video');
  const analysis = result?.analysis;

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-ear-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <Ear className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Your ear</h2>
      </div>
      <p dir="ltr" className="mt-3 text-left text-sm leading-6 text-muted-foreground">{T.ear_intro}</p>

      <input ref={earFileRef} type="file" accept="audio/*,video/*" onChange={onFileChange} className="hidden" data-testid="input-ear-file" />
      <button type="button" onClick={() => earFileRef.current?.click()} data-testid="button-ear-choose" className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary">
        <Paperclip className="h-4 w-4 text-accent" strokeWidth={1.7} />
        {fileName ? fileName : T.ear_attach}
      </button>

      {audioData && !isVideo && (
        <audio controls src={audioData} className="mt-4 w-full" data-testid="audio-ear-preview" />
      )}
      {audioData && isVideo && (
        <video controls src={audioData} className="mt-4 max-h-64 w-full rounded-xl border border-border/70" data-testid="video-ear-preview" />
      )}

      <button type="button" onClick={onAnalyze} disabled={!audioData || isAnalyzing} data-testid="button-ear-analyze" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
        {isAnalyzing ? T.ear_listening : T.ear_button}
      </button>

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-ear-error">{error}</p>
      )}

      {result?.song && (
        <div className="mt-5 rounded-xl border border-primary/40 bg-primary/[.07] px-4 py-3.5" data-testid="ear-song">
          <span className="font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">Identified by sound fingerprint</span>
          <p className="mt-1.5 text-base font-bold leading-6 text-foreground" dir="auto">{result.song.title}</p>
          <p className="text-sm leading-6 text-foreground" dir="auto">{result.song.artist}</p>
          {(result.song.album || result.song.releaseDate) && (
            <p className="text-sm leading-6 text-muted-foreground" dir="auto">{[result.song.album, result.song.releaseDate ? result.song.releaseDate.slice(0, 4) : ''].filter(Boolean).join(' • ')}</p>
          )}
          {result.song.timecode && (
            <p className="text-xs leading-5 text-muted-foreground">Heard at {result.song.timecode} in your clip</p>
          )}
          {result.song.link && (
            <a href={result.song.link} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-primary underline underline-offset-4">Listen to the song</a>
          )}
        </div>
      )}

      {analysis && (
        <div className="mt-5" data-testid="ear-analysis">
          <p className="text-sm font-semibold leading-6 text-foreground" dir="auto">{analysis.headline}</p>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground" dir="auto">{analysis.description}</p>

          {(analysis.tone.length > 0 || analysis.energy) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {analysis.tone.map((toneWord) => (
                <span key={toneWord} className="rounded-full border border-primary/30 bg-primary/[.08] px-2.5 py-1 text-[11px] font-semibold text-foreground" dir="auto">{toneWord}</span>
              ))}
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">Energy: {analysis.energy}</span>
            </div>
          )}

          {analysis.transcript && (
            <div className="mt-4">
              <span className="font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">What was said{analysis.spokenLanguage ? ' • ' + analysis.spokenLanguage : ''}</span>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-foreground" dir="auto">{analysis.transcript}</p>
            </div>
          )}

          {!result.song && analysis.musicGuess && (
            <div className="mt-4 rounded-xl border border-border/70 bg-background/35 px-4 py-3">
              <span className="font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">Song — best estimate, not verified</span>
              <p className="mt-1.5 text-sm font-semibold leading-6 text-foreground" dir="auto">{analysis.musicGuess.title} — {analysis.musicGuess.artist}</p>
              <p className="text-xs leading-5 text-muted-foreground">Confidence: {analysis.musicGuess.confidence}</p>
            </div>
          )}

          {analysis.voiceGuess && (
            <div className="mt-4 rounded-xl border border-border/70 bg-background/35 px-4 py-3">
              <span className="font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">Voice — best estimate, not verified</span>
              <p className="mt-1.5 text-sm font-semibold leading-6 text-foreground" dir="auto">{analysis.voiceGuess.who}{analysis.voiceGuess.work ? ' — ' + analysis.voiceGuess.work : ''}</p>
              <p className="text-xs leading-5 text-muted-foreground">Confidence: {analysis.voiceGuess.confidence}</p>
            </div>
          )}

          {!result.musicIdEnabled && (
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Music fingerprint is not switched on yet — song names above are estimates only.</p>
          )}

          <button type="button" onClick={() => void shareEarCard(result, language)} data-testid="button-ear-card" className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Share2 className="h-3.5 w-3.5" strokeWidth={1.8} />
            {T.save_image}
          </button>
        </div>
      )}
    </article>
  );
}

function AdvisorDoor({
  situation,
  result,
  error,
  isAdvising,
  onSituationChange,
  onAnalyze,
  language,
}: {
  situation: string;
  result: LumenAdvisorRead | null;
  error: string;
  isAdvising: boolean;
  onSituationChange: (value: string) => void;
  onAnalyze: () => void;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-advisor-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <Compass className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Your genius advisor</h2>
      </div>
      <p dir="ltr" className="mt-3 text-left text-sm leading-6 text-muted-foreground">{T.advisor_intro}</p>

      <textarea
        value={situation}
        onChange={(event) => onSituationChange(event.target.value)}
        data-testid="input-advisor-situation" dir="ltr"
        placeholder={T.advisor_ph}
        maxLength={20000}
        rows={4}
        className="mt-5 w-full resize-y rounded-lg border border-border/90 bg-background/40 px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
      />

      <button type="button" onClick={onAnalyze} disabled={!situation.trim() || isAdvising} data-testid="button-advisor-analyze" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
        {isAdvising ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
            Thinking
          </>
        ) : (
          <>
            <Compass className="h-4 w-4" strokeWidth={1.9} />
            {T.advisor_button}
          </>
        )}
      </button>

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-advisor-error">{error}</p>
      )}

      {result && (
        <div className="mt-5 space-y-3" data-testid="container-advisor-result">
          <div className="rounded-xl border border-primary/25 bg-primary/[.06] px-4 py-3.5">
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">The verdict</h3>
            <p className="mt-1.5 text-sm font-semibold leading-6 text-foreground" dir="auto">{result.verdict}</p>
          </div>
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Why</h3>
            <ul className="mt-1.5 space-y-1.5">
              {result.why.map((reason, index) => (
                <li key={index} className="text-sm leading-6 text-muted-foreground" dir="auto">• {reason}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Your one action</h3>
            <p className="mt-1.5 text-sm font-medium leading-6 text-foreground" dir="auto">{result.theAction}</p>
          </div>
          {result.exactWords && (
            <div>
              <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Say exactly this</h3>
              <p className="mt-1.5 rounded-lg border border-border/70 bg-background/40 px-3.5 py-3 text-sm leading-6 text-foreground" dir="auto">“{result.exactWords}”</p>
            </div>
          )}
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Avoid</h3>
            <ul className="mt-1.5 space-y-1.5">
              {result.avoid.map((item, index) => (
                <li key={index} className="text-sm leading-6 text-muted-foreground" dir="auto">• {item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">If you do nothing</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground" dir="auto">{result.costOfWaiting}</p>
          </div>
        </div>
      )}
    </article>
  );
}


function ShieldDoor({
  text,
  imageData,
  imageName,
  result,
  error,
  isReading,
  isProcessing,
  onTextChange,
  onFileChange,
  onAnalyze,
  onBlurredImage,
  language,
}: {
  text: string;
  imageData: string | null;
  imageName: string;
  result: LumenShieldRead | null;
  error: string;
  isReading: boolean;
  isProcessing: boolean;
  onTextChange: (value: string) => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onAnalyze: () => void;
  onBlurredImage?: (data: string) => void;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  const shieldFileRef = useRef<HTMLInputElement>(null);

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-shield-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <ShieldAlert className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Your shield</h2>
      </div>
      <p dir="ltr" className="mt-3 text-left text-sm leading-6 text-muted-foreground">{T.shield_intro}</p>

      <textarea
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        data-testid="input-shield-text" dir="ltr"
        placeholder={T.shield_ph}
        maxLength={20000}
        rows={4}
        className="mt-5 w-full resize-y rounded-lg border border-border/90 bg-background/40 px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
      />

      <input ref={shieldFileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onFileChange} className="hidden" data-testid="input-shield-image-file" />
      <button type="button" onClick={() => shieldFileRef.current?.click()} disabled={isProcessing} data-testid="button-shield-choose-image" className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-wait disabled:opacity-60">
        <ImagePlus className="h-4 w-4 text-accent" strokeWidth={1.7} />
        {isProcessing ? 'Preparing...' : imageName ? imageName : T.shield_attach}
      </button>

      {imageData && (<>
        <img src={imageData} alt="The screenshot you shared" className="mt-4 max-h-64 w-full rounded-xl border border-border/70 object-contain" data-testid="img-shield-preview" />
        {onBlurredImage && <PrivacyBlurButton src={imageData} onApply={onBlurredImage} language={language} />}
      </>)}

      <button type="button" onClick={onAnalyze} disabled={(!text.trim() && !imageData) || isReading || isProcessing} data-testid="button-shield-analyze" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
        {isReading ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
            {T.shield_checking}
          </>
        ) : (
          <>
            <ShieldAlert className="h-4 w-4" strokeWidth={1.9} />
            {T.shield_button}
          </>
        )}
      </button>

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-shield-error">{error}</p>
      )}

      {result && (
        <div className="mt-5 space-y-3" data-testid="container-shield-result">
          <div
            className={
              result.riskLevel === 'high'
                ? 'rounded-xl border border-destructive/40 bg-destructive/[.08] px-4 py-3.5'
                : result.riskLevel === 'medium'
                  ? 'rounded-xl border border-accent/40 bg-accent/[.08] px-4 py-3.5'
                  : 'rounded-xl border border-primary/30 bg-primary/[.06] px-4 py-3.5'
            }
          >
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Risk / {result.riskLevel}</h3>
            <p className="mt-1.5 text-sm font-semibold leading-6 text-foreground" dir="auto">{result.verdict}</p>
          </div>
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">What kind</h3>
            <p className="mt-1.5 text-sm font-medium leading-6 text-foreground" dir="auto">{result.kind}</p>
          </div>
          {result.signals.length > 0 && (
            <div>
              <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Warning signs</h3>
              <ul className="mt-1.5 space-y-1.5">
                {result.signals.map((signal, index) => (
                  <li key={index} className="text-sm leading-6 text-muted-foreground" dir="auto">• {signal}</li>
                ))}
              </ul>
            </div>
          )}
          {result.evidence.length > 0 && (
            <div>
              <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Evidence</h3>
              <ul className="mt-1.5 space-y-1.5">
                {result.evidence.map((item, index) => (
                  <li key={index} className="text-sm leading-6 text-muted-foreground" dir="auto">“{item}”</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">What to do</h3>
            <ul className="mt-1.5 space-y-1.5">
              {result.whatToDo.map((step, index) => (
                <li key={index} className="text-sm leading-6 text-muted-foreground" dir="auto">{index + 1}. {step}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">How to handle it</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground" dir="auto">{result.howToHandle}</p>
          </div>
        </div>
      )}
    </article>
  );
}

      function ImageDoor({
  imageData,
  imageName,
  question,
  result,
  error,
  isReading,
  isProcessing,
  onFileChange,
  onQuestionChange,
  onAnalyze,
  onBlurredImage,
  language,
}: {
  imageData: string | null;
  imageName: string;
  question: string;
  result: LumenImageRead | null;
  error: string;
  isReading: boolean;
  isProcessing: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onQuestionChange: (value: string) => void;
  onAnalyze: () => void;
  onBlurredImage?: (data: string) => void;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  const doorFileRef = useRef<HTMLInputElement>(null);

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-image-door">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <ScanEye className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">Your image</h2>
      </div>
      <p dir="ltr" className="mt-3 text-left text-sm leading-6 text-muted-foreground">{T.image_intro}</p>

      <input ref={doorFileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onFileChange} className="hidden" data-testid="input-door-image-file" />
      <button type="button" onClick={() => doorFileRef.current?.click()} disabled={isProcessing} data-testid="button-door-choose-image" className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-3.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-wait disabled:opacity-60">
        <ImagePlus className="h-4 w-4 text-accent" strokeWidth={1.7} />
        {isProcessing ? 'Preparing...' : imageName ? imageName : T.image_choose}
      </button>

      {imageData && (<>
        <img src={imageData} alt="The image you shared" className="mt-4 max-h-64 w-full rounded-xl border border-border/70 object-contain" data-testid="img-door-preview" />
        {onBlurredImage && <PrivacyBlurButton src={imageData} onApply={onBlurredImage} language={language} />}
      </>)}

      <input
        type="text"
        value={question}
        onChange={(event) => onQuestionChange(event.target.value)}
        data-testid="input-door-question" dir="ltr"
        placeholder={T.image_q_ph}
        maxLength={2000}
        className="mt-4 h-11 w-full rounded-lg border border-border/90 bg-background/40 px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
      />

      <button type="button" onClick={onAnalyze} disabled={!imageData || isReading || isProcessing} data-testid="button-door-analyze" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
        {isReading ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
            Reading
          </>
        ) : (
          <>
            <ScanEye className="h-4 w-4" strokeWidth={1.9} />
            {T.image_button}
          </>
        )}
      </button>

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-door-error">{error}</p>
      )}

      {result && (
        <div className="mt-5 space-y-3" data-testid="container-door-result">
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">What it is</h3>
            <p className="mt-1.5 text-sm font-medium leading-6 text-foreground" dir="auto">{result.whatItIs}</p>
          </div>
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">Details</h3>
            <ul className="mt-1.5 space-y-1.5">
              {result.details.map((detail, index) => (
                <li key={index} className="text-sm leading-6 text-muted-foreground" dir="auto">• {detail}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-primary/25 bg-primary/[.06] px-4 py-3.5">
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">The verdict</h3>
            <p className="mt-1.5 text-sm font-semibold leading-6 text-foreground" dir="auto">{result.verdict}</p>
          </div>
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">What to do</h3>
            <ul className="mt-1.5 space-y-1.5">
              {result.whatToDo.map((step, index) => (
                <li key={index} className="text-sm leading-6 text-muted-foreground" dir="auto">{index + 1}. {step}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-mono-label text-[9px] uppercase tracking-[.18em] text-accent">How to handle it</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground" dir="auto">{result.howToHandle}</p>
          </div>
        </div>
      )}
    </article>
  );
}

const RTL_LANGS = new Set<LumenLanguage>(['ar', 'dz', 'fa', 'ur', 'he']);

const VOICE_PREFIX: Record<LumenLanguage, string> = {
  ar: 'ar', en: 'en', tr: 'tr', de: 'de', pt: 'pt', ru: 'ru',
  es: 'es', zh: 'zh', ko: 'ko', ja: 'ja', vi: 'vi', dz: 'ar',
  fr: 'fr', it: 'it', nl: 'nl', pl: 'pl', uk: 'uk', hi: 'hi', ur: 'ur', bn: 'bn', id: 'id',
  fa: 'fa', he: 'he', sv: 'sv', el: 'el', cs: 'cs', ro: 'ro', hu: 'hu', th: 'th', az: 'az',
  ms: 'ms', sw: 'sw', am: 'am', no: 'no', da: 'da', fi: 'fi', sk: 'sk', hr: 'hr', sr: 'sr', bg: 'bg', lt: 'lt', ka: 'ka', hy: 'hy', uz: 'uz', kk: 'kk', ta: 'ta', te: 'te', ml: 'ml', km: 'km', my: 'my',
};

const VOICE_LOCALE: Record<LumenLanguage, string> = {
  ar: 'ar-DZ', en: 'en-US', tr: 'tr-TR', de: 'de-DE', pt: 'pt-PT', ru: 'ru-RU',
  es: 'es-ES', zh: 'zh-CN', ko: 'ko-KR', ja: 'ja-JP', vi: 'vi-VN', dz: 'ar-DZ',
  fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', pl: 'pl-PL', uk: 'uk-UA', hi: 'hi-IN', ur: 'ur-PK', bn: 'bn-BD', id: 'id-ID',
  fa: 'fa-IR', he: 'he-IL', sv: 'sv-SE', el: 'el-GR', cs: 'cs-CZ', ro: 'ro-RO', hu: 'hu-HU', th: 'th-TH', az: 'az-AZ',
  ms: 'ms-MY', sw: 'sw-KE', am: 'am-ET', no: 'no-NO', da: 'da-DK', fi: 'fi-FI', sk: 'sk-SK', hr: 'hr-HR', sr: 'sr-RS', bg: 'bg-BG', lt: 'lt-LT', ka: 'ka-GE', hy: 'hy-AM', uz: 'uz-UZ', kk: 'kk-KZ', ta: 'ta-IN', te: 'te-IN', ml: 'ml-IN', km: 'km-KH', my: 'my-MM',
};

const VOICE_SAMPLE: Record<LumenLanguage, string> = {
  ar: 'مرحباً، أنا لومين. أنا هنا لمساعدتك.',
  dz: 'مرحباً، أنا لومين. أنا هنا باش نعاونك.',
  en: 'Hello, I am Lumen. I am here to help you.',
  tr: 'Merhaba, ben Lumen. Sana yardım etmek için buradayım.',
  de: 'Hallo, ich bin Lumen. Ich bin hier, um dir zu helfen.',
  pt: 'Olá, eu sou o Lumen. Estou aqui para te ajudar.',
  ru: 'Привет, я Люмен. Я здесь, чтобы помочь тебе.',
  es: 'Hola, soy Lumen. Estoy aquí para ayudarte.',
  zh: '你好，我是 Lumen。我在这里帮助你。',
  ko: '안녕하세요, 저는 Lumen입니다. 도와드리러 왔습니다.',
  ja: 'こんにちは、Lumenです。お手伝いします。',
  vi: 'Xin chào, tôi là Lumen. Tôi ở đây để giúp bạn.',
  fr: 'Bonjour, je suis Lumen. Je suis là pour vous aider.',
  it: 'Ciao, sono Lumen. Sono qui per aiutarti.',
  nl: 'Hallo, ik ben Lumen. Ik ben hier om je te helpen.',
  pl: 'Cześć, jestem Lumen. Jestem tu, aby ci pomóc.',
  uk: 'Привіт, я Люмен. Я тут, щоб тобі допомогти.',
  hi: 'नमस्ते, मैं Lumen हूँ। मैं आपकी मदद के लिए यहाँ हूँ।',
  ur: 'ہیلو، میں Lumen ہوں۔ میں آپ کی مدد کے لیے حاضر ہوں۔',
  bn: 'হ্যালো, আমি Lumen। আমি আপনাকে সাহায্য করতে এসেছি।',
  id: 'Halo, saya Lumen. Saya di sini untuk membantu Anda.',
  fa: 'سلام، من Lumen هستم. من اینجا هستم تا به شما کمک کنم.',
  he: 'שלום, אני Lumen. אני כאן כדי לעזור לך.',
  sv: 'Hej, jag är Lumen. Jag är här för att hjälpa dig.',
  el: 'Γεια σας, είμαι ο Lumen. Είμαι εδώ για να σας βοηθήσω.',
  cs: 'Ahoj, jsem Lumen. Jsem tu, abych ti pomohl.',
  ro: 'Salut, sunt Lumen. Sunt aici să te ajut.',
  hu: 'Szia, Lumen vagyok. Azért vagyok itt, hogy segítsek.',
  th: 'สวัสดี ฉันคือ Lumen ฉันอยู่ที่นี่เพื่อช่วยคุณ',
  az: 'Salam, mən Lumen. Mən sizə kömək etmək üçün buradayam.',
  ms: 'Halo, saya Lumen. Saya di sini untuk membantu anda.',
  sw: 'Habari, mimi ni Lumen. Niko hapa kukusaidia.',
  am: 'ሰላም፣ እኔ Lumen ነኝ። እርስዎን ለመርዳት እዚህ አለሁ።',
  no: 'Hei, jeg er Lumen. Jeg er her for å hjelpe deg.',
  da: 'Hej, jeg er Lumen. Jeg er her for at hjælpe dig.',
  fi: 'Hei, olen Lumen. Olen täällä auttaakseni sinua.',
  sk: 'Ahoj, som Lumen. Som tu, aby som ti pomohol.',
  hr: 'Bok, ja sam Lumen. Ovdje sam da ti pomognem.',
  sr: 'Здраво, ја сам Лумен. Овде сам да ти помогнем.',
  bg: 'Здравей, аз съм Люмен. Тук съм, за да ти помогна.',
  lt: 'Labas, aš esu Lumen. Esu čia, kad tau padėčiau.',
  ka: 'გამარჯობა, მე ვარ Lumen. მე აქ ვარ, რომ დაგეხმაროთ.',
  hy: 'Բարև, ես Lumen-ն եմ։ Ես այստեղ եմ ձեզ օգնելու համար։',
  uz: 'Salom, men Lumen. Men sizga yordam berish uchun shu yerdaman.',
  kk: 'Сәлем, мен Люменмін. Мен сізге көмектесу үшін осындамын.',
  ta: 'வணக்கம், நான் Lumen. உங்களுக்கு உதவ நான் இங்கே இருக்கிறேன்.',
  te: 'హలో, నేను Lumen. మీకు సహాయం చేయడానికి నేను ఇక్కడ ఉన్నాను.',
  ml: 'ഹലോ, ഞാൻ Lumen ആണ്. നിങ്ങളെ സഹായിക്കാൻ ഞാൻ ഇവിടെയുണ്ട്.',
  km: 'សួស្តី ខ្ញុំគឺ Lumen។ ខ្ញុំនៅទីនេះដើម្បីជួយអ្នក។',
  my: 'မင်္ဂလာပါ၊ ကျွန်တော်က Lumen ပါ။ သင့်ကိုကူညီဖို့ ကျွန်တော်ဒီမှာရှိပါတယ်။',
};

const FEMALE_HINTS = ['female', 'woman', 'zira', 'samantha', 'kate', 'serena', 'moira', 'fiona', 'amelie', 'anna', 'katja', 'luciana', 'filiz'];
const MALE_HINTS = ['male', 'man', 'david', 'daniel', 'george', 'arthur', 'thomas', 'pavel', 'emre', 'jorge'];

function voiceGenderGuess(name: string): 'Female' | 'Male' | '' {
  const n = name.toLowerCase();
  if (FEMALE_HINTS.some((h) => n.includes(h))) return 'Female';
  if (MALE_HINTS.some((h) => n.includes(h))) return 'Male';
  return '';
}

function detectTextLang(text: string): LumenLanguage | null {
  if (/[\u3040-\u30ff]/.test(text)) return 'ja';
  if (/[\u4e00-\u9fff]/.test(text)) return 'zh';
  if (/[\uac00-\ud7af]/.test(text)) return 'ko';
  if (/[\u0590-\u05ff]/.test(text)) return 'he';
  if (/[\u0900-\u097f]/.test(text)) return 'hi';
  if (/[\u0980-\u09ff]/.test(text)) return 'bn';
  if (/[\u0e00-\u0e7f]/.test(text)) return 'th';
  if (/[\u0370-\u03ff]/.test(text)) return 'el';
  if (/[\u0400-\u04ff]/.test(text)) return 'ru';
  if (/[\u1200-\u137f]/.test(text)) return 'am';
  if (/[\u10a0-\u10ff]/.test(text)) return 'ka';
  if (/[\u0530-\u058f]/.test(text)) return 'hy';
  if (/[\u0b80-\u0bff]/.test(text)) return 'ta';
  if (/[\u0c00-\u0c7f]/.test(text)) return 'te';
  if (/[\u0d00-\u0d7f]/.test(text)) return 'ml';
  if (/[\u1780-\u17ff]/.test(text)) return 'km';
  if (/[\u1000-\u109f]/.test(text)) return 'my';
  if (/[\u0600-\u06ff]/.test(text)) return 'ar';
  return null;
}

function speakNow(utterance: SpeechSynthesisUtterance) {
  if (!('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  const speak = () => {
    try { synth.resume(); } catch { /* ignore */ }
    synth.speak(utterance);
  };
  if (synth.speaking || synth.pending) {
    // Android browsers drop an utterance spoken immediately after cancel()
    synth.cancel();
    window.setTimeout(speak, 260);
    return;
  }
  if (synth.getVoices().length === 0) {
    const onVoices = () => {
      synth.removeEventListener('voiceschanged', onVoices);
      speak();
    };
    synth.addEventListener('voiceschanged', onVoices);
    window.setTimeout(() => {
      synth.removeEventListener('voiceschanged', onVoices);
      if (!synth.speaking) speak();
    }, 400);
    return;
  }
  speak();
}

function resolveSpeakVoice(language: LumenLanguage): SpeechSynthesisVoice | null {
  const profile = currentVoiceProfile();
  const picked = pickProfileVoice(profile, language);
  if (picked) return picked;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const all = window.speechSynthesis.getVoices();
  return all[0] ?? null;
}

function DabdoobImg({ alt, className }: { alt: string; className: string }) {
  const [theme, setTheme] = useState<string>(() => {
    try { return window.localStorage.getItem('lumenx_crystal_theme') || 'emerald'; } catch { return 'emerald'; }
  });
  useEffect(() => {
    const onTheme = (event: Event) => setTheme((event as CustomEvent<string>).detail || 'emerald');
    window.addEventListener('lumenx-theme', onTheme);
    return () => window.removeEventListener('lumenx-theme', onTheme);
  }, []);
  return <img src={dabdoobSrcForTheme(theme)} alt={alt} className={className} />;
}

// Ten distinct call voices: five women, five men. Each profile picks a
// different device voice (by gender/name hints in the spoken language) and
// adds its own pitch/rate, so no two profiles sound alike even on a device
// that ships few voices.
interface VoiceProfile { id: string; label: string; gender: 'female' | 'male'; slot: number; pitch: number; rate: number; desc: string }
const VOICE_PROFILES: VoiceProfile[] = [
  { id: 'f1', label: 'Anna', gender: 'female', slot: 0, pitch: 1.12, rate: 1.0, desc: 'Bright and clear' },
  { id: 'f2', label: 'Mira', gender: 'female', slot: 1, pitch: 1.0, rate: 0.96, desc: 'Warm and calm' },
  { id: 'f3', label: 'Elara', gender: 'female', slot: 2, pitch: 0.92, rate: 0.94, desc: 'Soft and deep' },
  { id: 'f4', label: 'Mai', gender: 'female', slot: 3, pitch: 1.22, rate: 1.04, desc: 'Light and cheerful' },
  { id: 'f5', label: 'Valeria', gender: 'female', slot: 4, pitch: 0.86, rate: 0.98, desc: 'Rich and confident' },
  { id: 'm1', label: 'Liam', gender: 'male', slot: 0, pitch: 0.92, rate: 1.0, desc: 'Clear and young' },
  { id: 'm2', label: 'Male 2', gender: 'male', slot: 1, pitch: 0.78, rate: 0.95, desc: 'Deep and calm' },
  { id: 'm3', label: 'Male 3', gender: 'male', slot: 2, pitch: 1.02, rate: 1.03, desc: 'Bright and quick' },
  { id: 'm4', label: 'Male 4', gender: 'male', slot: 3, pitch: 0.68, rate: 0.92, desc: 'Very deep, slow' },
  { id: 'm5', label: 'Male 5', gender: 'male', slot: 4, pitch: 0.85, rate: 0.9, desc: 'Warm and steady' },
];
function currentVoiceProfile(): VoiceProfile {
  try {
    const id = window.localStorage.getItem('lumenx_voice_profile') || '';
    const found = VOICE_PROFILES.find((v) => v.id === id);
    if (found) return found;
    const kind = window.localStorage.getItem('lumenx_voice_kind');
    if (kind === 'male') return VOICE_PROFILES[5];
  } catch { /* ignore */ }
  return VOICE_PROFILES[0];
}
function pickProfileVoice(profile: VoiceProfile, language: LumenLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const all = window.speechSynthesis.getVoices();
  if (all.length === 0) return null;
  const prefix = VOICE_PREFIX[language];
  const inLang = all.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  const pool = inLang.length > 0 ? inLang : all;
  const hints = profile.gender === 'female' ? FEMALE_HINTS : MALE_HINTS;
  const other = profile.gender === 'female' ? MALE_HINTS : FEMALE_HINTS;
  const matched = pool.filter((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
  const neutral = pool.filter((v) => !other.some((h) => v.name.toLowerCase().includes(h)));
  const candidates = matched.length > 0 ? matched : neutral.length > 0 ? neutral : pool;
  return candidates[profile.slot % candidates.length] ?? candidates[0] ?? null;
}

function VoicePicker({ language }: { language: LumenLanguage }) {
  const [selectedId, setSelectedId] = useState<string>(() => currentVoiceProfile().id);
  const [previewId, setPreviewId] = useState<string>('');
  const [, setVoicesReady] = useState(0);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const load = () => setVoicesReady((n) => n + 1);
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);
  if (!('speechSynthesis' in window)) return null;
  const preview = (profile: VoiceProfile) => {
    if (previewId === profile.id) {
      window.speechSynthesis.cancel();
      setPreviewId('');
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(VOICE_SAMPLE[language]);
    const voice = pickProfileVoice(profile, language);
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.pitch = profile.pitch;
    u.rate = profile.rate;
    u.onend = () => setPreviewId('');
    u.onerror = () => setPreviewId('');
    setPreviewId(profile.id);
    window.setTimeout(() => window.speechSynthesis.speak(u), 120);
  };
  const choose = (profile: VoiceProfile) => {
    setSelectedId(profile.id);
    try {
      window.localStorage.setItem('lumenx_voice_profile', profile.id);
      window.localStorage.setItem('lumenx_voice_kind', profile.gender);
      window.localStorage.removeItem('lumenx_voice_uri');
    } catch { /* ignore */ }
  };
  const group = (gender: 'female' | 'male', title: string) => (
    <div className="mt-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="mt-1.5 grid grid-cols-1 gap-1.5">
        {VOICE_PROFILES.filter((v) => v.gender === gender).map((profile) => {
          const active = selectedId === profile.id;
          return (
            <div key={profile.id} className={active ? 'flex items-center gap-2 rounded-lg bg-primary/15 px-3 py-2' : 'flex items-center gap-2 rounded-lg border border-border/90 px-3 py-2'}>
              <button type="button" onClick={() => choose(profile)} data-testid={`button-voice-profile-${profile.id}`} aria-pressed={active} className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="block truncate text-sm font-medium text-foreground">{profile.label}</span>
                <span className="block text-[11px] text-muted-foreground">{profile.desc}</span>
              </button>
              <button type="button" onClick={() => preview(profile)} data-testid={`button-voice-preview-${profile.id}`} aria-label={`Preview ${profile.label}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {previewId === profile.id ? <VolumeX className="h-4 w-4" strokeWidth={1.8} /> : <Volume2 className="h-4 w-4" strokeWidth={1.8} />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <div className="mt-4">
      <p className="text-sm font-medium text-foreground">Call voice — 10 voices</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">Five women and five men, each one different. Tap to use it, preview to hear it. Exact sound depends on the voices installed on this device.</p>
      {group('female', 'Women')}
      {group('male', 'Men')}
    </div>
  );
}

// ---- Share an answer as a branded image card ----
function wrapCardText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number): void {
  const paragraphs = text.split('\n');
  let line = '';
  let lines = 0;
  const drawLine = (value: string) => {
    ctx.fillText(value, x, y + lines * lineHeight);
    lines += 1;
  };
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      if (lines < maxLines) lines += 1;
      continue;
    }
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        if (lines >= maxLines) return;
        drawLine(line);
        line = word;
      } else {
        line = test;
      }
      if (lines >= maxLines) return;
    }
    if (line) {
      if (lines >= maxLines) return;
      drawLine(line);
      line = '';
    }
  }
}

async function shareAnswerAsImage(text: string, language: LumenLanguage): Promise<void> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#070907';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 300, 40, W / 2, 300, 680);
  glow.addColorStop(0, 'rgba(52,211,153,0.20)');
  glow.addColorStop(1, 'rgba(52,211,153,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  let logo: HTMLImageElement | null = null;
  try {
    logo = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('logo failed'));
      img.src = '/lumen-logo-clear.png';
    });
  } catch {
    logo = null;
  }
  if (logo) {
    ctx.drawImage(logo, cx - 150, 70, 300, 300);
  } else {
    const cy = 220;
    const s = 72;
    const grad = ctx.createLinearGradient(cx - s, cy - s, cx + s, cy + s);
    grad.addColorStop(0, '#6ee7b7');
    grad.addColorStop(1, 'var(--color-primary)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 38;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - s, cy - s);
    ctx.lineTo(cx + s, cy + s);
    ctx.moveTo(cx + s, cy - s);
    ctx.lineTo(cx - s, cy + s);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4f7f2';
  ctx.font = '700 62px system-ui, sans-serif';
  ctx.fillText('L U M E N   X', cx, 462);
  ctx.fillStyle = '#6ee7b7';
  ctx.font = '600 34px system-ui, sans-serif';
  ctx.fillText(uiText(language).tagline, cx, 516);
  ctx.fillStyle = 'color-mix(in srgb, var(--color-accent) 50%, transparent)';
  ctx.fillRect(cx - 60, 552, 120, 3);
  const body = text.length > 640 ? text.slice(0, 640).trimEnd() + '…' : text;
  ctx.fillStyle = '#e8ede6';
  ctx.font = '400 41px system-ui, sans-serif';
  ctx.textAlign = 'left';
  wrapCardText(ctx, body, 84, 668, W - 168, 63, 9);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(244,247,242,0.62)';
  ctx.font = '500 29px system-ui, sans-serif';
  ctx.fillText('lumen-x.onrender.com', cx, H - 106);
  ctx.fillStyle = 'rgba(244,247,242,0.38)';
  ctx.font = '400 25px system-ui, sans-serif';
  ctx.fillText(uiText(language).designed_by, cx, H - 60);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;
  const file = new File([blob], 'lumen-x-answer.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean; share?: (data: { files: File[] }) => Promise<void> };
  if (nav.canShare && nav.share && nav.canShare({ files: [file] })) {
    try {
      await nav.share({ files: [file] });
      return;
    } catch {
      /* user closed the share sheet — fall through to download */
    }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'lumen-x-answer.png';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---- File reading (Your Chat attachments: PDF + text files) ----
type PdfJsLibLike = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: ArrayBuffer }) => {
    promise: Promise<{
      numPages: number;
      getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: Array<{ str?: string }> }> }>;
    }>;
  };
};
let pdfJsPromise: Promise<PdfJsLibLike> | null = null;
function loadPdfJs(): Promise<PdfJsLibLike> {
  if (!pdfJsPromise) {
    pdfJsPromise = new Promise((resolve, reject) => {
      const w = window as unknown as { pdfjsLib?: PdfJsLibLike };
      if (w.pdfjsLib) { resolve(w.pdfjsLib); return; }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        if (w.pdfjsLib) {
          w.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          resolve(w.pdfjsLib);
        } else reject(new Error('unavailable'));
      };
      script.onerror = () => reject(new Error('unavailable'));
      document.head.appendChild(script);
    });
  }
  return pdfJsPromise;
}

const FILE_TEXT_LIMIT = 9000;
async function extractFileText(file: File): Promise<string> {
  let raw = '';
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    const pdfjs = await loadPdfJs();
    const data = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i += 1) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str ?? '').join(' '));
    }
    raw = pages.join('\n');
  } else {
    raw = await file.text();
  }
  const clean = raw.trim();
  if (!clean) throw new Error('empty');
  return clean.length > FILE_TEXT_LIMIT ? clean.slice(0, FILE_TEXT_LIMIT) + '\n[... the rest of the file was cut off ...]' : clean;
}

function fmtMsgTime(at: number, language: LumenLanguage): string {
  try {
    const tag = language === 'dz' ? 'ar-DZ' : language;
    const d = new Date(at);
    const now = new Date();
    const time = new Intl.DateTimeFormat(tag, { hour: '2-digit', minute: '2-digit' }).format(d);
    if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) return time;
    return `${new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short' }).format(d)} · ${time}`;
  } catch { return ''; }
}

function GeneralChat({
  messages,
  input,
  onInputChange,
  onSend,
  onSendExample,
  onSendVoice,
  onSendFile,
  onSendImage,
  onSendVideo,
  onClearHistory,
  onRegenerate,
  onEditMessage,
  isSending,
  error,
  language,
}: {
  messages: LumenChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onSendExample: (text: string) => void;
  onSendVoice: (text: string, audioUrl: string, lang?: LumenLanguage, inCall?: boolean) => void;
  onSendFile: (text: string, fileName: string, fileText: string) => void;
  onSendImage: (text: string, imageData: string) => void;
  onSendVideo: (text: string, videoData: string) => void;
  onClearHistory: () => void;
  onRegenerate: () => void;
  onEditMessage: (index: number) => void;
  isSending: boolean;
  error: string;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  const handleTalkSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pendingFile) {
      onSendFile(input.trim(), pendingFile.name, pendingFile.text);
      setPendingFile(null);
      return;
    }
    if (pendingImage) {
      onSendImage(input.trim(), pendingImage.data);
      setPendingImage(null);
      return;
    }
    if (pendingVideo) {
      onSendVideo(input.trim(), pendingVideo.data);
      setPendingVideo(null);
      return;
    }
    onSend();
  };

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const discardRecordingRef = useRef(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const transcriptRef = useRef('');
  const speechAvailable =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const [pendingFile, setPendingFile] = useState<{ name: string; text: string } | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingImage, setPendingImage] = useState<{ name: string; data: string } | null>(null);
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingVideo, setPendingVideo] = useState<{ name: string; data: string } | null>(null);

  const handleVideoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setFileError('That file is not a video. Try an MP4, WEBM, or MOV.');
      return;
    }
    if (file.size > 7 * 1024 * 1024) {
      setFileError('That video is too large — 7 MB maximum. A short clip works best.');
      return;
    }
    setFileError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPendingImage(null);
        setPendingVideo({ name: file.name, data: reader.result });
      }
    };
    reader.onerror = () => setFileError('That video could not be read. Try another clip.');
    reader.readAsDataURL(file);
  };

  const handleMediaChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      handleVideoChange(event);
      return;
    }
    void handleImageChange(event);
  };

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFileError('That file is not an image. Try a PNG, JPG, or WEBP.');
      return;
    }
    setIsPreparingImage(true);
    setFileError('');
    try {
      const prepared = await prepareImageForAnalysis(file);
      setPendingVideo(null);
      setPendingImage({ name: file.name, data: prepared });
    } catch {
      setFileError('That image could not be prepared. Try a JPG, PNG, or WEBP under 10 MB.');
    } finally {
      setIsPreparingImage(false);
    }
  };

  const handleAttachChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setFileError('That file is too large — 10 MB maximum.');
      return;
    }
    setIsReadingFile(true);
    setFileError('');
    try {
      const text = await extractFileText(file);
      setPendingFile({ name: file.name, text });
    } catch (readError) {
      setFileError(readError instanceof Error && readError.message === 'empty' ? 'No readable text was found in that file.' : 'Lumen could not read that file. Try a PDF or a text file.');
    } finally {
      setIsReadingFile(false);
    }
  };

  const [analysisText, setAnalysisText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const runAnalysis = async () => {
    if (isAnalyzing || messages.length < 2) return;
    setIsAnalyzing(true);
    setAnalysisText('');
    const instruction = 'Analyze this whole conversation as one piece: (1) what it is really about beneath the surface, (2) the patterns that repeat, (3) what seems avoided or unsaid, (4) one clear next step. Be specific to this conversation, never generic. Answer in the same language as the conversation.';
    const reqMessages: LumenChatMessage[] = [
      ...messages.map((m) => ({ role: m.role, text: m.text })),
      { role: 'user', text: instruction },
    ];
    let streamed = '';
    try {
      const reply = await generalChatStream({ messages: reqMessages, language }, (chunk) => {
        streamed += chunk;
        setAnalysisText(streamed);
      });
      setAnalysisText(reply);
    } catch {
      try {
        const reply = await generalChat({ messages: reqMessages, language });
        setAnalysisText(reply);
      } catch {
        setAnalysisText('Lumen could not analyze this conversation. Check your connection and try again.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const stopRecording = () => {
    clearVad();
    recognitionRef.current?.stop();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
    setIsRecording(false);
  };

  const startRecording = async () => {
    setCallNotice('');
    transcriptRef.current = '';
    chunksRef.current = [];
    let recorder: MediaRecorder | null = null;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size > 0) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (discardRecordingRef.current) { discardRecordingRef.current = false; return; }
        const blob = new Blob(chunksRef.current, { type: recorder?.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setIsTranscribing(true);
        const reader = new FileReader();
        reader.onload = async () => {
          let sent = false;
          try {
            if (typeof reader.result === 'string') {
              const heard = await transcribeAudio(reader.result);
              if (heard.transcript) {
                emptyRelistenRef.current = 0;
                onSendVoice(heard.transcript, url, heard.language ?? undefined, voiceModeRef.current);
                sent = true;
              }
            }
          } catch { /* fall back to the browser transcript below */ }
          if (!sent) {
            const text = transcriptRef.current.trim();
            if (text) onSendVoice(text, url, undefined, voiceModeRef.current);
            else if (voiceModeRef.current && !callMutedRef.current && emptyRelistenRef.current < 1) {
              emptyRelistenRef.current += 1;
              window.setTimeout(() => { if (voiceModeRef.current && !callMutedRef.current) void startRecording(); }, 300);
            }
            else setFileError(T.voice_fail);
          }
          setIsTranscribing(false);
        };
        reader.onerror = () => {
          const text = transcriptRef.current.trim();
          if (text) onSendVoice(text, url, undefined, voiceModeRef.current);
          setIsTranscribing(false);
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
    } catch {
      recorderRef.current = null;
    }
    const RecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!RecognitionCtor && !recorder) return;
    if (RecognitionCtor) {
      const recognition = new RecognitionCtor();
      recognitionRef.current = recognition;
      recognition.lang = VOICE_LOCALE[language];
      recognition.interimResults = false;
      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) transcriptRef.current = transcriptRef.current ? `${transcriptRef.current} ${transcript}` : transcript;
      };
      recognition.onend = () => {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
        setIsRecording(false);
      };
      recognition.onerror = () => {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
        setIsRecording(false);
      };
      recognition.start();
    }
    setIsRecording(true);
    if (!RecognitionCtor && streamRef.current) {
      try {
        const ctx = new AudioContext();
        const source = ctx.createMediaStreamSource(streamRef.current);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        const data = new Uint8Array(analyser.fftSize);
        const startedAt = Date.now();
        let lastLoudAt = 0;
        let loudMs = 0;
        let lastTick = startedAt;
        const timer = window.setInterval(() => {
          if (!recorderRef.current || recorderRef.current.state === 'inactive') { clearVad(); return; }
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
          const rms = Math.sqrt(sum / data.length);
          const now = Date.now();
          if (rms > 0.03) { lastLoudAt = now; loudMs += now - lastTick; }
          lastTick = now;
          if ((lastLoudAt > 0 && loudMs > 250 && now - lastLoudAt > 1400 && now - startedAt > 1200) || now - startedAt > 30000) {
            clearVad();
            stopRecording();
          }
        }, 150);
        vadRef.current = { ctx, timer };
      } catch { /* silence detection is an enhancement only */ }
    }
  };

  const toggleVoice = () => {
    if (isRecording) { stopRecording(); return; }
    void startRecording();
  };

  const toggleSpeak = (index: number, text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (speakingIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }
    const tagged = messages[index]?.voiceLang;
    const detected = detectTextLang(text);
    const spokenLang: LumenLanguage =
      tagged && tagged in VOICE_LOCALE
        ? (tagged as LumenLanguage)
        : detected === 'ar' && (language === 'ar' || language === 'dz' || language === 'fa' || language === 'ur')
          ? language
          : detected === 'ru' && (language === 'ru' || language === 'uk')
            ? language
            : (detected ?? language);
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = resolveSpeakVoice(spokenLang);
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    else utterance.lang = VOICE_LOCALE[spokenLang];
    utterance.pitch = currentVoiceProfile().pitch; utterance.rate = currentVoiceProfile().rate;
    const startedAt = Date.now();
    let retried = false;
    const finishSpeak = () => {
      if (!retried && Date.now() - startedAt < 700 && text.trim().length > 20) {
        retried = true;
        const retry = new SpeechSynthesisUtterance(text);
        retry.lang = utterance.lang;
        retry.onend = () => setSpeakingIndex(null);
        retry.onerror = () => setSpeakingIndex(null);
        window.setTimeout(() => speakNow(retry), 260);
        return;
      }
      setSpeakingIndex(null);
    };
    utterance.onend = finishSpeak;
    utterance.onerror = finishSpeak;
    setSpeakingIndex(index);
    speakNow(utterance);
  };

  const [voiceMode, setVoiceMode] = useState(false);
  const voiceModeRef = useRef(false);
  const spokenIdxRef = useRef(-1);
  const [callOpen, setCallOpen] = useState(false);
  const [callMuted, setCallMuted] = useState(false);
  const callMutedRef = useRef(false);
  const [callSpeaking, setCallSpeaking] = useState(false);
  const callSpeakingRef = useRef(false);
  const bargeRecognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const stopBargeListener = () => {
    try { bargeRecognitionRef.current?.stop(); } catch { /* ignore */ }
    bargeRecognitionRef.current = null;
  };
  const [callNotice, setCallNotice] = useState('');
  const vadRef = useRef<{ ctx: AudioContext; timer: number } | null>(null);
  const emptyRelistenRef = useRef(0);
  const clearVad = () => {
    if (vadRef.current) {
      window.clearInterval(vadRef.current.timer);
      void vadRef.current.ctx.close().catch(() => undefined);
      vadRef.current = null;
    }
  };

  const capSpoken = (value: string) => {
    const clean = value.replace(/[*#_`>\[\]]/g, '').replace(/\s+/g, ' ').trim();
    if (clean.length <= 300) return clean;
    const sentences = clean.match(/[^.!?\u061f]+[.!?\u061f]+/g) ?? [];
    let out = '';
    for (const sentence of sentences) {
      if ((out + sentence).length > 300) break;
      out += sentence;
      if (out.length > 140) break;
    }
    return (out || clean.slice(0, 300)).trim();
  };

  // Barge-in: while Dabdoob is speaking in a call, the user can cut in by
  // voice (mic recognition) or by tapping Stop / the mic. TTS stops at once
  // and listening starts immediately.
  const interruptCallSpeech = () => {
    if (!callSpeakingRef.current) return;
    callSpeakingRef.current = false;
    stopBargeListener();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setCallSpeaking(false);
    if (voiceModeRef.current && !callMutedRef.current) {
      window.setTimeout(() => { if (voiceModeRef.current && !callMutedRef.current) void startRecording(); }, 200);
    }
  };
  const startBargeListener = (spokenText: string) => {
    stopBargeListener();
    const RecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!RecognitionCtor) return;
    try {
      const recognition = new RecognitionCtor();
      bargeRecognitionRef.current = recognition;
      recognition.lang = VOICE_LOCALE[language];
      recognition.interimResults = true;
      const startedAt = Date.now();
      const spokenNorm = spokenText.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff ]/g, ' ');
      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        if (Date.now() - startedAt < 900) return; // ignore the first echo of our own voice
        const transcript = (event.results?.[0]?.[0]?.transcript ?? '').trim().toLowerCase();
        if (transcript.length < 3) return;
        // Ignore recognition that is just hearing Dabdoob's own sentence.
        const words = transcript.split(/\s+/).filter((w) => w.length > 2);
        const echoWords = words.filter((w) => spokenNorm.includes(w)).length;
        if (words.length > 0 && echoWords / words.length > 0.8) return;
        interruptCallSpeech();
      };
      recognition.onend = () => { if (bargeRecognitionRef.current === recognition) bargeRecognitionRef.current = null; };
      recognition.onerror = () => { if (bargeRecognitionRef.current === recognition) bargeRecognitionRef.current = null; };
      recognition.start();
    } catch { /* barge-in by voice is best-effort; tap Stop always works */ }
  };

  const speakForVoiceMode = (text: string, taggedLang: LumenLanguage | undefined, onEnd: () => void) => {
    if (!('speechSynthesis' in window)) { onEnd(); return; }
    const detected = detectTextLang(text);
    const spokenLang: LumenLanguage =
      taggedLang && taggedLang in VOICE_LOCALE
        ? taggedLang
        : detected === 'ar' && (language === 'ar' || language === 'dz' || language === 'fa' || language === 'ur')
          ? language
          : detected === 'ru' && (language === 'ru' || language === 'uk')
            ? language
            : (detected ?? language);
    const spoken = capSpoken(text);
    const utterance = new SpeechSynthesisUtterance(spoken);
    const voice = resolveSpeakVoice(spokenLang);
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    else utterance.lang = VOICE_LOCALE[spokenLang];
    utterance.pitch = currentVoiceProfile().pitch; utterance.rate = currentVoiceProfile().rate;
    let ended = false;
    let retriedSpeak = false;
    let speakStartedAt = Date.now();
    const armWatchdog = () => window.setTimeout(() => finish(), Math.min(20000, 3000 + spoken.length * 90));
    let watchdog = armWatchdog();
    const finish = (event?: { error?: string }) => {
      if (ended) return;
      if (!retriedSpeak && Date.now() - speakStartedAt < 700 && spoken.length > 20) {
        retriedSpeak = true;
        window.clearTimeout(watchdog);
        const retry = new SpeechSynthesisUtterance(spoken);
        retry.lang = VOICE_LOCALE[spokenLang];
        retry.onend = () => finish();
        retry.onerror = (e) => finish(e as { error?: string });
        speakStartedAt = Date.now();
        watchdog = armWatchdog();
        window.setTimeout(() => speakNow(retry), 260);
        return;
      }
      ended = true;
      callSpeakingRef.current = false;
      stopBargeListener();
      window.clearTimeout(watchdog);
      if (event?.error && ['synthesis-failed', 'not-allowed', 'language-unavailable', 'voice-unavailable', 'audio-busy'].includes(event.error)) {
        setCallNotice(uiText(language).voice_fail);
      }
      onEnd();
    };
    utterance.onend = () => finish();
    utterance.onerror = (event) => finish(event as { error?: string });
    callSpeakingRef.current = true;
    if (!callMutedRef.current) startBargeListener(spoken);
    speakNow(utterance);
  };

  useEffect(() => {
    if (!voiceMode || isSending || isRecording || isTranscribing) return;
    const idx = messages.length - 1;
    const last = messages[idx];
    if (!last || last.role !== 'assistant' || !last.text || last.artUrl) return;
    if (spokenIdxRef.current === idx) return;
    spokenIdxRef.current = idx;
    const timer = setTimeout(() => {
      if (!voiceModeRef.current) return;
      setCallSpeaking(true);
      speakForVoiceMode(last.text, last.voiceLang as LumenLanguage | undefined, () => {
        setCallSpeaking(false);
        if (voiceModeRef.current && !callMutedRef.current) void startRecording();
      });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, isSending, isRecording, isTranscribing, voiceMode]);

  const openCall = () => {
    emptyRelistenRef.current = 0;
    setCallNotice('');
    if ('speechSynthesis' in window) {
      try {
        const unlock = new SpeechSynthesisUtterance(' ');
        unlock.volume = 0;
        window.speechSynthesis.speak(unlock);
      } catch { /* synthesis unlock is best-effort */ }
    }
    setCallOpen(true);
    setCallMuted(false);
    callMutedRef.current = false;
    setVoiceMode(true);
    voiceModeRef.current = true;
    const idx = messages.length - 1;
    const last = messages[idx];
    if (!last || last.role !== 'assistant' || spokenIdxRef.current === idx) {
      void startRecording();
    }
  };

  const endCall = () => {
    setCallOpen(false);
    setVoiceMode(false);
    voiceModeRef.current = false;
    setCallSpeaking(false);
    callSpeakingRef.current = false;
    stopBargeListener();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (isRecording) {
      discardRecordingRef.current = true;
      stopRecording();
    }
  };

  const toggleCallMute = () => {
    const next = !callMuted;
    setCallMuted(next);
    callMutedRef.current = next;
    if (next) {
      if (isRecording) {
        discardRecordingRef.current = true;
        stopRecording();
      }
    } else if (!isRecording && !isSending && !isTranscribing && !callSpeaking) {
      void startRecording();
    }
  };

  const handleCallMic = () => {
    if (isRecording) { stopRecording(); return; }
    if (callSpeaking) { interruptCallSpeech(); return; }
    if (isSending || isTranscribing) return;
    if (callMuted) {
      setCallMuted(false);
      callMutedRef.current = false;
    }
    void startRecording();
  };

  let lastAssistantIdx = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant') { lastAssistantIdx = i; break; }
  }
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user' && (m.displayText ?? m.text).trim());
  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant' && m.text.trim() && !m.artUrl);
  const workingDots = (
    <span className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" style={{ animationDelay: '150ms' }} />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" style={{ animationDelay: '300ms' }} />
    </span>
  );

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" style={{ backgroundImage: 'radial-gradient(ellipse 75% 340px at 50% 0%, color-mix(in srgb, var(--color-accent) 13%, transparent), transparent 70%)' }} dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-general-chat">
      <div className="relative flex flex-col items-center pt-2 text-center">
        <DabdoobImg alt="Lumen X" className="h-24 w-24 rounded-full border-2 border-primary object-cover shadow-[0_0_50px_rgba(125,228,173,0.25)]" />
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/40 px-6 py-3">
          <h2 className="font-bubble text-xl font-bold leading-tight text-white">Dabdoob</h2>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-white/60">
            {isSending ? (<>{workingDots}<span>{T.is_working}</span></>) : (<span>{T.tagline}</span>)}
          </p>
          <p className="font-bubble mt-1.5 text-[13px] font-semibold leading-snug text-primary">{T.dabdoob_motto}</p>
        </div>
        <button type="button" onClick={onClearHistory} data-testid="button-talk-new-top" aria-label={T.nav_new_chat} className="absolute left-0 top-0 grid h-11 w-11 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40">
          <Plus className="h-5 w-5" strokeWidth={1.9} />
        </button>
        {speechAvailable && (
          <button type="button" onClick={openCall} data-testid="button-talk-call" aria-label={T.voice_mode} className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5">
            <Phone className="h-5 w-5" strokeWidth={1.9} />
          </button>
        )}
      </div>
      {messages.length === 0 && (
        <>
          <p className="mt-4 text-center text-sm leading-6 text-muted-foreground">{T.chat_intro}</p>
          <div className="mt-5" data-testid="ready-examples">
            <p className="mb-2.5 flex items-center justify-center gap-1.5 text-center font-mono-label text-[9px] uppercase tracking-[.2em] text-primary">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
              {T.examples_title}
            </p>
            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
              {([
                { label: T.ex_shield_label, text: T.ex_shield_text, Icon: ShieldAlert, id: 'shield' },
                { label: T.ex_long_label, text: T.ex_long_text, Icon: ScrollText, id: 'long' },
                { label: T.ex_study_label, text: T.ex_study_text, Icon: GraduationCap, id: 'study' },
                { label: T.ex_plan_label, text: T.ex_plan_text, Icon: Compass, id: 'plan' },
              ] as const).map(({ label, text, Icon, id }) => (
                <button
                  key={id}
                  type="button"
                  disabled={isSending}
                  onClick={() => onSendExample(text)}
                  data-testid={`button-example-${id}`}
                  className="group flex items-center gap-2.5 rounded-2xl border border-primary/35 bg-gradient-to-br from-primary/[.14] to-primary/[.04] px-3.5 py-3 text-left shadow-[0_10px_30px_-18px_rgba(46,178,126,.9)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/70 hover:from-primary/[.22] active:translate-y-0 disabled:cursor-wait disabled:opacity-60"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-primary)] text-[#06251a] shadow-[inset_0_1px_0_rgba(255,255,255,.45)]">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] font-semibold leading-5 text-foreground" dir="auto">{label}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {messages.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {messages.length >= 2 && (
            <button type="button" onClick={() => void runAnalysis()} disabled={isAnalyzing} data-testid="button-talk-analyze" className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/[.08] px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/60 disabled:opacity-50">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
              {isAnalyzing ? T.analyzing : T.analyze_convo}
            </button>
          )}
        </div>
      )}

      {(analysisText || isAnalyzing) && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-primary/[.05] px-3.5 py-3" data-testid="panel-talk-analysis">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">
              <Sparkles className="h-3 w-3" strokeWidth={1.8} />
              Analysis
            </span>
            <button type="button" onClick={() => setAnalysisText('')} aria-label="Close the analysis" className="grid h-6 w-6 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground">
              <X className="h-3 w-3" strokeWidth={2} />
            </button>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-6 text-foreground" dir="auto">{analysisText || 'Analyzing…'}</p>
        </div>
      )}

      {messages.length > 0 && (
        <div className="mt-5 space-y-2.5" data-testid="list-talk-messages">
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={
                message.role === 'user'
                  ? 'lumen-user-bubble rounded-[22px] px-4 py-3 text-sm font-semibold leading-6 text-primary-foreground'
                  : 'rounded-[22px] bg-[#17191c] px-4 py-3 text-sm leading-6 text-white/90'
              }
            >
              <span className={message.role === 'user' ? 'mb-1.5 flex items-center justify-between gap-2 font-mono-label text-[8px] uppercase tracking-[.16em] text-black/50' : 'mb-1.5 flex items-center justify-between gap-2 font-mono-label text-[8px] uppercase tracking-[.16em] text-white/40'}>
                <span>{message.role === 'user' ? T.you : T.lumen}</span>
                {typeof message.at === 'number' && (<span className="text-[9px] normal-case tracking-normal opacity-80">{fmtMsgTime(message.at, language)}</span>)}
              </span>
              {message.audioUrl && (
                <audio controls src={message.audioUrl} className="mb-2 w-full" data-testid={`audio-talk-message-${index}`} />
              )}
              {message.imageData && (
                <img src={message.imageData} alt="The photo you shared" className="mb-2 max-h-56 w-full rounded-lg border border-border/60 object-contain" data-testid={`img-talk-message-${index}`} />
              )}
              {message.videoData && (
                <video controls src={message.videoData} className="mb-2 max-h-56 w-full rounded-lg border border-border/60" data-testid={`video-talk-message-${index}`} />
              )}
              {message.artUrl && (
                <ArtImage src={message.artUrl} prompt={message.artPrompt ?? ''} drawingLabel={T.drawing} failLabel={T.draw_fail} />
              )}
              {message.fileName && (
                <span className="mb-2 flex items-center gap-2 rounded-lg border border-border/80 bg-background/40 px-2.5 py-2 text-xs font-semibold text-foreground">
                  <Paperclip className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  <span className="min-w-0 truncate">{message.fileName}</span>
                </span>
              )}
              <span className="whitespace-pre-wrap" dir="auto">{message.displayText ?? message.text}</span>
              {message.role === 'assistant' && <QuickActions language={language} text={message.text} />}
              {message.role === 'assistant' && <LevelSection language={language} source={message.text} />}
              {message.role === 'user' && !message.audioUrl && (
                <span className="mt-2 flex">
                  <button type="button" onClick={() => onEditMessage(index)} data-testid={`button-talk-edit-${index}`} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Pencil className="h-3 w-3" strokeWidth={1.8} />
                    {T.edit_msg}
                  </button>
                </span>
              )}
              {message.role === 'assistant' && (
                <span className="mt-2 flex flex-wrap gap-2">
                  <button type="button" onClick={() => toggleSpeak(index, message.text)} data-testid={`button-talk-listen-${index}`} aria-label={speakingIndex === index ? 'Stop listening' : 'Listen to this answer'} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {speakingIndex === index ? <VolumeX className="h-3 w-3" strokeWidth={2} /> : <Volume2 className="h-3 w-3" strokeWidth={1.8} />}
                    {speakingIndex === index ? T.stop : T.listen}
                  </button>
                  <button type="button" onClick={() => void shareAnswerAsImage(message.text, language)} data-testid={`button-talk-share-${index}`} aria-label="Share this answer as an image" className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Share2 className="h-3 w-3" strokeWidth={1.8} />
                    {T.share}
                  </button>
                  <button type="button" onClick={() => downloadTextFile(`lumen-x-answer-${index + 1}.txt`, message.text)} data-testid={`button-talk-download-${index}`} aria-label="Download this answer as a file" className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Download className="h-3 w-3" strokeWidth={1.8} />
                    {T.download}
                  </button>
                  {index === lastAssistantIdx && !isSending && (
                    <button type="button" onClick={onRegenerate} data-testid={`button-talk-regenerate-${index}`} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-[10px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
                      {T.regenerate}
                    </button>
                  )}
                </span>
              )}
            </div>
          ))}
          {isSending && (
            <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-background/35 px-3.5 py-3 text-sm text-muted-foreground" aria-live="polite">
              <span className="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
              {T.thinking}
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-talk-error">{error}</p>
      )}

      {isRecording && (
        <p className="mt-4 flex items-center gap-2 text-sm text-destructive" aria-live="polite">
          <Mic className="h-4 w-4 animate-pulse" strokeWidth={1.8} />
          {T.listening_tap}
        </p>
      )}

      {isReadingFile && (
        <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">{T.reading_file}</p>
      )}

      {isTranscribing && (
        <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">{T.transcribing}</p>
      )}

      {fileError && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert">{fileError}</p>
      )}

      {pendingFile && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/[.07] px-3.5 py-2.5 text-sm text-foreground">
          <Paperclip className="h-4 w-4 shrink-0" strokeWidth={1.8} />
          <span className="min-w-0 flex-1 truncate font-semibold">{pendingFile.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{T.ready_send}</span>
          <button type="button" onClick={() => setPendingFile(null)} aria-label="Remove the attached file" className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground">
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      )}

      {pendingImage && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/[.07] px-3.5 py-2.5 text-sm text-foreground">
          <img src={pendingImage.data} alt="The photo you attached" className="h-10 w-10 shrink-0 rounded-md border border-border/60 object-cover" />
          <span className="min-w-0 flex-1 truncate font-semibold">{pendingImage.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">Ready — press send</span>
          <PrivacyBlurButton src={pendingImage.data} onApply={(data) => setPendingImage((cur) => (cur ? { ...cur, data } : cur))} language={language} />
          <button type="button" onClick={() => setPendingImage(null)} aria-label="Remove the attached photo" className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground">
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      )}

      {isPreparingImage && (
        <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">{T.preparing_photo}</p>
      )}

      {pendingVideo && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/[.07] px-3.5 py-2.5 text-sm text-foreground">
          <video src={pendingVideo.data} className="h-10 w-10 shrink-0 rounded-md border border-border/60 object-cover" muted preload="metadata" />
          <span className="min-w-0 flex-1 truncate font-semibold">{pendingVideo.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">Ready — press send</span>
          <button type="button" onClick={() => setPendingVideo(null)} aria-label="Remove the attached video" className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground">
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      )}

      <form onSubmit={handleTalkSubmit} className="sticky bottom-3 z-20 mt-5 flex items-center gap-2 rounded-2xl border border-border/80 bg-[#101210]/95 p-2 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85)] backdrop-blur">
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isReadingFile} data-testid="button-talk-attach" aria-label={T.attach_file} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-border/90 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50">
          <Paperclip className="h-4 w-4" strokeWidth={1.9} />
        </button>
        <input ref={fileInputRef} type="file" accept=".pdf,.txt,.md,.csv,.json,.log,application/pdf,text/plain,text/markdown,text/csv,application/json" onChange={(event) => void handleAttachChange(event)} className="hidden" data-testid="input-talk-file" />
        <button type="button" onClick={() => imageInputRef.current?.click()} disabled={isPreparingImage} data-testid="button-talk-attach-image" aria-label={T.attach_media} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-border/90 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50">
          <ImagePlus className="h-4 w-4" strokeWidth={1.9} />
        </button>
        <input ref={imageInputRef} type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime" onChange={handleMediaChange} className="hidden" data-testid="input-talk-image" />
        <input
          type="text"
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          data-testid="input-talk-message" dir="ltr"
          placeholder={T.chat_ph}
          maxLength={4000}
          className="h-11 min-w-0 flex-1 rounded-lg border border-border/90 bg-background/40 px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
        />
        {speechAvailable && (
          <button type="button" onClick={toggleVoice} data-testid="button-talk-mic" aria-label={isRecording ? 'Stop and send voice message' : 'Send a voice message'} className={isRecording ? 'grid h-11 w-11 shrink-0 animate-pulse place-items-center rounded-lg bg-destructive text-destructive-foreground' : 'grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-border/90 text-muted-foreground transition-colors hover:text-foreground'}>
            <Mic className="h-4 w-4" strokeWidth={1.9} />
          </button>
        )}
        <button type="submit" disabled={isSending || (!input.trim() && !pendingFile && !pendingImage && !pendingVideo)} data-testid="button-send-talk" aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
          <Send className="h-4 w-4" strokeWidth={1.9} />
        </button>
      </form>
      <div className="mt-5 text-center">
        <p className="text-sm font-semibold text-primary">{T.tagline}</p>
        <p className="mt-1 text-xs text-muted-foreground">{T.designed_by}</p>
      </div>
      {callOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#060807] px-5 pb-8 pt-14" style={{ backgroundImage: 'radial-gradient(ellipse 90% 55% at 50% 16%, color-mix(in srgb, var(--color-accent) 14%, transparent), transparent 62%)' }} dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="panel-voice-call">
          <div className="relative mt-4">
            {(isRecording || callSpeaking) && (<span className="absolute inset-0 animate-ping rounded-full bg-primary/25" />)}
            <DabdoobImg alt="Lumen X" className="relative h-40 w-40 rounded-full border-2 border-primary object-cover shadow-[0_0_60px_rgba(125,228,173,0.3)]" />
          </div>
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.05] px-6 py-3 text-center">
            <h3 className="font-bubble text-2xl font-bold leading-tight text-white">Dabdoob</h3>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-white/60">
              {callNotice ? (<span>{callNotice}</span>) : isRecording ? (<span>{T.ear_listening}</span>) : isTranscribing ? (<span>{T.transcribing}</span>) : isSending ? (<>{workingDots}<span>{T.is_working}</span></>) : callSpeaking ? (<span>{T.call_speaking}</span>) : callMuted ? (<span>{T.call_muted}</span>) : (<span>{T.call_ready}</span>)}
            </p>
          </div>
          <div className="mt-8 w-full max-w-md flex-1 space-y-3 overflow-y-auto">
            {lastUserMsg && (
              <div className="flex justify-end">
                <p className="max-w-[85%] rounded-[22px] bg-primary px-4 py-3 text-sm font-semibold leading-6 text-primary-foreground">{lastUserMsg.displayText ?? lastUserMsg.text}</p>
              </div>
            )}
            {lastAssistantMsg && (
              <div className="flex justify-start">
                <p className="max-w-[85%] rounded-[22px] bg-[#17191c] px-4 py-3 text-sm leading-6 text-white/90">{lastAssistantMsg.text}</p>
              </div>
            )}
          </div>
          <p className="mt-4 text-center text-sm font-semibold text-primary">{T.tagline}</p>
          <p className="mt-0.5 text-center text-xs text-white/40">{T.designed_by}</p>
          {callSpeaking && (
            <button type="button" onClick={interruptCallSpeech} data-testid="button-call-stop-speaking" className="mt-4 flex items-center gap-2 rounded-full bg-destructive px-6 py-3 text-sm font-bold text-destructive-foreground">
              <VolumeX className="h-5 w-5" strokeWidth={2} /> Stop — speak now
            </button>
          )}
          <div className="mb-2 mt-4 flex items-center justify-center gap-6">
            <button type="button" onClick={toggleCallMute} data-testid="button-call-mute" aria-label={T.call_muted} aria-pressed={callMuted} className={callMuted ? 'grid h-14 w-14 place-items-center rounded-full bg-destructive text-destructive-foreground' : 'grid h-14 w-14 place-items-center rounded-full border border-white/15 bg-white/[.07] text-white'}>
              {callMuted ? <MicOff className="h-5 w-5" strokeWidth={1.9} /> : <Mic className="h-5 w-5" strokeWidth={1.9} />}
            </button>
            <button type="button" onClick={handleCallMic} data-testid="button-call-mic" aria-label={T.call_ready} className={isRecording ? 'grid h-16 w-16 animate-pulse place-items-center rounded-full bg-destructive text-destructive-foreground' : 'grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground'}>
              <Mic className="h-6 w-6" strokeWidth={1.9} />
            </button>
            <button type="button" onClick={endCall} data-testid="button-call-end" aria-label={T.call_end} className="grid h-14 w-14 place-items-center rounded-full bg-destructive text-destructive-foreground">
              <PhoneOff className="h-5 w-5" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

                function SupportChat({
  messages,
  input,
  onInputChange,
  onSend,
  isSending,
  error,
  language,
}: {
  messages: LumenChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  isSending: boolean;
  error: string;
  language: LumenLanguage;
}) {
  const T = uiText(language);
  const handleSupportSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSend();
  };

  return (
    <article className="luminous-panel rounded-[18px] p-5 sm:p-6" dir={RTL_LANGS.has(language) ? 'rtl' : 'ltr'} data-testid="container-support-chat">

      <div className="mb-4 flex items-center gap-2.5">
        <DabdoobImg alt="Dabdoob" className="h-9 w-9 rounded-full border border-primary/50 object-cover" />
        <span className="font-bubble text-base font-bold text-foreground">Dabdoob</span>
      </div>
      <div className="flex items-center gap-2 text-accent">
        <Heart className="h-4 w-4" strokeWidth={1.7} />
        <h2 className="font-mono-label text-[9px] uppercase tracking-[.18em]">A calmer space</h2>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{SUPPORT_INTRO[language] ?? SUPPORT_INTRO.en}</p>

      {messages.length > 0 && (
        <div className="mt-5 space-y-2.5" data-testid="list-support-messages">
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={
                message.role === 'user'
                  ? 'rounded-xl border border-primary/20 bg-primary/[.07] px-3.5 py-3 text-sm leading-6 text-foreground'
                  : 'rounded-xl border border-border/70 bg-background/35 px-3.5 py-3 text-sm leading-6 text-foreground'
              }
            >
              <span className="mb-1.5 block font-mono-label text-[8px] uppercase tracking-[.16em] text-muted-foreground">
                {message.role === 'user' ? T.you : T.lumen}
              </span>
              <span className="whitespace-pre-wrap" dir="auto">{message.text}</span>
            </div>
          ))}
          {isSending && (
            <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-background/35 px-3.5 py-3 text-sm text-muted-foreground" aria-live="polite">
              <span className="thinking-dots" aria-hidden="true"><span /><span /><span /></span>
              Lumen is listening...
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm leading-6 text-destructive" role="alert" data-testid="status-support-error">{error}</p>
      )}

      <form onSubmit={handleSupportSubmit} className="sticky bottom-3 z-20 mt-5 flex items-center gap-2 rounded-2xl border border-border/80 bg-[#101210]/95 p-2 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85)] backdrop-blur">
        <input
          type="text"
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          data-testid="input-support-message" dir="ltr"
          placeholder="Say what is on your mind..."
          maxLength={4000}
          className="h-11 min-w-0 flex-1 rounded-lg border border-border/90 bg-background/40 px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-primary/50"
        />
        <button type="submit" disabled={isSending || !input.trim()} data-testid="button-send-support" aria-label="Send to support" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
          <Send className="h-4 w-4" strokeWidth={1.9} />
        </button>
      </form>
    </article>
  );
}

function NotFound() {
  return (
    <main className="lumen-shell grid min-h-[100dvh] w-full place-items-center px-4">
      <div className="luminous-panel max-w-md rounded-[20px] p-7 text-center">
        <p className="font-mono-label text-[9px] uppercase tracking-[.2em] text-primary">L X / 404</p>
        <p className="mt-4 font-display text-3xl font-semibold tracking-[-.04em] text-foreground">Nothing to read here.</p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">This page does not exist. The lens only has one view — the reading room.</p>
        <a href="/" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-bold uppercase tracking-[.04em] text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary/90">
          Back to Lumen
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </a>
      </div>
    </main>
  );
}
