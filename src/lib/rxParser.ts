import type { Medication, PillShape } from './mockMeds';

const MED_LINE_HINT =
  /\b(tab\.?|tablet|cap\.?|capsule|syp\.?|syrup|inj\.?|dolo|pan-?d|ecosprin|atorva|metformin|amlo|telma|azithro|crocin|paracetamol|pantop|augmentin|clopidogrel|rosuvas|metoprolol|mg|mcg|ml)\b/i;

const FREQUENCY_PATTERNS: Array<{
  regex: RegExp;
  times: string[];
  label: string;
}> = [
  {
    regex: /\b(1\s*[-/]\s*1\s*[-/]\s*1|tds|tid|thrice\s+daily)\b/i,
    times: ['08:00 AM', '01:30 PM', '09:00 PM'],
    label: 'Morning, Evening, Night',
  },
  {
    regex: /\b(1\s*[-/]\s*0\s*[-/]\s*1|bd|bid|twice\s+daily)\b/i,
    times: ['08:00 AM', '09:00 PM'],
    label: 'Morning, Night',
  },
  {
    regex: /\b(0\s*[-/]\s*0\s*[-/]\s*1|hs|bedtime|night\s+only)\b/i,
    times: ['09:00 PM'],
    label: 'Night',
  },
  {
    regex: /\b(1\s*[-/]\s*0\s*[-/]\s*0|od|once\s+daily|morning)\b/i,
    times: ['08:00 AM'],
    label: 'Morning',
  },
  {
    regex: /\b(sos|as\s+needed|when\s+required)\b/i,
    times: ['SOS'],
    label: 'SOS',
  },
];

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
    .replace(/\b(1\s*[-/]\s*[01]\s*[-/]\s*[01]|bd|bid|od|tds|tid|sos)\b/gi, '')
    .replace(/\b(before\s*food|after\s*food|empty\s*stomach|\bbf\b|\baf\b|\bac\b|\bpc\b)\b/gi, '')
    .replace(/\b(x\s*\d+\s*days?|\d+\s*days?)\b/gi, '')
    .replace(/[|•*_]+/g, ' ')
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
    const hasFreq = FREQUENCY_PATTERNS.some((p) => p.regex.test(line));
    const hasMedHint = MED_LINE_HINT.test(line);
    if (!hasFreq && !hasMedHint) continue;

    const matchedFreq =
      FREQUENCY_PATTERNS.find((p) => p.regex.test(line)) ?? FREQUENCY_PATTERNS[3];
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

    medications.push({
      id: `ocr-${slug || 'med'}-${medications.length + 1}`,
      name,
      dosage,
      timingNote: `${mealRelation} • ${matchedFreq.label}`,
      scheduledTime: matchedFreq.times[0],
      pillCue,
      stripCode: `${name.slice(0, 8).toUpperCase()} • OCR`,
      stockLeft: 10,
      lowStockThreshold: 3,
      status: 'DUE',
    });
  }

  return {
    medications,
    detectedSummary:
      medications.length > 0
        ? `Parsed ${medications.length} medicine(s) locally via Tesseract OCR`
        : 'No structured shorthand lines detected — try a clearer photo or a demo preset.',
  };
}
