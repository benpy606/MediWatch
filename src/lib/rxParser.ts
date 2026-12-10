import type { Medication, PillShape } from './mockMeds';

const MED_LINE_HINT =
  /\b(tab\.?|tablet|cap\.?|capsule|syp\.?|syrup|inj\.?|dolo|pan-?d|ecosprin|atorva|metformin|amlo|telma|azithro|crocin|paracetamol|pantop|augmentin|clopidogrel|rosuvas|metoprolol|mg|mcg|ml)\b/i;

type TimeSlotKey = 'morning' | 'afternoon' | 'night' | 'as_needed';

const TIME_SLOT_CONFIG: Record<
  TimeSlotKey,
  {
    time: string;
    label: string;
    beforeMeal: string;
    afterMeal: string;
  }
> = {
  morning: {
    time: '08:00 AM',
    label: 'Morning',
    beforeMeal: 'Before Breakfast',
    afterMeal: 'After Breakfast',
  },
  afternoon: {
    time: '01:30 PM',
    label: 'Afternoon',
    beforeMeal: 'Before Lunch',
    afterMeal: 'After Lunch',
  },
  night: {
    time: '08:30 PM',
    label: 'Night',
    beforeMeal: 'Before Dinner',
    afterMeal: 'After Dinner',
  },
  as_needed: {
    time: 'As Needed',
    label: 'As Needed',
    beforeMeal: 'As Needed',
    afterMeal: 'As Needed',
  },
};

const TIMING_HINT_REGEX =
  /\b(1\s*[-/]\s*[01]\s*[-/]\s*[01]|tds|tid|thrice\s+daily|bd|bid|twice\s+daily|od|once\s+daily|hs|bedtime|morning|afternoon|evening|night|sos|as\s+needed|when\s+required)\b/i;

function extractTimeSlots(line: string): TimeSlotKey[] {
  if (/\b(as\s+needed|sos|when\s+required)\b/i.test(line)) {
    return ['as_needed'];
  }

  const explicitSlots: TimeSlotKey[] = [];
  if (/\bmorning\b/i.test(line)) explicitSlots.push('morning');
  if (/\bafternoon\b/i.test(line)) explicitSlots.push('afternoon');
  if (/\b(evening|night|bedtime|hs)\b/i.test(line)) explicitSlots.push('night');
  if (explicitSlots.length > 0) {
    return explicitSlots;
  }

  if (/\b(1\s*[-/]\s*1\s*[-/]\s*1|tds|tid|thrice\s+daily)\b/i.test(line)) {
    return ['morning', 'afternoon', 'night'];
  }
  if (/\b(1\s*[-/]\s*0\s*[-/]\s*1|bd|bid|twice\s+daily)\b/i.test(line)) {
    return ['morning', 'night'];
  }
  if (/\b(0\s*[-/]\s*0\s*[-/]\s*1|night\s+only)\b/i.test(line)) {
    return ['night'];
  }
  if (/\b0\s*[-/]\s*1\s*[-/]\s*0\b/i.test(line)) {
    return ['afternoon'];
  }
  if (/\b(1\s*[-/]\s*0\s*[-/]\s*0|od|once\s+daily)\b/i.test(line)) {
    return ['morning'];
  }

  return ['morning'];
}

function extractMealRelation(line: string): string {
  if (/\b(before\s*food|before\s*meal|empty\s*stomach|\bbf\b|\bac\b)\b/i.test(line)) {
    return 'Before Food';
  }
  if (/\b(after\s*food|after\s*meal|with\s*food|\baf\b|\bpc\b)\b/i.test(line)) {
    return 'After Food';
  }
  return 'After Food';
}

function inferPillCue(name: string): {
  shape: PillShape;
  label: string;
  swatchHex: string;
  highlightTag: 'bk' | 'ck' | 'sk';
} {
  if (/\b(cap|capsule)\b/i.test(name)) {
    return {
      shape: 'capsule',
      label: 'Amber & Cream Capsule',
      swatchHex: '#FF8B5E',
      highlightTag: 'bk',
    };
  }
  if (/\b(ecosprin|75|150|round)\b/i.test(name)) {
    return {
      shape: 'round',
      label: 'Small Round Tablet',
      swatchHex: '#FFD54F',
      highlightTag: 'sk',
    };
  }
  return {
    shape: 'oval',
    label: 'White Oval Tablet',
    swatchHex: '#F1F2F6',
    highlightTag: 'ck',
  };
}

function cleanMedName(rawLine: string): string {
  const stripped = rawLine
    .replace(/^\s*\d+\s*[.)\-:]\s*/, '')
    .replace(/\bAs\s+Needed\s*\([^)]*\)/gi, '')
    .replace(
      /\b(morning|afternoon|evening|night|bedtime|once\s+daily|twice\s+daily|thrice\s+daily|as\s+needed|when\s+required)\b/gi,
      ''
    )
    .replace(/\b(1\s*[-/]\s*[01]\s*[-/]\s*[01]|0\s*[-/]\s*[01]\s*[-/]\s*[01]|bd|bid|od|tds|tid|hs|sos)\b/gi, '')
    .replace(/\b(before\s*food|after\s*food|before\s*meal|after\s*meal|with\s*food|empty\s*stomach|\bbf\b|\baf\b|\bac\b|\bpc\b)\b/gi, '')
    .replace(/\b(x\s*\d+\s*days?|\d+\s*days?)\b/gi, '')
    .replace(/[|•*_&,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return stripped.slice(0, 48) || 'Prescribed Tablet';
}

/**
 * Parses raw OCR text from a prescription or pill strip into structured Medication items
 * using Indian shorthand patterns (1-0-1, BD, OD, SOS, Before Food, After Food).
 */
export function parseRxText(rawText: string): {
  medications: Medication[];
  detectedSummary: string;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 4);

  const medications: Medication[] = [];

  for (const line of lines) {
    const hasFreq = TIMING_HINT_REGEX.test(line);
    const hasMedHint = MED_LINE_HINT.test(line);
    if (!hasFreq && !hasMedHint) continue;

    const slots = extractTimeSlots(line);
    const mealRelation = extractMealRelation(line);
    const name = cleanMedName(line);
    const dosageMatch = line.match(/\b(\d+\s*(?:mg|mcg|ml|tab(?:let)?s?|cap(?:sule)?s?))\b/i);
    const dosage = dosageMatch ? dosageMatch[1] : '1 Tablet';
    const pillCue = inferPillCue(name);
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 20);

    for (const slot of slots) {
      const slotConfig = TIME_SLOT_CONFIG[slot];
      const mealLabel =
        slot === 'as_needed'
          ? 'As Needed'
          : mealRelation === 'Before Food'
            ? slotConfig.beforeMeal
            : slotConfig.afterMeal;

      medications.push({
        id: `ocr-${slug || 'med'}-${medications.length + 1}`,
        name,
        dosage,
        timingNote: slot === 'as_needed' ? 'As Needed' : mealLabel,
        scheduledTime: slotConfig.time,
        pillCue,
        stripCode: `${name.slice(0, 8).toUpperCase()} • OCR`,
        stockLeft: 10,
        lowStockThreshold: 3,
        status: 'DUE',
      });
    }
  }

  return {
    medications,
    detectedSummary:
      medications.length > 0
        ? `Parsed ${medications.length} medicine(s) locally via Tesseract OCR`
        : 'No structured shorthand lines detected — try a clearer photo or a demo preset.',
  };
}
