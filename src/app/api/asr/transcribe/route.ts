import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // Check if OpenAI API key is configured
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!openaiKey) {
    return NextResponse.json(
      {
        error: 'ASR not available',
        message: 'OPENAI_API_KEY is not configured. Please add subtitles manually.',
        status: 501,
      },
      { status: 501 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const language = formData.get('language') as string || 'auto';

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Create form data for OpenAI
    const openaiFormData = new FormData();
    openaiFormData.append('file', file);
    openaiFormData.append('model', 'whisper-1');
    openaiFormData.append('response_format', 'verbose_json');
    openaiFormData.append('timestamp_granularities[]', 'segment');

    if (language !== 'auto') {
      openaiFormData.append('language', language);
    }

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
      },
      body: openaiFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      return NextResponse.json(
        { error: 'Transcription failed', details: errorText },
        { status: response.status }
      );
    }

    const result = await response.json();

    // Transform to our segment format
    const segments = result.segments?.map((seg: { start: number; end: number; text: string }, idx: number) => ({
      idx,
      start_ms: Math.round(seg.start * 1000),
      end_ms: Math.round(seg.end * 1000),
      text_target: seg.text.trim(),
      text_native: '', // User needs to add translations
    })) || [];

    return NextResponse.json({
      language: result.language,
      segments,
      raw: result,
    });
  } catch (error) {
    console.error('ASR error:', error);
    return NextResponse.json(
      { error: 'Transcription failed' },
      { status: 500 }
    );
  }
}
