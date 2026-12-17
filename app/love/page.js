// app/love/page.js
// Тест «Когда я встречу любовь» — квиз + нумерологический расчёт
'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';
import ShareButtons from '@/components/ShareButtons';

import { addToHistory, spendCredits, getCredits , getStarWord } from '@/lib/storage';
import ShareCard from '@/components/ShareCard';
import { downloadAsPng, getShareFilename } from '@/lib/share';

// === ВОПРОСЫ ТЕСТА ===
const QUESTIONS = [
  {
    id: 1,
    question: 'Что для тебя важнее всего в партнёре?',
    answers: [
      { text: '🧠 Интеллект и глубина мысли', value: 1 },
      { text: '❤️ Эмоциональная близость и нежность', value: 2 },
      { text: '🔥 Страсть и химия', value: 3 },
      { text: '🤝 Надёжность и стабильность', value: 4 },
      { text: '🎨 Творчество и вдохновение', value: 5 },
    ],
  },
  {
    id: 2,
    question: 'Как ты обычно проводишь идеальный вечер?',
    answers: [
      { text: '📚 Читаю книгу или смотрю умное кино', value: 1 },
      { text: '🍷 Ужинаю с близким человеком', value: 2 },
      { text: '🎉 Иду на вечеринку или концерт', value: 3 },
      { text: '🏠 Остаюсь дома в уютной обстановке', value: 4 },
      { text: '🎨 Рисую, пишу или занимаюсь творчеством', value: 5 },
    ],
  },
  {
    id: 3,
    question: 'Какой цвет тебя больше всего привлекает?',
    answers: [
      { text: '🔵 Синий — спокойствие и глубина', value: 1 },
      { text: '🔴 Красный — страсть и энергия', value: 2 },
      { text: '🟢 Зелёный — гармония и рост', value: 3 },
      { text: '🟡 Жёлтый — радость и оптимизм', value: 4 },
      { text: '🟣 Фиолетовый — мистика и духовность', value: 5 },
    ],
  },
  {
    id: 4,
    question: 'Какое время года тебе ближе?',
    answers: [
      { text: '🌸 Весна — обновление и надежда', value: 1 },
      { text: '☀️ Лето — свобода и приключения', value: 2 },
      { text: '🍂 Осень — уют и размышления', value: 3 },
      { text: '❄️ Зима — тишина и глубина', value: 4 },
    ],
  },
  {
    id: 5,
    question: 'Что ты ценишь в отношениях больше всего?',
    answers: [
      { text: '💬 Честность и открытость', value: 1 },
      { text: '🤗 Поддержку и заботу', value: 2 },
      { text: '🎯 Общие цели и амбиции', value: 3 },
      { text: '🎭 Спонтанность и сюрпризы', value: 4 },
      { text: '🧘 Духовную связь и понимание', value: 5 },
    ],
  },
  {
    id: 6,
    question: 'Твой идеальный тип свидания?',
    answers: [
      { text: '🎭 Театр или выставка', value: 1 },
      { text: '🍽️ Романтический ужин', value: 2 },
      { text: '🎢 Активный отдых или спорт', value: 3 },
      { text: '🏡 Домашний вечер с фильмом', value: 4 },
      { text: '🌌 Прогулка под звёздами', value: 5 },
    ],
  },
  {
    id: 7,
    question: 'Что тебя больше всего привлекает в человеке?',
    answers: [
      { text: '👁️ Глубокий взгляд и ум', value: 1 },
      { text: '😊 Тёплая улыбка и доброта', value: 2 },
      { text: '💪 Уверенность и сила', value: 3 },
      { text: '🎨 Творческая натура', value: 4 },
      { text: '🌟 Харизма и обаяние', value: 5 },
    ],
  },
];

