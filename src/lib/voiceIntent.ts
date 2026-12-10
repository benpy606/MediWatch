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
  'skip',
  'nahi liya',
  'nahi li',
  'nahi khaya',
  'nahi khai',
  'नहीं ली',
  'नहीं लिया',
  'नहीं खाई',
  'अभी नहीं',
  'nahi ghetli',
  'nahi ghetle',
  'घेतले नाही',
  'घेतली नाही',
  'नाही घेतली',
  'edukkavillai',
  'edukkala',
  'எடுக்கவில்லை',
  'இல்லை',
  'no',
  'nahi',
  'नाही',
];

const REMIND_LATER_PHRASES = [
  'remind me later',
  'remind later',
  'later',
  'snooze',
  'after 10',
  'ten minutes',
  'baad mein',
  'baad me',
  'thodi der',
  'बाद में',
  'थोड़ी देर',
  '10 मिनट',
  'nantar',
  'thodya velane',
  'नंतर',
  'थोडे वेळाने',
  '10 मिनिटांनी',
  'appuram',
  'piragu',
  'konjam neram',
  'பிறகு',
  'அப்புறம்',
  'கழித்து',
];

const TAKEN_PHRASES = [
  'i took this',
  'i took it',
  'took it',
  'taken',
  'already took',
  'yes',
  'done',
  'le liya',
  'le li',
  'kha liya',
  'kha li',
  'dawa le li',
  'दवा ले ली',
  'ले ली',
  'ले लिया',
  'खा ली',
  'हाँ',
  'ghetli',
  'ghetle',
  'aushadh ghetle',
  'औषध घेतले',
  'घेतले',
  'घेतली',
  'हो',
  'eduthukitten',
  'eduthachu',
  'saptachu',
  'எடுத்துக்கொண்டேன்',
  'எடுத்தாச்சு',
  'சாப்பிட்டேன்',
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
