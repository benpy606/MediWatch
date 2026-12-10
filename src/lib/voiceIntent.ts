export type VoiceIntent = 'TAKEN' | 'NOT_TAKEN' | 'REMIND_LATER' | 'UNKNOWN';

export interface VoiceIntentResult {
  intent: VoiceIntent;
  confidence: number;
  matchedPhrase: string | null;
}

const NOT_TAKEN_PHRASES = [
  'not taken',
  "didn't take",
  'did not take',
  'have not taken',
  "haven't taken",
  'not yet',
  'skip it',
  'skip',
  'nope',
  'nah',
  'pass',
  'nahi liya',
  'nahi li',
  'nahi khaya',
  'nahi khai',
  'abhi nahi',
  'mat karo',
  'नहीं ली',
  'नहीं लिया',
  'नहीं खाई',
  'अभी नहीं',
  'nahi ghetli',
  'nahi ghetle',
  'ajun nahi',
  'nako',
  'nahi re',
  'घेतले नाही',
  'घेतली नाही',
  'नाही घेतली',
  'अजून नाही',
  'नको',
  'edukkavillai',
  'edukkala',
  'innum illa',
  'illa pa',
  'illai pa',
  'venam',
  'vendam',
  'எடுக்கவில்லை',
  'இன்னும் இல்லை',
  'வேண்டாம்',
  'இல்லை',
  'no',
  'nahi',
  'na',
  'illa',
  'नाही',
];

const REMIND_LATER_PHRASES = [
  'remind me later',
  'remind later',
  'ping me later',
  'later',
  'snooze',
  'hold on',
  'wait',
  'after 10',
  'ten minutes',
  'baad mein',
  'baad me',
  'baad me yaad dilana',
  'thodi der',
  'thoda ruk',
  'ruk jao',
  '10 min baad',
  'बाद में',
  'थोड़ी देर',
  '10 मिनट',
  'nantar',
  'nantar sang',
  'thamb',
  'thoda velane',
  '10 min nantar',
  'नंतर',
  'नंतर सांग',
  'थांब',
  'थोडे वेळाने',
  '10 मिनिटांनी',
  'appuram',
  'apram',
  'appuram sollu',
  'piragu',
  'konjam neram',
  'konjam kazhichu',
  '10 nimisham kazhichu',
  'wait pannu',
  'பிறகு',
  'அப்புறம்',
  'அப்புறம் சொல்லு',
  'கழித்து',
];

const TAKEN_PHRASES = [
  'i took this',
  'i took it',
  'took it',
  'taken',
  'already took',
  'swallowed',
  'had it',
  'finished',
  'got it',
  'all good',
  'yep',
  'yeah',
  'yup',
  'okay',
  'ok',
  'yes',
  'done',
  'le liya',
  'le liya hai',
  'le li',
  'le li hai',
  'kha liya',
  'kha li',
  'khaa li',
  'kar liya',
  'ho gaya',
  'pi li',
  'dawa le li',
  'dava le li',
  'haan ji',
  'hanji',
  'haan',
  'ha',
  'bilkul',
  'दवा ले ली',
  'ले ली',
  'ले लिया',
  'खा ली',
  'हो गया',
  'हाँ',
  'ghetli',
  'ghetli re',
  'ghetle',
  'ghetla',
  'aushadh ghetle',
  'dawai ghetli',
  'khaun zala',
  'khalya',
  'zhala',
  'zala',
  'hoy',
  'औषध घेतले',
  'घेतले',
  'घेतली',
  'झाले',
  'होय',
  'हो',
  'eduthukitten',
  'eduthuten',
  'eduthachu',
  'saptachu',
  'saptuten',
  'pottuten',
  'mudichiten',
  'mudinjiduchu',
  'aama',
  'aamam',
  'sari',
  'ok pa',
  'எடுத்துக்கொண்டேன்',
  'எடுத்தாச்சு',
  'சாப்பிட்டேன்',
  'முடிஞ்சிடுச்சு',
  'ஆமா',
  'சரி',
  'ஆம்',
];

function matchPhraseList(
  normalized: string,
  phrases: string[]
): { phrase: string; exact: boolean } | null {
  for (const phrase of phrases) {
    if (normalized === phrase) {
      return { phrase, exact: true };
    }
    // Match whole word for short ASCII tokens like "no", "yes", "later"
    if (/^[a-z0-9\s']+$/.test(phrase) && phrase.length <= 5) {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(normalized)) {
        return { phrase, exact: false };
      }
    } else if (normalized.includes(phrase)) {
      return { phrase, exact: false };
    }
  }
  return null;
}

/**
 * Deterministic multilingual voice intent parser.
 * Evaluates NOT_TAKEN before TAKEN so negations ("not taken", "नहीं ली") never false-positive.
 * Confidence < 0.7 returns UNKNOWN to prevent unsafe medication logging.
 */
export function parseVoiceIntent(transcript: string): VoiceIntentResult {
  const normalized = transcript
    .trim()
    .toLowerCase()
    .replace(/[.,!?।]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) {
    return { intent: 'UNKNOWN', confidence: 0, matchedPhrase: null };
  }

  const notTaken = matchPhraseList(normalized, NOT_TAKEN_PHRASES);
  if (notTaken) {
    return {
      intent: 'NOT_TAKEN',
      confidence: notTaken.exact ? 0.96 : 0.86,
      matchedPhrase: notTaken.phrase,
    };
  }

  const remindLater = matchPhraseList(normalized, REMIND_LATER_PHRASES);
  if (remindLater) {
    return {
      intent: 'REMIND_LATER',
      confidence: remindLater.exact ? 0.95 : 0.85,
      matchedPhrase: remindLater.phrase,
    };
  }

  const taken = matchPhraseList(normalized, TAKEN_PHRASES);
  if (taken) {
    return {
      intent: 'TAKEN',
      confidence: taken.exact ? 0.96 : 0.84,
      matchedPhrase: taken.phrase,
    };
  }

  return { intent: 'UNKNOWN', confidence: 0.35, matchedPhrase: null };
}