// === ТРАКТОВКИ ДЛЯ КАЖДОГО МЕСЯЦА ===
const MONTH_READINGS = {
  1: { month: 'Январь', text: 'Новый год принесёт новую любовь. Встреча произойдёт в первые недели января — возможно, на праздничном мероприятии или через общих друзей. Этот человек принесёт в твою жизнь свежесть и новые перспективы. Будь открыт(а) к знакомствам в этот период.' },
  2: { month: 'Февраль', text: 'Февраль — месяц романтики и глубоких чувств. Встреча состоится в середине месяца, возможно, на День святого Валентина или около него. Это будет эмоционально насыщенная связь, которая быстро перерастёт в нечто серьёзное.' },
  3: { month: 'Март', text: 'Весеннее обновление принесёт новую любовь. Встреча произойдёт в марте, когда природа пробуждается. Этот человек будет связан с творчеством или обучением — возможно, вы познакомитесь на курсах или через общее хобби.' },
  4: { month: 'Апрель', text: 'Апрель принесёт яркую и страстную встречу. Это будет человек с сильным характером, который перевернёт твоё представление о любви. Отношения начнутся стремительно и будут полны эмоций.' },
  5: { month: 'Май', text: 'Май — месяц расцвета и гармонии. Встреча произойдёт в тёплой обстановке, возможно, на природе или во время путешествия. Этот человек принесёт в твою жизнь стабильность и душевный покой.' },
  6: { month: 'Июнь', text: 'Июнь принесёт лёгкую и радостную любовь. Встреча состоится в начале лета, возможно, на отдыхе или вечеринке. Отношения будут развиваться естественно, без давления и драм.' },
  7: { month: 'Июль', text: 'Июль — месяц страсти и приключений. Встреча будет неожиданной и яркой, возможно, в поездке или на мероприятии. Этот человек откроет тебе новые грани жизни и любви.' },
  8: { month: 'Август', text: 'Август принесёт зрелую и осознанную любовь. Встреча произойдёт в конце лета, когда ты будешь готов(а) к серьёзным отношениям. Этот человек станет твоим надёжным партнёром.' },
  9: { month: 'Сентябрь', text: 'Сентябрь — время возвращения к истокам. Встреча может произойти с кем-то из прошлого или через старые связи. Это будет глубокая связь, основанная на взаимном понимании.' },
  10: { month: 'Октябрь', text: 'Октябрь принесёт мистическую и загадочную любовь. Встреча состоится в атмосфере тайны — возможно, на тематическом мероприятии или через необычные обстоятельства. Отношения будут полны глубины.' },
  11: { month: 'Ноябрь', text: 'Ноябрь — месяц трансформации. Встреча произойдёт в период внутренних изменений. Этот человек поможет тебе увидеть себя по-новому и откроет путь к настоящей близости.' },
  12: { month: 'Декабрь', text: 'Декабрь принесёт волшебную встречу под занавес года. Это будет человек, который станет твоим подарком судьбы. Отношения начнутся в праздничной атмосфере и будут полны тепла.' },
};

// === РАСЧЁТ ЧИСЛА ЖИЗНЕННОГО ПУТИ ===
function reduceNumber(num) {
  while (num > 9 && num !== 11 && num !== 22 && num !== 33) {
    num = String(num).split('').reduce((sum, d) => sum + parseInt(d), 0);
  }
  return num;
}

function getLifePath(dob) {
  if (!dob) return 0;
  const [y, m, d] = dob.split('-').map(Number);
  return reduceNumber(reduceNumber(d) + reduceNumber(m) + reduceNumber(y));
}

function countWords(text) {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function isTextTruncated(text) {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length === 0) return false;
  if (/[.!?…]$/.test(trimmed)) return false;
  return true;
}

