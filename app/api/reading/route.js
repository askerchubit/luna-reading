// app/api/reading/route.js
// API-роут для генерации разборов через TeamoRouter/DeepSeek
import { NextResponse } from 'next/server';
import { buildPrompt } from '@/lib/prompts';

// Максимальное время выполнения (секунды)
export const maxDuration = 60;

// Разрешённые типы запросов
const ALLOWED_TYPES = ['tarot', 'horoscope', 'compatibility', 'personality', 'matrix', 'natal', 'names', 'daily', 'tests', 'love', 'lunar', 'affirmation', 'continue'];

export async function POST(request) {
  try {
    const body = await request.json();
    const { type, data } = body;

    // Проверка типа
    if (!ALLOWED_TYPES.includes(type)) {
      return NextResponse.json(
        { error: 'Неизвестный тип запроса' },
        { status: 400 }
      );
    }

    // Проверка данных
    if (!data) {
      return NextResponse.json(
        { error: 'Отсутствуют данные' },
        { status: 400 }
      );
    }

    // Получаем переменные окружения
    const apiKey = process.env.DEEPSEEK_API_KEY;
    const model = process.env.DEEPSEEK_MODEL || 'deepseek-flash-free';
    const apiUrl = process.env.DEEPSEEK_API_URL || 'https://api.teamoRouter.com/v1/chat/completions';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API-ключ не настроен' },
        { status: 500 }
      );
    }

    // Строим промпт
    const prompt = buildPrompt(type, data);

    if (!prompt) {
      return NextResponse.json(
        { error: 'Не удалось построить промпт' },
        { status: 500 }
      );
    }

    // Отправляем запрос к ИИ
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 8000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      return NextResponse.json(
        { error: `Ошибка API: ${response.status}` },
        { status: response.status }
      );
    }

    const result = await response.json();
    const interpretation = result.choices?.[0]?.message?.content || '';

    return NextResponse.json({ interpretation });
  } catch (error) {
    console.error('Server Error:', error);
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}