import { NextResponse } from 'next/server';
import type { HighlightToken, Medication, PillShape } from '@/lib/mockMeds';

export interface RxOcrRawFields {
  name: string;
  dosage: string;
  timing: string;
  visualCue: string;
}

export interface RxOcrResponse {
  medications: Medication[];
  rawFields: RxOcrRawFields;
  source: 'gemini-vision' | 'mock-fallback';
}

const DEFAULT_FALLBACK_MEDS: Medication[] = [
  {
    id: 'ocr-metformin-500',
    name: 'Tab. Glycomet 500mg',
    dosage: '1 Tablet',
    timingNote: 'After Breakfast',
    scheduledTime: '09:00 AM',
    pillCue: {
      shape: 'oval',
      label: 'White Oval Tablet',
      swatchHex: '#FF8B5E',
      highlightTag: 'bk',
    },
    stripCode: 'GLYCOMET-500 • SR',
    stockLeft: 15,
    lowStockThreshold: 5,
    status: 'DUE',
  },
  {
    id: 'ocr-atorva-10',
    name: 'Tab. Atorva 10mg',
    dosage: '1 Tablet',
    timingNote: 'At Bedtime',
    scheduledTime: '10:00 PM',
    pillCue: {
      shape: 'round',
      label: 'Small White Round Tablet',
      swatchHex: '#FAE033',
      highlightTag: 'ck',
    },
    stripCode: 'ATORVA-10 • STATIN',
    stockLeft: 10,
    lowStockThreshold: 5,
    status: 'UPCOMING',
  },
  {
    id: 'ocr-ecosprin-75',
    name: 'Tab. Ecosprin 75mg',
    dosage: '1 Tablet',
    timingNote: 'After Lunch',
    scheduledTime: '02:00 PM',
    pillCue: {
      shape: 'round',
      label: 'Pink Coated Tablet',
      swatchHex: '#FF74D9',
      highlightTag: 'sk',
    },
    stripCode: 'ECOSPRIN-75 • ASP',
    stockLeft: 14,
    lowStockThreshold: 5,
    status: 'UPCOMING',
  },
];

function buildFallbackResponse(fileName?: string): RxOcrResponse {
  const normalized = (fileName ?? '').toLowerCase();
  const isFever =
    normalized.includes('fever') ||
    normalized.includes('dolo') ||
    normalized.includes('azithro');

  if (isFever) {
    const meds: Medication[] = [
      {
        id: 'ocr-dolo-650',
        name: 'Tab. Dolo 650mg',
        dosage: '1 Tablet',
        timingNote: 'After Meals (SOS)',
        scheduledTime: '01:30 PM',
        pillCue: {
          shape: 'oval',
          label: 'White Oval Tablet',
          swatchHex: '#FF8B5E',
          highlightTag: 'bk',
        },
        stripCode: 'DOLO-650 • PCM',
        stockLeft: 12,
        lowStockThreshold: 5,
        status: 'DUE',
      },
      {
        id: 'ocr-azee-500',
        name: 'Tab. Azee 500mg',
        dosage: '1 Tablet',
        timingNote: 'Before Dinner',
        scheduledTime: '07:30 PM',
        pillCue: {
          shape: 'oval',
          label: 'Pink Film-Coated Tablet',
          swatchHex: '#FF74D9',
          highlightTag: 'sk',
        },
        stripCode: 'AZEE-500 • AZM',
        stockLeft: 5,
        lowStockThreshold: 3,
        status: 'UPCOMING',
      },
    ];
    return {
      medications: meds,
      rawFields: {
        name: meds.map((m) => m.name).join(', '),
        dosage: '1 Tablet each',
        timing: 'After Meals / Before Dinner',
        visualCue: 'White Oval & Pink Film-Coated',
      },
      source: 'mock-fallback',
    };
  }

  return {
    medications: DEFAULT_FALLBACK_MEDS,
    rawFields: {
      name: DEFAULT_FALLBACK_MEDS.map((m) => m.name).join(', '),
      dosage: '1 Tablet each',
      timing: '09:00 AM • 02:00 PM • 10:00 PM',
      visualCue: 'White Oval, Small Round & Pink Coated',
    },
    source: 'mock-fallback',
  };
}

function normalizeHighlightTag(tag: unknown, index: number): HighlightToken {
  if (tag === 'bk' || tag === 'ck' || tag === 'sk') return tag;
  const order: HighlightToken[] = ['bk', 'ck', 'sk'];
  return order[index % order.length];
}

