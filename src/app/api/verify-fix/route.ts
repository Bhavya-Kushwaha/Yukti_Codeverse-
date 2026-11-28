import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

export async function POST(req: NextRequest) {
  let beforeImageUrl = '';
  let afterImageUrl = '';
  let title = '';

  try {
    const body = (await req.json()) as {
      beforeImageUrl?: string;
      afterImageUrl?: string;
      title?: string;
    };
    beforeImageUrl = body.beforeImageUrl ?? '';
    afterImageUrl = body.afterImageUrl ?? '';
    title = body.title ?? '';
  } catch {
    return NextResponse.json(
      { ok: false, errorCode: 'INVALID_REQUEST', message: 'Invalid request body.' },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        errorCode: 'MISSING_API_KEY',
        message:
          'GEMINI_API_KEY is not configured in .env.local. Live Before/After AI verification requires a valid server key.',
      },
      { status: 503 }
    );
  }

  const afterMatch = afterImageUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!afterMatch) {
    return NextResponse.json(
      {
        ok: false,
        errorCode: 'INVALID_IMAGE',
        message: 'Please upload a valid JPEG, PNG, or WebP After photo.',
      },
      { status: 400 }
    );
  }

  const beforeMatch = beforeImageUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3-flash-preview';
  const fallbackModels = [primaryModel, 'gemini-3.1-flash-lite-preview'].filter(
    (m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx
  );
  const ai = new GoogleGenAI({ apiKey });

  try {
    const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];
    if (beforeMatch) {
      parts.push({ inlineData: { mimeType: beforeMatch[1], data: beforeMatch[2] } });
    }
    parts.push({ inlineData: { mimeType: afterMatch[1], data: afterMatch[2] } });
    parts.push({
      text: `${
        beforeMatch
          ? 'Compare the BEFORE photo (first) and AFTER photo (second)'
          : 'Inspect this AFTER photo'
      } for civic issue "${title}". Has the hazard genuinely been repaired/cleared? Be strict and return JSON with verified (boolean), confidence (0-100 integer), and a concise 1-sentence summary.`,
    });

    let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
    let lastErr: unknown = null;
    for (const candidateModel of fallbackModels) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT')), 15000)
        );
        response = await Promise.race([
          ai.models.generateContent({
            model: candidateModel,
            contents: [{ role: 'user', parts }],
            config: {
              temperature: 0.1,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  verified: { type: Type.BOOLEAN },
                  confidence: { type: Type.INTEGER },
                  summary: { type: Type.STRING },
                },
                required: ['verified', 'confidence', 'summary'],
              },
            },
          }),
          timeoutPromise,
        ]);
        break;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        const retryable =
          msg === 'TIMEOUT' || /429|RESOURCE_EXHAUSTED|quota|404|NOT_FOUND/i.test(msg);
        if (!retryable) throw err;
      }
    }
    if (!response) throw lastErr;

    const text = response.text;
    if (!text) {
      return NextResponse.json(
        { ok: false, errorCode: 'EMPTY_RESPONSE', message: 'Empty AI verification response.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(text) as Record<string, unknown>;
    const confidence = Math.min(100, Math.max(0, Math.round(Number(parsed.confidence) || 0)));

    return NextResponse.json(
      {
        ok: true,
        verified: Boolean(parsed.verified),
        confidence,
        summary:
          typeof parsed.summary === 'string' && parsed.summary
            ? parsed.summary
            : 'Verification completed.',
        source: 'gemini',
      },
      { status: 200 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        errorCode: msg === 'TIMEOUT' ? 'TIMEOUT' : 'AI_UNAVAILABLE',
        message: 'Before/After AI verification failed. Please retry.',
      },
      { status: msg === 'TIMEOUT' ? 504 : 502 }
    );
  }
}