export default function LovePage() {
  const [step, setStep] = useState('intro'); // intro, quiz, result
  const [answers, setAnswers] = useState({});
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [result, setResult] = useState(null);

  // Состояния для ИИ-разбора
  const [aiReading, setAIReading] = useState('');
  const [aiLoading, setAILoading] = useState(false);
  const [aiError, setAIError] = useState('');
  const [aiWordCount, setAIWordCount] = useState(0);
  const [aiTruncated, setAITruncated] = useState(false);
  const [aiContinueCount, setAIContinueCount] = useState(0);

  // Состояния для shareable-карточки
  const shareRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  function handleAnswer(questionId, value) {
    setAnswers({ ...answers, [questionId]: value });
  }

  function startQuiz() {
    if (!name.trim() || !dob) {
      alert('Пожалуйста, введи имя и дату рождения.');
      return;
    }
    setStep('quiz');
  }

  function calculateResult() {
    const lifePath = getLifePath(dob);
    const quizSum = Object.values(answers).reduce((sum, val) => sum + val, 0);
    const loveNumber = reduceNumber(lifePath + quizSum);
    const loveMonth = (loveNumber % 12) + 1; // 1-12
    const currentYear = new Date().getFullYear();
    const loveYear = loveMonth < new Date().getMonth() + 1 ? currentYear + 1 : currentYear;

    const reading = MONTH_READINGS[loveMonth];

    const loveResult = {
      name: name.trim(),
      dob,
      lifePath,
      loveMonth: reading.month,
      loveYear,
      reading: reading.text,
      advice: getAdvice(loveMonth),
    };

    setResult(loveResult);
    setStep('result');

    addToHistory({
      type: 'Когда я встречу любовь',
      question: `${name.trim()}, ${dob}`,
      data: loveResult,
    });
  }

  function getAdvice(month) {
    const adviceMap = {
      1: 'Совет: Начни год с обновления — смени имидж, займись спортом, будь открыт(а) к новым знакомствам на праздниках.',
      2: 'Совет: Прояви романтичность — устрой себе свидание, напиши стихи, будь готов(а) к знакам судьбы.',
      3: 'Совет: Запишись на курсы или найди хобби — там ты встретишь своего человека.',
      4: 'Совет: Будь смелее — не бойся флирта и ярких эмоций. Твоя страсть привлечёт нужного человека.',
      5: 'Совет: Путешествуй или гуляй на природе — весна принесёт встречу в неожиданном месте.',
      6: 'Совет: Ходи на вечеринки и мероприятия — лето принесёт лёгкость и радость.',
      7: 'Совет: Планируй поездку — встреча может произойти в дороге или на отдыхе.',
      8: 'Совет: Будь серьёзнее в выборе — август принесёт зрелого и надёжного партнёра.',
      9: 'Совет: Не исключай старых знакомых — сентябрь может вернуть кого-то из прошлого.',
      10: 'Совет: Будь открыт(а) к мистике и необычным событиям — судьба готовит сюрприз.',
      11: 'Совет: Работай над собой — ноябрь принесёт встречу после внутренней трансформации.',
      12: 'Совет: Верь в чудеса — декабрьская встреча станет лучшим подарком года.',
    };
    return adviceMap[month];
  }

  async function getAIReading() {
    if (!result) return;
    if (!spendCredits(1)) {
      setAIError('Недостаточно звёзд. Пополни баланс в личном кабинете.');
      return;
    }
    setAILoading(true);
    setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'love',
          data: {
            name: result.name,
            dob: result.dob,
            loveMonth: result.loveMonth,
            loveYear: result.loveYear,
            lifePath: result.lifePath,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
      setAIReading(data.interpretation);      window.dispatchEvent(new CustomEvent('aiReadingComplete', { detail: { serviceType: 'Когда я встречу любовь' } }));
      setAIWordCount(countWords(data.interpretation));
      setAITruncated(isTextTruncated(data.interpretation));
    } catch (err) {
      setAIError('Не удалось получить разбор от ИИ: ' + err.message);
    } finally {
      setAILoading(false);
    }
  }

  async function handleAIContinue() {
    if (!aiTruncated || aiContinueCount >= 2) return;
    setAILoading(true);
    setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'continue', data: { originalType: 'love', lastPart: aiReading.slice(-1000) } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      const newText = aiReading + '\n\n' + data.interpretation;
      setAIReading(newText);
      setAIWordCount(countWords(newText));
      setAITruncated(isTextTruncated(data.interpretation));
      setAIContinueCount(prev => prev + 1);
    } catch (err) {
      setAIError('Не удалось продолжить: ' + err.message);
    } finally {
      setAILoading(false);
    }
  }

  async function handleDownload() {
    if (!result || !shareRef.current) return;
    setIsDownloading(true);
    const title = `${result.loveMonth}{result.loveYear}`;
    const ok = await downloadAsPng(shareRef.current, getShareFilename('Встреча-любви', title));
    setIsDownloading(false);
    if (ok) {
      alert('✅ Карточка сохранена! Теперь можно выложить её в Instagram, VK или Telegram.');
    } else {
      alert('❌ Не удалось сохранить картинку. Попробуй ещё раз.');
    }
  }

  function reset() {
    setStep('intro');
    setAnswers({});
    setName('');
    setDob('');
    setResult(null);
    setAIReading('');
    setAIError('');
  }

  const shortDesc = result ? `Ты встретишь любовь в ${result.loveMonth}{result.loveYear} года. ${result.reading.slice(0, 100)}…` : '';

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>
            💘 Когда я встречу любовь?
          </h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Ответь на 7 вопросов — и узнай, когда судьба сведёт тебя с твоим человеком.
          </p>

          {step === 'intro' && (
            <div className="card">
              <div style={{ marginBottom: 22 }}>
                <label htmlFor="name">Как тебя зовут?</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Твоё имя"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  required
                />
              </div>
              <div style={{ marginBottom: 26 }}>
                <label htmlFor="dob">Дата рождения</label>
                <input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  style={{ colorScheme: 'dark' }}
                />
              </div>
              <button className="btn" onClick={startQuiz} style={{ width: '100%' }}>
                Начать тест ✦
              </button>
            </div>
          )}

          {step === 'quiz' && (
            <div>
              {QUESTIONS.map((q, idx) => (
                <div key={q.id} className="card" style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: 18, marginBottom: 16, color: 'var(--accent-2)' }}>
                    {idx + 1}. {q.question}
                  </h3>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {q.answers.map((a) => (
                      <button
                        key={a.value}
                        className={answers[q.id] === a.value ? 'btn' : 'btn btn-ghost'}
                        onClick={() => handleAnswer(q.id, a.value)}
                        style={{ textAlign: 'left', padding: '12px 16px' }}
                      >
                        {a.text}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button
                className="btn"
                onClick={calculateResult}
                disabled={Object.keys(answers).length < QUESTIONS.length}
                style={{ width: '100%', opacity: Object.keys(answers).length < QUESTIONS.length ? 0.5 : 1 }}
              >
                Узнать результат ✦
              </button>
            </div>
          )}

          {step === 'result' && result && (
            <div className="fade-in">
              <div
                className="card"
                style={{
                  textAlign: 'center',
                  padding: '40px 24px',
                  background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(139, 92, 246, 0.15))',
                  border: '1px solid rgba(236, 72, 153, 0.3)',
                  marginBottom: 32,
                }}
              >
                <div style={{ fontSize: 64, marginBottom: 16 }}>💘</div>
                <div style={{ fontSize: 14, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 12 }}>
                  Ты встретишь любовь в
                </div>
                <h2 style={{ fontSize: 42, color: 'var(--accent-2)', marginBottom: 8 }}>
                  {result.loveMonth} {result.loveYear}
                </h2>
                <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--text)', maxWidth: 600, margin: '20px auto 0', textAlign: 'left' }}>
                  {result.reading}
                </p>
                <div
                  style={{
                    marginTop: 24,
                    padding: '16px 24px',
                    borderRadius: 12,
                    background: 'rgba(236, 72, 153, 0.1)',
                    border: '1px solid rgba(236, 72, 153, 0.3)',
                    fontSize: 15,
                    color: 'var(--text)',
                    textAlign: 'left',
                  }}
                >
                  {result.advice}
                </div>
              </div>

              {/* === КНОПКА СКАЧАТЬ КАРТОЧКУ === */}
              <button
                className="btn"
                onClick={handleDownload}
                disabled={isDownloading}
                style={{ width: '100%', marginBottom: 24, opacity: isDownloading ? 0.6 : 1 }}
              >
                {isDownloading ? '🖼 Генерируем картинку…' : '📥 Скачать карточку для соцсетей'}
              </button>
              <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: -16, marginBottom: 24 }}>
                Красивая картинка 1080×1920 — идеально для Instagram Stories, VK, Telegram
              </p>

              {/* === КНОПКА ИИ-РАЗБОРА === */}
              {!aiReading && !aiLoading && (
                <div className="card" style={{ padding: '28px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(212,175,55,0.3)', marginBottom: 32 }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🔮</div>
                  <h3 style={{ fontSize: 22, marginBottom: 12 }}>Хочешь глубокий ИИ-разбор?</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 20, maxWidth: 600, margin: '0 auto 20px' }}>
                    Нейросеть составит персональный разбор с подробным анализом: как подготовиться к встрече, какие знаки судьбы ждать, что делать и чего избегать.
                  </p>
                  <button className="btn" onClick={getAIReading} style={{ fontSize: 16, padding: '14px 32px' }}>
                    Получить ИИ-разбор ✦ (⭐ ⭐ 1)
                  </button>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>
                    У тебя {getCredits()} {getStarWord(getCredits())}. Генерация займёт 30-40 секунд.
                  </div>
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              {aiLoading && !aiReading && (
                <div className="card" style={{ padding: '40px', textAlign: 'center', marginBottom: 32 }}>
                  <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
                  <p style={{ color: 'var(--muted)', marginTop: 20 }}>Эксперт изучает твою судьбу…</p>
                </div>
              )}

              {aiReading && (
                <div className="card" style={{ padding: '28px', marginBottom: 32 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>
                      🔮 Персональный ИИ-разбор
                    </div>
                    <span className="wordcount">📖 {aiWordCount} слов</span>
                  </div>
                  <div className="result-text" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 15 }}>
                    {aiReading}
                  </div>
                  {aiLoading && <p style={{ color: 'var(--muted)', marginTop: 16, fontSize: 13 }}>Дописываем…</p>}
                  {!aiLoading && aiTruncated && aiContinueCount < 2 && (
                    <div style={{ marginTop: 20, textAlign: 'center' }}>
                      <button className="btn btn-outline" onClick={handleAIContinue}>
                        Продолжить разбор →
                      </button>
                    </div>
                  )}
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: 28 }}>
                <button className="btn btn-ghost" onClick={reset}>
                  Пройти тест ещё раз
                </button>
              </div>
            </div>
          )}

          <ShareButtons title="Когда я встречу любовь в LUNA" text="Ответила на 7 вопросов и узнала, когда судьба сведёт меня с моим человеком!" />
          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Тест создан в развлекательных целях. Результаты основаны на нумерологии и не являются гарантией событий.
          </p>
        </div>

        {/* === СКРЫТАЯ КАРТОЧКА ДЛЯ ГЕНЕРАЦИИ PNG === */}
        {result && (
          <div style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
            <ShareCard
              ref={shareRef}
              type="Когда я встречу любовь"
              title={`${result.loveMonth}{result.loveYear}`}
              description={shortDesc}
              icon="💘"
              accentColor="#ec4899"
              userName={name}
            />
          </div>
        )}
      </main>
    </>
  );
}