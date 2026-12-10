import { NextResponse } from 'next/server';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import type { LanguageCode } from '@/lib/mockMeds';

const VOICE_BY_LANG: Record<LanguageCode, string> = {
  en: 'en-IN-NeerjaNeural',
  hi: 'hi-IN-SwaraNeural',
  mr: 'mr-IN-AarohiNeural',
  ta: 'ta-IN-PallaviNeural',
};

interface VoiceRequestBody {
  text?: unknown;
  lang?: unknown;
  rate?: unknown;
}

export async function POST(request: Request) {
  let body: VoiceRequestBody;
  try {
    body = (await request.json()) as VoiceRequestBody;
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const rawText = typeof body.text === 'string' ? body.text.trim() : '';
  if (!rawText) {
    return NextResponse.json({ error: 'EMPTY_TEXT' }, { status: 400 });
  }

  const text = rawText.slice(0, 600);
  const lang: LanguageCode =
    body.lang === 'hi' || body.lang === 'mr' || body.lang === 'ta'
      ? body.lang
      : 'en';
  const rate =
    typeof body.rate === 'string' && /^[+-]?\d{1,2}%$/.test(body.rate)
      ? body.rate
      : '+12%';

  const voiceName = VOICE_BY_LANG[lang];
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 8000,
    synthesisTimeoutMs: 15000,
  });

  try {
    await tts.setMetadata(
      voiceName,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );

    const { audioStream } = tts.toStream(text, { rate });
    const chunks: Buffer[] = [];

    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    const audioBuffer = Buffer.concat(chunks);
    if (audioBuffer.length === 0) {
      return NextResponse.json({ error: 'EMPTY_AUDIO' }, { status: 502 });
    }

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(audioBuffer.length),
        'Cache-Control': 'no-store',
        'X-VitalPulse-Voice': voiceName,
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'EDGE_TTS_UNAVAILABLE' },
      { status: 503 }
    );
  } finally {
    tts.close();
  }
}
