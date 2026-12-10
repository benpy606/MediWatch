import { NextRequest, NextResponse } from 'next/server';
import { answerQuestionLocally } from '@/lib/askMediWatchEngine';
import type { LanguageCode, Medication } from '@/lib/mockMeds';
import type { PatientProfile } from '@/lib/patientProfile';

interface AskRequestBody {
  question?: string;
  language?: LanguageCode;
  medications?: Medication[];
  patientProfile?: PatientProfile;
}

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'Hindi',
  mr: 'Marathi',
  ta: 'Tamil',
};

export async function POST(request: NextRequest) {
  let body: AskRequestBody;
  try {
    body = (await request.json()) as AskRequestBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const question = body.question?.trim() ?? '';
  const language: LanguageCode =
    body.language && ['en', 'hi', 'mr', 'ta'].includes(body.language)
      ? body.language
      : 'en';
  const medications = Array.isArray(body.medications) ? body.medications : [];

  if (!question) {
    return NextResponse.json({ error: 'Question is required' }, { status: 400 });
  }

  const localFallback = answerQuestionLocally({
    question,
    language,
    medications,
    patientProfile: body.patientProfile,
  });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ answer: localFallback, source: 'local' });
  }

  try {
    const scheduleSnapshot = medications.map((m) => ({
      name: m.name,
      dosage: m.dosage,
      scheduledTime: m.scheduledTime,
      timingNote: m.timingNote,
      status: m.status,
      lockedUntil: m.lockedUntil,
      stockLeft: m.stockLeft,
      purpose: m.purpose ?? '',
      foodSafetyRule: m.foodSafetyRule ?? '',
      storageLocation: m.storageLocation ?? '',
    }));

    const prompt = [
      `You are MediWatch, an elderly medication assistant.`,
      `Answer in ${LANGUAGE_LABELS[language]} in 1 to 3 short, clear, reassuring sentences.`,
      `STRICT RULE: Answer ONLY using the exact JSON medication schedule below. Never invent medicines, dosages, timings, or medical claims not present in the JSON. If a detail is missing, say it is not listed and advise checking with the caretaker.`,
      `Patient: ${body.patientProfile?.patientName ?? 'Patient'}`,
      `Live Schedule JSON: ${JSON.stringify(scheduleSnapshot)}`,
      `Patient Question: ${question}`,
    ].join('\n');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 180,
          },
        }),
      }
    );

    clearTimeout(timeoutId);

    if (!res.ok) {
      return NextResponse.json({ answer: localFallback, source: 'local' });
    }

    const payload = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const geminiText = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!geminiText) {
      return NextResponse.json({ answer: localFallback, source: 'local' });
    }

    return NextResponse.json({ answer: geminiText, source: 'gemini' });
  } catch {
    return NextResponse.json({ answer: localFallback, source: 'local' });
  }
}
