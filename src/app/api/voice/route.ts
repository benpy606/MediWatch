import { NextResponse } from 'next/server';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import type { LanguageCode } from '@/lib/mockMeds';

const VOICE_BY_LANG: Record<LanguageCode, string> = {
  en: 'en-IN-NeerjaNeural',
  hi: 'hi-IN-SwaraNeural',
  mr: 'mr-IN-AarohiNeural',
  ta: 'ta-IN-PallaviNeural',
};

const DEFAULT_SPEECH_RATE = '+12%';

// Keep one warm WebSocket client per language to avoid repeating the TLS/WS handshake
const warmClients = new Map<LanguageCode, MsEdgeTTS>();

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

function getOrCreateClient(lang: LanguageCode): MsEdgeTTS {
  const existing = warmClients.get(lang);
  if (existing) return existing;

  const client = new MsEdgeTTS({
    connectionTimeoutMs: 5000,
    synthesisTimeoutMs: 12000,
  });
  warmClients.set(lang, client);
  return client;
}

function evictClient(lang: LanguageCode, client: MsEdgeTTS) {
  if (warmClients.get(lang) === client) {
    warmClients.delete(lang);
  }
  try {
    client.close();
  } catch {
    // Ignore already-closed client
  }
}

function toUint8Array(chunk: unknown): Uint8Array {
  if (chunk instanceof Uint8Array) {
    return new Uint8Array(chunk);
  }
  if (Buffer.isBuffer(chunk)) {
    return new Uint8Array(chunk);
  }
  return new Uint8Array(Buffer.from(String(chunk)));
}

async function openEdgeAudioStream(
  lang: LanguageCode,
  voiceName: string,
  text: string,
  rate: string,
  signal: AbortSignal
): Promise<ReadableStream<Uint8Array>> {
  const tts = getOrCreateClient(lang);

  try {
    await tts.setMetadata(
      voiceName,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );

    const safeText = escapeXmlForSsml(text);
    const { audioStream } = tts.toStream(safeText, { rate });
    const iterator = audioStream[Symbol.asyncIterator]();

    const onAbort = () => {
      audioStream.destroy();
    };
    signal.addEventListener('abort', onAbort, { once: true });

    // Wait only for the first non-empty MP3 chunk so we can retry/fallback cleanly on failure,
    // then stream all remaining chunks as they arrive over the WebSocket.
    let firstChunk: Uint8Array | null = null;
    while (!firstChunk) {
      const next = await iterator.next();
      if (next.done) break;
      const bytes = toUint8Array(next.value);
      if (bytes.byteLength > 0) {
        firstChunk = bytes;
      }
    }

    if (!firstChunk) {
      signal.removeEventListener('abort', onAbort);
      audioStream.destroy();
      throw new Error('EMPTY_AUDIO');
    }

    const initialChunk = firstChunk;
    let firstEnqueued = false;

    return new ReadableStream<Uint8Array>({
      start(controller) {
        if (!firstEnqueued) {
          firstEnqueued = true;
          controller.enqueue(initialChunk);
        }
      },
      async pull(controller) {
        try {
          while (true) {
            const next = await iterator.next();
            if (next.done) {
              signal.removeEventListener('abort', onAbort);
              controller.close();
              return;
            }
            const bytes = toUint8Array(next.value);
            if (bytes.byteLength > 0) {
              controller.enqueue(bytes);
              return;
            }
          }
        } catch (err) {
          signal.removeEventListener('abort', onAbort);
          evictClient(lang, tts);
          controller.error(err);
        }
      },
      cancel() {
        signal.removeEventListener('abort', onAbort);
        audioStream.destroy();
        void iterator.return?.();
      },
    });
  } catch (err) {
    evictClient(lang, tts);
    throw err;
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
      : DEFAULT_SPEECH_RATE;

  const voiceName = VOICE_BY_LANG[lang];

  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (request.signal.aborted) {
      return new NextResponse(null, { status: 499 });
    }
    try {
      const stream = await openEdgeAudioStream(
        lang,
        voiceName,
        text,
        rate,
        request.signal
      );

      return new Response(stream, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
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
