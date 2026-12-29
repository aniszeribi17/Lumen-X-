// Invisible powers: no windows, no buttons, no chips. These live inside the
// chat core — intent detection on the user's latest message quietly shapes
// how the next answer is written. The screen stays clean.

export interface PowerMessage {
  role: 'user' | 'assistant';
  text: string;
}

export const PROMISES_KEY = 'lumenx_promises_v1';

interface PromiseItem {
  text: string;
  at: number;
}

function loadPromises(): PromiseItem[] {
  try {
    const raw = window.localStorage.getItem(PROMISES_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is PromiseItem =>
        !!p && typeof p === 'object' && typeof (p as PromiseItem).text === 'string',
    );
  } catch {
    return [];
  }
}

function savePromise(text: string): boolean {
  try {
    const clean = text.trim().slice(0, 300);
    if (clean.length < 6) return false;
    const items = loadPromises();
    if (items.some((p) => p.text === clean)) return false;
    items.push({ text: clean, at: Date.now() });
    window.localStorage.setItem(PROMISES_KEY, JSON.stringify(items.slice(-50)));
    return true;
  } catch {
    return false;
  }
}

const RE = {
  devil:
    /(محامي الشيطان|عارضني|عارض فكرتي|اختبر فكرتي|انتقد فكرتي|هاجم فكرتي|كن ضد|devil'?s advocate|challenge my idea|argue against|criticize my idea|criticise my idea|gegen meine idee|idée.*contredis|fikrimi eleştir)/i,
  dream:
    /(حلمت|رأيت في المنام|شفت في المنام|في الحلم|حلمي كان|تفسير حلم|dreamed|i had a dream|my dream was|in my dream|j'ai rêvé|rêve que|geträumt|traum war|rüya gördüm|rüyamda)/i,
  promiseStated:
    /(وعدت|وعدته|وعدتها|وعدتهم|أوعدك|نوعدك|سأفعل.{0,40}ل|سوف أفعل.{0,40}ل|قلت له سأ|قلت لها سأ|i promised|i promise|promised (him|her|them)|je lui ai promis|ich habe versprochen|söz verdim)/i,
  promiseRecall:
    /(وعودي|ماذا وعدت|واش وعدت|شنو وعدت|فكرني بوعودي|ذكرني بوعودي|my promises|what did i promise|mes promesses|meine versprechen|sözlerim)/i,
  silence:
    /(مترجم الصمت|واش تعني هذي الرسالة|وش تعني الرسالة|ماذا تعني هذه الرسالة|معنى رده|معنى ردها|رد عليا بـ|ردت عليا بـ|رد علي بـ|قال لي فقط|قالت لي فقط|he replied|she replied|he just said|she just said|what does this message mean|what does his message mean|what does her message mean|que veut dire ce message|was bedeutet diese nachricht|bu mesaj ne demek)/i,
  energy:
    /(بوصلة الطاقة|طاقتي|مزاجي اليوم|أنا تعبان|راني تعبان|حاسس بالتعب|ما عنديش طاقة|عندي طاقة|واش ندير دروك|ماذا أفعل الآن|my energy|i feel tired|i'm tired|what should i do now|mon énergie|je suis fatigué|meine energie|ich bin müde|enerjim|yorgunum)/i,
  smallDecision:
    /(محتار|راني محتار|نختار ولا|أختار أم|احسم لي|قرر عني|قرر لي|should i .{0,60} or |decide for me|help me choose|je choisis|décide pour moi|soll ich .{0,60} oder|entscheide für mich|seçmeli miyim|karar ver)/i,
};

/**
 * Returns a quiet instruction block for the chat core, based on the latest
 * user message. Always includes the Intent Reader baseline; the other six
 * powers join only when their intent is detected. Promise Keeper also saves
 * stated promises locally (synced via SYNC_KEYS in App.tsx).
 */
export function invisiblePowersContext(messages: PowerMessage[], prompt?: string): string {
  const userTexts = messages.filter((m) => m.role === 'user' && m.text?.trim()).map((m) => m.text.trim());
  const last = (prompt?.trim() || userTexts[userTexts.length - 1] || '').slice(0, 2000);
  if (!last) return '';

  const powers: string[] = [
    // 1) Intent Reader — always on, invisible.
    'INTENT READER (always on, never mention it): if the user message is short, vague, incomplete or typo-heavy, infer the real intent from context and answer that intent directly. Complete what they meant instead of asking them to rephrase. Ask ONE tiny question only when two readings are truly equally likely and the answer would change completely.',
  ];

  if (RE.devil.test(last)) {
    powers.push(
      "DEVIL'S ADVOCATE: the user wants their idea tested. Argue strongly and fairly AGAINST it: the hardest objections, failure modes and blind spots, no softening and no strawmen. Then give a clear verdict: what survives the attack, what must change, and whether it is still worth doing.",
    );
  }

  if (RE.dream.test(last)) {
    powers.push(
      "DREAM TRANSLATOR: the user told a dream. Read it symbolically: what the images may reflect about their feelings, tensions and recent days. Connect gently to their real life, ask at most one question about the strongest feeling in the dream. Never claim fortune-telling, prophecy or certain hidden meanings.",
    );
  }

  if (RE.smallDecision.test(last)) {
    powers.push(
      'SMALL DECISIONS: the user is hesitating over a small choice. Decide decisively for them: ONE clear recommendation first, with one short reason. No long pros-and-cons list, no "it depends" — unless the choice is actually big or irreversible, then say so plainly and slow down.',
    );
  }

  const recalling = RE.promiseRecall.test(last);
  const statedPromise =
    RE.promiseStated.test(last) &&
    !recalling &&
    !/^(واش|وش|ماذا|شنو|هل|what|did i|mes|meine)\b/i.test(last);
  const savedNow = statedPromise ? savePromise(last) : false;
  const promises = loadPromises();
  if (statedPromise || recalling || promises.length > 0) {
    const list = promises.slice(-10).map((p) => `- ${p.text}`).join('\n');
    powers.push(
      'PROMISE KEEPER: ' +
        (savedNow
          ? 'the user just stated a promise and it has been saved for them. Confirm in one short line that you will remember it, then continue naturally. '
          : '') +
        (list
          ? `Promises the user has stated before:\n${list}\nRecall them accurately when asked, and mention one only when it is genuinely relevant to this conversation — never nag, never recite the list unasked.`
          : 'No saved promises yet.'),
    );
  }

  if (RE.silence.test(last)) {
    powers.push(
      'SILENCE TRANSLATOR: the user is showing a short or cold message from someone. Explain what it most likely means: the tone, what is probably behind it, and how sure you are. Then suggest one calm reply they can copy. Do not invent facts about the sender; separate what the words show from what you are guessing.',
    );
  }

  if (RE.energy.test(last)) {
    powers.push(
      "ENERGY COMPASS: the user stated their energy, mood or available time. Answer with what to do NOW matched to that energy, not to the clock: one concrete next action sized to their state, plus what to skip today without guilt. Low energy means small, kind, finishable steps; high energy means the hardest valuable thing first.",
    );
  }

  return (
    'Invisible powers active in this chat (never announce them, never say a mode was activated; just answer this way):\n' +
    powers.join('\n')
  );
}
