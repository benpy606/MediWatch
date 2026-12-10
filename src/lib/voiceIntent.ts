export type VoiceIntent = 'TAKEN' | 'NOT_TAKEN' | 'REMIND_LATER' | 'UNKNOWN';

export interface VoiceIntentResult {
  intent: VoiceIntent;
  confidence: number;
  matchedPhrase: string | null;
  needsConfirmation: boolean;
}

const INTENT_PHRASES: Record<Exclude<VoiceIntent, 'UNKNOWN'>, string[]> = {
  NOT_TAKEN: [
    // English
    'not taken',
    "didn't take",
    'did not take',
    "haven't taken",
    'have not taken',
    'not yet',
    'missed this',
    'missed it',
    'missed',
    'no',
    'nope',
    'skip',
    // Hindi / Hinglish
    'nahi li',
    'nahi liya',
    'nahin li',
    'nahi',
    'नहीं ली',
    'नहीं लिया',
    'नहीं',
    // Marathi
    'nahi ghetli',
    'नाही घेतली',
    'नाही',
    // Tamil / Tanglish
    'edukkala',
    'edukkalai',
    'illai',
    'இல்லை',
    'எடுக்கவில்லை',
  ],
  REMIND_LATER: [
    // English
    'remind me later',
    'remind later',
    'later',
    'snooze',
    'wait',
    // Hindi / Hinglish
    'baad mein',
    'baad me',
    'thodi der baad',
    'बाद में',
    // Marathi
    'nantar',
    'नंतर',
    // Tamil / Tanglish
    'appuram',
    'apram',
    'konjam neram kazhichu',
    'பிறகு',
    'அப்புறம்',
  ],
  TAKEN: [
    // English
    'i took this',
    'took it',
    'taken',
    'yes',
    'yeah',
    'done',
    // Hindi / Hinglish
    'le liya',
    'le li',
    'kha liya',
    'kha li',
    'haan',
    'हाँ',
    'ले लिया',
    'ले ली',
    // Marathi
    'ghetli',
    'ghetla',
    'हो',
    'घेतली',
    // Tamil / Tanglish
    'eduthukitten',
    'eduthuten',
    'aamam',
    'எடுத்துக்கொண்டேன்',
    'ஆம்',
  ],
};

/**
 * Maps a multilingual speech transcript (EN, HI, MR, TA + Hinglish/Tanglish)
 * into one of the 3 strict medication intents.
 * Never auto-confirms if confidence < 0.7 or intent is UNKNOWN.
 */
export function parseVoiceIntent(
  transcript: string,
  confidence = 1.0
): VoiceIntentResult {
  const normalized = transcript.trim().toLowerCase();
  if (!normalized) {
    return {
      intent: 'UNKNOWN',
      confidence: 0,
      matchedPhrase: null,
      needsConfirmation: true,
    };
  }

  // Check NOT_TAKEN before TAKEN so "not taken" doesn't match "taken".
  const order: Exclude<VoiceIntent, 'UNKNOWN'>[] = [
    'NOT_TAKEN',
    'REMIND_LATER',
    'TAKEN',
  ];

  for (const intent of order) {
    for (const phrase of INTENT_PHRASES[intent]) {
      if (normalized.includes(phrase.toLowerCase())) {
        return {
          intent,
          confidence,
          matchedPhrase: phrase,
          needsConfirmation: confidence < 0.7,
        };
      }
    }
  }

  return {
    intent: 'UNKNOWN',
    confidence,
    matchedPhrase: null,
    needsConfirmation: true,
  };
}