function normalizePillShape(shape: unknown): PillShape {
  if (shape === 'oval' || shape === 'round' || shape === 'capsule') return shape;
  return 'round';
}

async function extractWithGemini(
  base64Data: string,
  mimeType: string
): Promise<RxOcrResponse | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = [
    'Extract medications from this prescription or pill-strip image.',
    'Return strict JSON matching:',
    '{',
    '  "rawFields": { "name": string, "dosage": string, "timing": string, "visualCue": string },',
    '  "medications": [',
    '    {',
    '      "name": string,',
    '      "dosage": string,',
    '      "timingNote": string,',
    '      "scheduledTime": string,',
    '      "stripCode": string,',
    '      "pillCue": { "shape": "oval" | "round" | "capsule", "label": string, "swatchHex": string, "highlightTag": "bk" | "ck" | "sk" }',
    '    }',
    '  ]',
    '}',
  ].join('\n');

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType || 'image/jpeg',
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      }),
    }
  );

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = JSON.parse(text) as {
    rawFields?: Partial<RxOcrRawFields>;
    medications?: Array<Partial<Medication>>;
  };

  if (!Array.isArray(parsed.medications) || parsed.medications.length === 0) {
    return null;
  }

  const swatchMap: Record<HighlightToken, string> = {
    bk: '#FF8B5E',
    ck: '#FAE033',
    sk: '#FF74D9',
  };

  const medications: Medication[] = parsed.medications.map((item, idx) => {
    const tag = normalizeHighlightTag(item.pillCue?.highlightTag, idx);
    return {
      id: `ocr-${Date.now()}-${idx}`,
      name: item.name || `Medication ${idx + 1}`,
      dosage: item.dosage || '1 Tablet',
      timingNote: item.timingNote || 'After Meals',
      scheduledTime: item.scheduledTime || '09:00 AM',
      pillCue: {
        shape: normalizePillShape(item.pillCue?.shape),
        label: item.pillCue?.label || 'Standard Tablet',
        swatchHex: item.pillCue?.swatchHex || swatchMap[tag],
        highlightTag: tag,
      },
      stripCode: item.stripCode || `RX-${idx + 1}`,
      stockLeft: 10,
      lowStockThreshold: 4,
      status: idx === 0 ? 'DUE' : 'UPCOMING',
    };
  });

  const rawFields: RxOcrRawFields = {
    name: parsed.rawFields?.name || medications.map((m) => m.name).join(', '),
    dosage: parsed.rawFields?.dosage || medications[0].dosage,
    timing: parsed.rawFields?.timing || medications.map((m) => m.scheduledTime).join(' • '),
    visualCue:
      parsed.rawFields?.visualCue ||
      medications.map((m) => m.pillCue.label).join(', '),
  };

  return {
    medications,
    rawFields,
    source: 'gemini-vision',
  };
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    let base64Data = '';
    let mimeType = 'image/jpeg';
    let fileName = '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') ?? formData.get('image');
      if (file instanceof File) {
        fileName = file.name;
        mimeType = file.type || 'image/jpeg';
        const buffer = await file.arrayBuffer();
        base64Data = Buffer.from(buffer).toString('base64');
      }
    } else if (contentType.includes('application/json')) {
      const body = (await request.json()) as {
        imageBase64?: string;
        image?: string;
        mimeType?: string;
        fileName?: string;
      };
      const raw = body.imageBase64 || body.image || '';
      const dataUrlMatch = raw.match(/^data:([^;]+);base64,(.+)$/);
      if (dataUrlMatch) {
        mimeType = dataUrlMatch[1];
        base64Data = dataUrlMatch[2];
      } else {
        base64Data = raw;
        mimeType = body.mimeType || 'image/jpeg';
      }
      fileName = body.fileName || '';
    } else {
      return NextResponse.json(
        { error: 'Unsupported content type. Send FormData or JSON with base64 image.' },
        { status: 400 }
      );
    }

    if (!base64Data) {
      return NextResponse.json(
        { error: 'No prescription or pill-strip image provided.' },
        { status: 400 }
      );
    }

    if (process.env.GEMINI_API_KEY) {
      try {
        const visionResult = await extractWithGemini(base64Data, mimeType);
        if (visionResult) {
          return NextResponse.json(visionResult);
        }
      } catch {
        // Fall through to deterministic mock fallback if Gemini Vision fails
      }
    }

    return NextResponse.json(buildFallbackResponse(fileName));
  } catch {
    return NextResponse.json(
      { error: 'Failed to process prescription image.' },
      { status: 500 }
    );
  }
}
