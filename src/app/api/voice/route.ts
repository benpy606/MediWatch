import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, lang } = body as { text?: string; lang?: string };

    if (!text) {
      return NextResponse.json(
        { error: 'Missing text for voice synthesis' },
        { status: 400 }
      );
    }

    const apiKey = process.env.SARVAM_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Graceful zero-key fallback: client uses browser Web Speech API
      return NextResponse.json({
        mode: 'browser-fallback',
        text,
        lang: lang || 'en-IN',
      });
    }

    return NextResponse.json({
      mode: 'server-ready',
      text,
      lang: lang || 'en-IN',
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid voice request payload' },
      { status: 400 }
    );
  }
}
