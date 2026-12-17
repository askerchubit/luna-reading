// app/affirmation/page.js
// Персональная аффирмация дня — по дате рождения + текущей дате
'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import ShareButtons from '@/components/ShareButtons';

import { addToHistory, spendCredits, getCredits , getStarWord } from '@/lib/storage';
import ShareCard from '@/components/ShareCard';
import { downloadAsPng, getShareFilename } from '@/lib/share';

// === БАЗА АФФИРМАЦИЙ (50 штук, разбиты по категориям) ===
const AFFIRMATIONS = [
  // УВЕРЕННОСТЬ (0-9)
  'Ты достоин любви просто потому, что существуешь. Перестань доказывать свою ценность — начни её принимать.',
  'Сегодня ты отпускаешь страх быть собой. Твоя уникальность — это твоя суперсила, а не недостаток.',
  'Ты сильнее, чем думаешь. Каждый шаг, который ты сделал, привёл тебя сюда — и ты справился.',
  'Ты имеешь право занимать место в этом мире. Твой голос важен, твои чувства важны, ты важен.',
  'Сегодня ты выбираешь себя. Не из эгоизма, а из уважения к своей жизни и своему пути.',
  'Ты не обязан быть идеальным, чтобы быть достойным. Ты уже достаточен таким, какой есть.',
  'Сегодня ты перестаёшь сравнивать себя с другими. Твой путь уникален, и это прекрасно.',
  'Ты имеешь право на отдых. Продуктивность не определяет твою ценность как человека.',
  'Ты доверяешь себе. Твои решения — правильные, даже если они неочевидны для других.',
  'Сегодня ты говоришь "да" своим мечтам и "нет" всему, что их разрушает.',

  // ЛЮБОВЬ И ОТНОШЕНИЯ (10-19)
  'Ты открыт для любви. Ты отпускаешь старые обиды и впускаешь новое чувство в своё сердце.',
  'Ты заслуживаешь любви, которая не заставляет тебя сомневаться в себе.',
  'Сегодня ты отпускаешь того, кто не готов идти с тобой дальше. Это акт любви к себе.',
  'Ты притягиваешь людей, которые видят твою настоящую суть. Тебе не нужно притворяться.',
  'Любовь приходит, когда ты перестаёшь её искать и начинаешь жить своей жизнью полностью.',
  'Ты прощаешь себя за прошлые ошибки в отношениях. Они были уроками, а не приговором.',
  'Сегодня ты говоришь о своих чувствах вслух. Твоя честность — это подарок близким.',
  'Ты отпускаешь контроль над тем, как другие тебя видят. Ты знаешь, кто ты есть.',
  'Ты готов принять любовь, которая приходит спокойно и надёжно, а не через драму.',
  'Ты окружён любовью — даже когда не замечаешь этого. Посмотри вокруг внимательнее.',

  // ИЗОБИЛИЕ И КАРЬЕРА (20-29)
  'Деньги приходят к тебе легко, когда ты делаешь то, что любишь. Сегодня ты делаешь шаг к этому.',
  'Ты достоин изобилия во всех сферах жизни. Бедность — это не добродетель, а ограничение.',
  'Сегодня ты отпускаешь страх неудачи. Ошибки — это данные, а не приговоры.',
  'Твои таланты нужны миру. Перестань их прятать — начни делиться.',
  'Ты притягиваешь возможности, когда находишься в состоянии благодарности. Скажи "спасибо" за то, что уже есть.',
  'Сегодня ты инвестируешь в себя — в знания, здоровье, отношения. Это лучшая инвестиция.',
  'Ты не competing с другими. Ты соревнуешься только с собой вчерашним.',
  'Успех приходит не к тем, кто работает больше всех, а к тем, кто работает в потоке.',
  'Ты отпускаешь старые финансовые блоки. Деньги — это энергия, и она течёт к тебе.',
  'Сегодня ты делаешь один маленький шаг к большой цели. Маленькие шаги создают большие результаты.',

  // ЗДОРОВЬЕ И ТЕЛО (30-39)
  'Твоё тело — твой дом. Сегодня ты относишься к нему с уважением и заботой.',
  'Ты слушаешь сигналы своего тела. Оно мудрее, чем ты думаешь.',
  'Сегодня ты выбираешь движение, которое приносит радость, а не наказание.',
  'Ты отпускаешь вину за то, что съел или не съел. Еда — это топливо и удовольствие, а не враг.',
  'Твоё здоровье — это не проект, а образ жизни. Маленькие привычки создают большую разницу.',
  'Сегодня ты даёшь себе разрешение отдохнуть. Восстановление — это часть пути, а не пауза.',
  'Ты дышишь глубоко. Каждый вдох — это новая возможность, каждый выдох — отпускание старого.',
  'Твоё тело способно на исцеление. Ты даёшь ему время, внимание и любовь.',
  'Сегодня ты выбираешь сон, воду и движение. Это три кита твоей энергии.',
  'Ты благодарен своему телу за всё, что оно делает для тебя каждый день.',

  // ДУХОВНОСТЬ И ВНУТРЕННИЙ МИР (40-49)
  'Ты не одинок. Вселенная поддерживает тебя, даже когда ты этого не чувствуешь.',
  'Сегодня ты доверяешь процессу жизни. Всё происходит в своё время.',
  'Ты отпускаешь то, что не можешь контролировать. Твоя сила — в принятии.',
  'Твоя интуиция — это компас. Сегодня ты слушаешь её, а не только разум.',
  'Ты прощаешь тех, кто причинил тебе боль. Не ради них, а ради своей свободы.',
  'Сегодня ты замечаешь чудеса в обычных вещах. Волшебство вокруг тебя.',
  'Ты не должен иметь все ответы. Иногда достаточно просто идти вперёд.',
  'Твоя боль — это не конец истории. Это глава, которая готовит тебя к следующей.',
  'Сегодня ты выбираешь мир вместо правоты. Гармония важнее победы в споре.',
  'Ты — это не твои мысли. Ты — тот, кто их наблюдает. Сегодня ты отдыхаешь от ума.',
];

