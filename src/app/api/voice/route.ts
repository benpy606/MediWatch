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

function escapeXmlForSsml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function synthesizeEdgeAudio(
  voiceName: string,
  text: string,
  rate: string
): Promise<Buffer> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 6000,
    synthesisTimeoutMs: 12000,
  });

  try {
    await tts.setMetadata(
      voiceName,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );

    const safeText = escapeXmlForSsml(text);
    const { audioStream } = tts.toStream(safeText, { rate });
    const chunks: Buffer[] = [];

    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    return Buffer.concat(chunks);
  } finally {
    tts.close();
  }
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
      : '+0%';

  const voiceName = VOICE_BY_LANG[lang];

  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const audioBuffer = await synthesizeEdgeAudio(voiceName, text, rate);
      if (audioBuffer.length === 0) {
        lastError = new Error('EMPTY_AUDIO');
        continue;
      }

      return new NextResponse(new Uint8Array(audioBuffer), {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': String(audioBuffer.length),
          'Cache-Control': 'no-store',
          'X-VitalPulse-Voice': voiceName,
        },
      });
    } catch (err) {
      lastError = err;
    }
  }

  console.error('[api/voice] Edge TTS failed:', lastError);
  return NextResponse.json(
    { error: 'EDGE_TTS_UNAVAILABLE' },
    { status: 503 }
  );
}
