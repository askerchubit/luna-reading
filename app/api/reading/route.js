// app/api/reading/route.ts
import { NextResponse } from 'next/server';
import { buildPrompt } from '@/lib/prompts';

export const maxDuration = 60;

const ALLOWED_TYPES = [
  'tarot', 'horoscope', 'compatibility', 'personality',
  'matrix', 'natal', 'names', 'daily', 'tests',
  'love', 'lunar', 'affirmation', 'continue'
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (!ALLOWED_TYPES.includes(type)) {
      return NextResponse.json({ error: 'Неизвестный тип запроса' }, { status: 400 });
    }

    if (!data) {
      return NextResponse.json({ error: 'Отсутствуют данные' }, { status: 400 });
    }

    const apiKey = process.env.DEEPSEEK_API_KEY;
    const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
    const apiUrl = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';

    if (!apiKey) {
      return NextResponse.json({ error: 'API-ключ не настроен' }, { status: 500 });
    }

    const prompt = buildPrompt(type, data);
    if (!prompt) {
      return NextResponse.json({ error: 'Не удалось построить промпт' }, { status: 500 });
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 3000,
        temperature: 0.7,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      return NextResponse.json({ error: `Ошибка API: ${response.status}` }, { status: response.status });
    }

    return new NextResponse(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Server Error:', error);
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}