// === РАСЧЁТ АФФИРМАЦИИ ===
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

function getDailyAffirmation(dob) {
  const lifePath = getLifePath(dob);
  const today = new Date();
  const day = today.getDate();
  const month = today.getMonth() + 1;
  const year = today.getFullYear();
  
  // Уникальный индекс на каждый день для каждого человека
  const seed = reduceNumber(lifePath + day + month + year);
  const index = (seed - 1) % AFFIRMATIONS.length;
  
  // Определяем категорию
  let category;
  if (index < 10) category = 'Уверенность и самооценка';
  else if (index < 20) category = 'Любовь и отношения';
  else if (index < 30) category = 'Изобилие и карьера';
  else if (index < 40) category = 'Здоровье и тело';
  else category = 'Духовность и внутренний мир';
  
  return {
    text: AFFIRMATIONS[index],
    category,
    lifePath,
    date: today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
    index: index + 1,
  };
}

function countWords(text) { if (!text) return 0; return text.trim().split(/\s+/).filter(Boolean).length; }
function isTextTruncated(text) {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length === 0) return false;
  if (/[.!?…]$/.test(trimmed)) return false;
  return true;
}

export default function AffirmationPage() {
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

  function calculateAffirmation(e) {
    e.preventDefault();
    if (!name.trim() || !dob) return;
    
    const affirmation = getDailyAffirmation(dob);
    const practice = getPractice(affirmation.category);
    
    setResult({
      name: name.trim(),
      dob,
      ...affirmation,
      practice,
    });
    
    addToHistory({
      type: 'Аффирмация дня',
      question: `${name.trim()}, ${dob}`,
      data: { text: affirmation.text, category: affirmation.category },
    });
  }

  function getPractice(category) {
    const practices = {
      'Уверенность и самооценка': '🧘 Практика: Встань перед зеркалом. Посмотри себе в глаза и скажи вслух: "Я вижу тебя. Я принимаю тебя. Ты достаточен." Повтори 3 раза.',
      'Любовь и отношения': '💌 Практика: Напиши сообщение человеку, который тебе важен. Просто скажи, что думаешь о нём. Не жди повода.',
      'Изобилие и карьера': '💰 Практика: Запиши 3 вещи, за которые ты благодарен сегодня. Благодарность открывает поток изобилия.',
      'Здоровье и тело': '🌿 Практика: Сделай 10 глубоких вдохов. На вдохе — представляй свет, на выдохе — отпускание напряжения.',
      'Духовность и внутренний мир': '✨ Практика: Проведи 5 минут в тишине. Без телефона, без мыслей. Просто дыши и будь.',
    };
    return practices[category];
  }

  async function getAIReading() {
    if (!result) return;
    if (!spendCredits(1)) { setAIError('Недостаточно звёзд.'); return; }
    setAILoading(true); setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'affirmation',
          data: {
            name: result.name,
            dob: result.dob,
            lifePath: result.lifePath,
            category: result.category,
            affirmation: result.text,
            date: result.date,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      setAIReading(data.interpretation);      window.dispatchEvent(new CustomEvent('aiReadingComplete', { detail: { serviceType: 'Аффирмация дня' } }));
      setAIWordCount(countWords(data.interpretation));
      setAITruncated(isTextTruncated(data.interpretation));
    } catch (err) { setAIError('Ошибка ИИ: ' + err.message); }
    finally { setAILoading(false); }
  }

  async function handleAIContinue() {
    if (!aiTruncated || aiContinueCount >= 2) return;
    setAILoading(true); setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'continue', data: { originalType: 'affirmation', lastPart: aiReading.slice(-1000) } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      const newText = aiReading + '\n\n' + data.interpretation;
      setAIReading(newText);
      setAIWordCount(countWords(newText));
      setAITruncated(isTextTruncated(data.interpretation));
      setAIContinueCount(prev => prev + 1);
    } catch (err) { setAIError('Ошибка: ' + err.message); }
    finally { setAILoading(false); }
  }

  async function handleDownload() {
    if (!result || !shareRef.current) return;
    setIsDownloading(true);
    const ok = await downloadAsPng(shareRef.current, getShareFilename('Аффирмация-дня', result.category));
    setIsDownloading(false);
    if (ok) alert('✅ Карточка сохранена!');
    else alert('❌ Ошибка генерации.');
  }

  function reset() {
    setResult(null);
    setName('');
    setDob('');
    setAIReading('');
    setAIError('');
  }

  const shortDesc = result ? `Категория: ${result.category}. ${result.text}` : '';

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>← На главную</Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>✨ Персональная аффирмация дня</h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Уникальная фраза-настройка, созданная специально для тебя на сегодня.
          </p>

          {!result ? (
            <form onSubmit={calculateAffirmation} className="card" style={{ maxWidth: 600, margin: '0 auto' }}>
              <div style={{ marginBottom: 22 }}>
                <label htmlFor="name">Как тебя зовут?</label>
                <input id="name" type="text" placeholder="Твоё имя" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required />
              </div>
              <div style={{ marginBottom: 26 }}>
                <label htmlFor="dob">Дата рождения</label>
                <input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} required style={{ colorScheme: 'dark' }} />
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }}>Получить аффирмацию дня ✦</button>
            </form>
          ) : (
            <div className="fade-in">
              {/* Основная карточка аффирмации */}
              <div className="card" style={{ textAlign: 'center', padding: '40px 24px', background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(212, 175, 55, 0.15))', border: '1px solid rgba(236, 72, 153, 0.3)', marginBottom: 32 }}>
                <div style={{ fontSize: 14, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 16 }}>
                  {result.category} • {result.date}
                </div>
                <div style={{ fontSize: 64, marginBottom: 24 }}>✨</div>
                <blockquote style={{ fontSize: 22, lineHeight: 1.6, color: 'var(--accent-2)', fontStyle: 'italic', margin: '0 0 24px 0', maxWidth: 600 }}>
                  «{result.text}»
                </blockquote>
                <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                  Для {result.name} • Число жизненного пути: {result.lifePath}
                </div>
              </div>

              {/* Практика дня */}
              <div className="card" style={{ padding: '24px', marginBottom: 32, background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                <h3 style={{ fontSize: 20, marginBottom: 12, color: '#a78bfa' }}>🧘 Практика дня</h3>
                <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>{result.practice}</p>
              </div>

              {/* Кнопка скачивания */}
              <button className="btn" onClick={handleDownload} disabled={isDownloading} style={{ width: '100%', marginBottom: 24, opacity: isDownloading ? 0.6 : 1 }}>
                {isDownloading ? '🖼 Генерируем картинку…' : '📥 Скачать карточку для соцсетей'}
              </button>
              <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: -16, marginBottom: 24 }}>
                Поделись своей аффирмацией дня в сторис
              </p>

              {/* ИИ-разбор */}
              {!aiReading && !aiLoading && (
                <div className="card" style={{ padding: '28px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(212,175,55,0.3)', marginBottom: 32 }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🔮</div>
                  <h3 style={{ fontSize: 22, marginBottom: 12 }}>Почему именно эта аффирмация?</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 20 }}>
                    Нейросеть объяснит, почему Вселенная выбрала для тебя именно эти слова сегодня, и как их применить в жизни.
                  </p>
                  <button className="btn" onClick={getAIReading} style={{ fontSize: 16, padding: '14px 32px' }}>
                    Получить объяснение ✦ (⭐ ⭐ 1)
                  </button>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>У тебя {getCredits()} {getStarWord(getCredits())}</div>
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              {aiLoading && !aiReading && (
                <div className="card" style={{ padding: '40px', textAlign: 'center', marginBottom: 32 }}>
                  <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
                  <p style={{ color: 'var(--muted)', marginTop: 20 }}>Вселенная готовит послание…</p>
                </div>
              )}

              {aiReading && (
                <div className="card" style={{ padding: '28px', marginBottom: 32 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>🔮 Послание Вселенной</div>
                    <span className="wordcount">📖 {aiWordCount} слов</span>
                  </div>
                  <div className="result-text" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 15 }}>{aiReading}</div>
                  {aiLoading && <p style={{ color: 'var(--muted)', marginTop: 16, fontSize: 13 }}>Дописываем…</p>}
                  {!aiLoading && aiTruncated && aiContinueCount < 2 && (
                    <div style={{ marginTop: 20, textAlign: 'center' }}>
                      <button className="btn btn-outline" onClick={handleAIContinue}>Продолжить разбор →</button>
                    </div>
                  )}
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: 28 }}>
                <button className="btn btn-ghost" onClick={reset}>Получить новую аффирмацию</button>
              </div>
            </div>
          )}

          <ShareButtons title="Моя аффирмация дня в LUNA" text="Уникальная фраза-настройка, созданная специально для меня на сегодня!" />
          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Аффирмации созданы в развлекательных и мотивационных целях.
          </p>
        </div>

        {/* Скрытая карточка для PNG */}
        {result && (
          <div style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
            <ShareCard ref={shareRef} type="Аффирмация дня" title={`«${result.text.slice(0, 60)}…»`} subtitle={`${result.category} • ${result.date}`} description={shortDesc} icon="✨" accentColor="#ec4899" userName={name} />
          </div>
        )}
      </main>
    </>
  );
}