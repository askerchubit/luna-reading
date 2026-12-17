// app/daily/page.js
// Карта дня — детерминированный расклад + подробные трактовки + ИИ-персонализация + shareable-карточка
'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import ShareButtons from '@/components/ShareButtons';

import { addToHistory, spendCredits, getCredits , getStarWord } from '@/lib/storage';
import ShareCard from '@/components/ShareCard';
import { downloadAsPng, getShareFilename } from '@/lib/share';

const MAJOR_ARCANA_DEEP = [
  { num: 0, name: 'Шут', meaning: 'День новых начинаний и спонтанности.', love: 'В любви сегодня возможны неожиданные повороты. Не бойся сделать первый шаг или согласиться на спонтанное свидание.', career: 'Отличный день для старта нового проекта или идеи. Не бойся рисковать — удача на стороне смелых.', shadow: 'Опасность легкомыслия и безответственности. Не принимай важных финансовых решений на эмоциях.', advice: 'Доверься интуиции и сделай то, что давно откладывал из страха.' },
  { num: 1, name: 'Маг', meaning: 'День силы воли и манифестации. У тебя есть все ресурсы.', love: 'Ты можешь буквально «притянуть» нужного человека или ситуацию силой своего намерения. Будь уверен в себе.', career: 'Все инструменты в твоих руках. Действуй решительно, проявляй лидерские качества.', shadow: 'Риск манипуляций или эгоизма. Не пытайся контролировать других людей.', advice: 'Сфокусируйся на одной главной цели и направь на неё всю энергию.' },
  { num: 2, name: 'Жрица', meaning: 'День интуиции, тайн и внутреннего знания.', love: 'Слушай сердце, а не разум. Сегодня важны невербальные сигналы и тонкие чувства.', career: 'Не торопись с выводами. Собери больше информации, прежде чем действовать.', shadow: 'Замкнутость и уход в себя. Не игнорируй близких.', advice: 'Побудь в тишине, медитируй или веди дневник — ответы придут изнутри.' },
  { num: 3, name: 'Императрица', meaning: 'День изобилия, творчества и чувственности.', love: 'Прекрасный день для романтики, свиданий и проявления нежности. Наслаждайся близостью.', career: 'Творческие проекты пойдут отлично. Займись тем, что приносит эстетическое удовольствие.', shadow: 'Капризность или гиперопека. Позволь другим быть самостоятельными.', advice: 'Сделай что-то красивое: приготовь вкусный ужин, купи цветы, наведи уют.' },
  { num: 4, name: 'Император', meaning: 'День структуры, порядка и ответственности.', love: 'В отношениях важна стабильность и чёткие договорённости. Избегай хаоса.', career: 'Составь план, наведи порядок в делах. Дисциплина сегодня принесёт плоды.', shadow: 'Жёсткость и упрямство. Не дави на окружающих.', advice: 'Возьми ответственность за одну важную задачу и доведи её до конца.' },
  { num: 5, name: 'Иерофант', meaning: 'День обучения, традиций и поиска смысла.', love: 'Возможно получение важного совета от старшего или более опытного человека.', career: 'Хороший день для обучения, чтения, получения сертификатов. Следуй проверенным путям.', shadow: 'Догматизм и поучение других. Не навязывай своё мнение.', advice: 'Почитай книгу, пройди урок или поговори с наставником.' },
  { num: 6, name: 'Влюблённые', meaning: 'День выбора, гармонии и сердца.', love: 'Важный день для отношений. Возможны признания, важные разговоры или судьбоносные встречи.', career: 'Выбирай то, что любишь, а не то, что выгодно. Следуй за вдохновением.', shadow: 'Нерешительность и идеализация. Смотри на вещи реалистично.', advice: 'Сделай выбор, который резонирует с твоей душой, даже если он нелогичен.' },
  { num: 7, name: 'Колесница', meaning: 'День победы, движения и контроля.', love: 'В любви сегодня нужно проявить инициативу. Завоёвывай, действуй, не жди.', career: 'Препятствия отступят перед твоей решимостью. Двигайся вперёд, несмотря ни на что.', shadow: 'Агрессия и нетерпеливость. Не дави на газ слишком сильно.', advice: 'Поставь чёткую цель на день и достигни её любой ценой.' },
  { num: 8, name: 'Сила', meaning: 'День внутренней силы, терпения и мягкости.', love: 'Прояви терпение к партнёру. Мягкость сегодня сильнее любого давления.', career: 'Укроти свои страхи и сомнения. Ты сильнее, чем думаешь.', shadow: 'Подавление эмоций или слабость воли. Не бойся проявить уязвимость.', advice: 'Дыши глубоко и верь в себя. Твоя внутренняя сила — твой главный ресурс.' },
  { num: 9, name: 'Отшельник', meaning: 'День уединения и поиска истины.', love: 'Тебе может понадобиться личное пространство. Это нормально — побыть одному.', career: 'Анализируй, исследуй, углубляйся в детали. Избегай шумных собраний.', shadow: 'Изоляция и высокомерие. Не закрывайся от мира полностью.', advice: 'Отключи телефон, прогуляйся в тишине, подумай о жизни.' },
  { num: 10, name: 'Колесо Фортуны', meaning: 'День перемен, циклов и удачи.', love: 'Возможны неожиданные встречи или повороты в отношениях. Доверься потоку.', career: 'Лови момент! Сегодня удача может улыбнуться в делах.', shadow: 'Пассивность и фатализм. Не плыви по течению — создавай свою удачу.', advice: 'Прими перемены с открытым сердцем. Всё меняется к лучшему.' },
  { num: 11, name: 'Справедливость', meaning: 'День баланса, честности и кармы.', love: 'Будь честен с партнёром и с собой. Кармические последствия твоих действий.', career: 'Разберись с долгами (финансовыми или эмоциональными). Будь объективен.', shadow: 'Осуждение и холодность. Жизнь не всегда справедлива, но всегда мудра.', advice: 'Поступи по совести, даже если это сложно. Баланс восстановится.' },
  { num: 12, name: 'Повешенный', meaning: 'День паузы и нового взгляда.', love: 'Не торопи события. Посмотри на ситуацию под другим углом.', career: 'Возможно временное затишье. Используй его для переосмысления стратегии.', shadow: 'Позиция жертвы и нерешительность. Отпусти контроль.', advice: 'Замри и посмотри на мир глазами другого человека.' },
  { num: 13, name: 'Трансформация', meaning: 'День глубоких перемен и отпускания старого.', love: 'Возможны трансформации в отношениях. Отпусти то, что изжило себя.', career: 'Закрой старые проекты, чтобы освободить место для новых.', shadow: 'Страх перемен и цепляние за прошлое. Не бойся разрушений.', advice: 'Отпусти с благодарностью то, что больше не служит тебе.' },
  { num: 14, name: 'Умеренность', meaning: 'День гармонии, баланса и терпения.', love: 'Ищи золотую середину в отношениях. Избегай крайностей.', career: 'Смешивай идеи, ищи компромисс. Не торопись.', shadow: 'Нерешительность и скука. Баланс — это не застой.', advice: 'Найди баланс между работой и отдыхом сегодня.' },
  { num: 15, name: 'Искушение', meaning: 'День работы с теневыми сторонами.', love: 'Возможны сильные страсти и искушения. Осознанный выбор сделает тебя сильнее.', career: 'Будь осторожен с манипуляциями и теневыми схемами.', shadow: 'Зависимости и материализм. Принимай свою тень, но не поддавайся ей.', advice: 'Заметь свои слабости и сделай один шаг к свободе от них.' },
  { num: 16, name: 'Башня', meaning: 'День внезапных перемен и освобождения.', love: 'Возможны неожиданные откровения или разрывы. Это очищает путь для лучшего.', career: 'Старые структуры могут рухнуть. Не бойся — строишь на новом месте.', shadow: 'Агрессия и страх стабильности. Прими перемены.', advice: 'Не цепляйся за старое. То, что рушится, мешало твоему росту.' },
  { num: 17, name: 'Звезда', meaning: 'День надежды, вдохновения и веры.', love: 'Романтичный и светлый день. Верь в любовь и в себя.', career: 'Ты на правильном пути. Вселенная посылает знаки поддержки.', shadow: 'Оторванность от реальности и гордыня. Сияй, но оставайся на земле.', advice: 'Загадай желание и верь в его исполнение.' },
  { num: 18, name: 'Луна', meaning: 'День иллюзий, снов и подсознания.', love: 'Не всё так, как кажется. Доверяй интуиции, но проверяй факты.', career: 'Избегай мутных схем. Будь внимателен к деталям.', shadow: 'Страхи и эмоциональная нестабильность. Запиши свои сны.', advice: 'Слушай интуицию, но не принимай важных решений в тумане.' },
  { num: 19, name: 'Солнце', meaning: 'День радости, успеха и света.', love: 'Прекрасный день для любви, встреч и проявления чувств. Наслаждайся моментом.', career: 'Успех придёт естественно. Делись идеями, сияй.', shadow: 'Эгоцентризм и выгорание. Делись светом, не сжигая себя.', advice: 'Улыбнись миру — он ответит взаимностью.' },
  { num: 20, name: 'Пробуждение', meaning: 'День осознания и обновления.', love: 'Возможно глубокое осознание своих чувств или отношений. Слушай внутренний зов.', career: 'Время действовать по велению души, а не из страха.', shadow: 'Чувство вины и ожидание спасителя. Ты сам кузнец своего счастья.', advice: 'Сделай то, что давно откладывал — это твой путь.' },
  { num: 21, name: 'Мир', meaning: 'День завершения цикла и целостности.', love: 'Гармония и принятие в отношениях. Празднуй успех.', career: 'Заверши важный проект. Подведи итоги и поблагодари себя.', shadow: 'Незавершённость и страх финала. Доводи дела до конца.', advice: 'Празднуй свои достижения, даже самые маленькие.' },
  { num: 22, name: 'Шут', meaning: 'День чистого потенциала и доверия жизни.', love: 'Лёгкость и спонтанность в отношениях. Не усложняй.', career: 'Начни что-то новое с открытым сердцем. Доверься процессу.', shadow: 'Безответственность и наивность. Доверяй жизни, но сохраняй осознанность.', advice: 'Сделай шаг в неизвестность — там твоё приключение.' },
];

function getDailySeed() {
  const now = new Date();
  return now.getDate() + (now.getMonth() + 1) + now.getFullYear();
}

function getDailyCard() {
  const seed = getDailySeed();
  const index = seed % MAJOR_ARCANA_DEEP.length;
  const reversed = seed % 2 === 0;
  return { ...MAJOR_ARCANA_DEEP[index], reversed, date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) };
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

export default function DailyPage() {
  const [card, setCard] = useState(null);
  const [saved, setSaved] = useState(false);
  const [aiReading, setAIReading] = useState('');
  const [aiLoading, setAILoading] = useState(false);
  const [aiError, setAIError] = useState('');
  const [aiWordCount, setAIWordCount] = useState(0);
  const [aiTruncated, setAITruncated] = useState(false);
  const [aiContinueCount, setAIContinueCount] = useState(0);
  const [userName, setUserName] = useState('');

  // Состояния для shareable-карточки
  const shareRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => { setCard(getDailyCard()); }, []);

  function saveToHistory() {
    if (!card || saved) return;
    addToHistory({ type: 'Карта дня', question: card.date, data: card });
    setSaved(true);
    alert('✅ Карта дня сохранена в историю!');
  }

  async function getAIReading() {
    if (!card) return;
    if (!userName.trim()) { setAIError('Пожалуйста, введи своё имя для персонализации.'); return; }
    if (!spendCredits(1)) { setAIError('Недостаточно звёзд. Пополни баланс в личном кабинете.'); return; }
    setAILoading(true);
    setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'daily', data: { name: userName.trim(), cardName: `${card.num} — ${card.name}`, reversed: card.reversed } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
      setAIReading(data.interpretation);      window.dispatchEvent(new CustomEvent('aiReadingComplete', { detail: { serviceType: 'Карта дня' } }));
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
        body: JSON.stringify({ type: 'continue', data: { originalType: 'daily', lastPart: aiReading.slice(-1000) } }),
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

  // === Функция скачивания карточки ===
  async function handleDownload() {
    if (!card || !shareRef.current) return;
    setIsDownloading(true);
    const ok = await downloadAsPng(shareRef.current, getShareFilename('Карта-дня', card.name));
    setIsDownloading(false);
    if (ok) {
      alert('✅ Карточка сохранена! Теперь можно выложить её в Instagram, VK или Telegram.');
    } else {
      alert('❌ Не удалось сохранить картинку. Попробуй ещё раз.');
    }
  }

  if (!card) {
    return (
      <>
        <div className="stars" />
        <main className="container">
          <div style={{ textAlign: 'center', paddingTop: 80 }}>
            <p style={{ color: 'var(--muted)' }}>Загрузка...</p>
          </div>
        </main>
      </>
    );
  }

  const shortDesc = `${card.meaning}{card.reversed ? '(перевёрнутая)' : ''}`;

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>← На главную</Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>🌙 Карта дня</h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Послание на {card.date}. Одинаково для всех пользователей.
          </p>

          <div className="card" style={{ textAlign: 'center', padding: '40px 24px', background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(139, 92, 246, 0.1))', border: '1px solid rgba(212, 175, 55, 0.3)', marginBottom: 32 }}>
            <div style={{ fontSize: 14, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 16 }}>Аркан дня</div>
            <div style={{ fontSize: 48, marginBottom: 16 }}>{card.reversed ? '🔄' : '✨'}</div>
            <h2 style={{ fontSize: 32, color: 'var(--accent-2)', marginBottom: 8 }}>{card.num} — {card.name}</h2>
            {card.reversed && <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>(перевёрнутая позиция)</div>}
            <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--text)', marginBottom: 24, fontStyle: 'italic' }}>{card.meaning}</p>
          </div>

          <h3 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)', textAlign: 'center' }}>✦ Как эта карта влияет на сферы жизни ✦</h3>
          <div style={{ display: 'grid', gap: 16, marginBottom: 32 }}>
            <div className="card" style={{ padding: 24, background: 'rgba(236, 72, 153, 0.05)', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
              <h4 style={{ fontSize: 18, color: '#f472b6', marginBottom: 12 }}>❤️ Любовь и отношения</h4>
              <p style={{ fontSize: 15, lineHeight: 1.6, margin: 0 }}>{card.love}</p>
            </div>
            <div className="card" style={{ padding: 24, background: 'rgba(251, 191, 36, 0.05)', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
              <h4 style={{ fontSize: 18, color: '#fbbf24', marginBottom: 12 }}>💼 Работа и финансы</h4>
              <p style={{ fontSize: 15, lineHeight: 1.6, margin: 0 }}>{card.career}</p>
            </div>
            <div className="card" style={{ padding: 24, background: 'rgba(248, 113, 113, 0.05)', border: '1px solid rgba(248, 113, 113, 0.2)' }}>
              <h4 style={{ fontSize: 18, color: '#f87171', marginBottom: 12 }}>⚠️ Предостережение (Тень)</h4>
              <p style={{ fontSize: 15, lineHeight: 1.6, margin: 0 }}>{card.shadow}</p>
            </div>
            <div className="card" style={{ padding: 24, background: 'rgba(74, 222, 128, 0.05)', border: '1px solid rgba(74, 222, 128, 0.2)' }}>
              <h4 style={{ fontSize: 18, color: '#4ade80', marginBottom: 12 }}>✨ Совет на день</h4>
              <p style={{ fontSize: 15, lineHeight: 1.6, margin: 0 }}>{card.advice}</p>
            </div>
          </div>

          {/* === КНОПКА СКАЧАТЬ КАРТОЧКУ === */}
          <button className="btn" onClick={handleDownload} disabled={isDownloading} style={{ width: '100%', marginBottom: 24, opacity: isDownloading ? 0.6 : 1 }}>
            {isDownloading ? '🖼 Генерируем картинку…' : '📥 Скачать карточку для соцсетей'}
          </button>
          <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: -16, marginBottom: 24 }}>
            Красивая картинка 1080×1920 — идеально для Instagram Stories, VK, Telegram
          </p>

          {/* === КНОПКА ИИ-ПЕРСОНАЛИЗАЦИИ === */}
          {!aiReading && !aiLoading && (
            <div className="card" style={{ padding: '28px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(212,175,55,0.3)', marginBottom: 32 }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🔮</div>
              <h3 style={{ fontSize: 22, marginBottom: 12 }}>Хочешь узнать, как карта влияет именно на тебя?</h3>
              <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 20, maxWidth: 600, margin: '0 auto 20px' }}>
                Нейросеть составит персональный разбор карты дня с подробным анализом с учётом твоего имени и ситуации.
              </p>
              <div style={{ marginBottom: 20, maxWidth: 400, margin: '0 auto 20px' }}>
                <input type="text" placeholder="Введи своё имя" value={userName} onChange={(e) => setUserName(e.target.value)} maxLength={40} style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)', background: 'rgba(0,0,0,0.3)', color: 'var(--text)', fontSize: 15, boxSizing: 'border-box' }} />
              </div>
              <button className="btn" onClick={getAIReading} style={{ fontSize: 16, padding: '14px 32px' }}>Персонализировать карту дня ✦ (⭐ ⭐ 1)</button>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>У тебя {getCredits()} {getStarWord(getCredits())}. Генерация займёт 30-40 секунд.</div>
              {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
            </div>
          )}

          {aiLoading && !aiReading && (
            <div className="card" style={{ padding: '40px', textAlign: 'center', marginBottom: 32 }}>
              <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
              <p style={{ color: 'var(--muted)', marginTop: 20 }}>Астролог изучает твою карту дня…</p>
            </div>
          )}

          {aiReading && (
            <div className="card" style={{ padding: '28px', marginBottom: 32 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>🔮 Персональный разбор карты дня</div>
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

          <div style={{ textAlign: 'center', marginTop: 28, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn" onClick={saveToHistory} disabled={saved} style={{ opacity: saved ? 0.5 : 1 }}>{saved ? '✅ Сохранено' : 'Сохранить в историю'}</button>
            <button className="btn btn-ghost" onClick={() => window.location.reload()}>Обновить страницу</button>
          </div>

          <ShareButtons title="Моя Карта дня в LUNA" text="Ежедневный расклад на сегодня — один и тот же для всех в течение дня!" />
          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Карта дня — это инструмент для размышления, а не предсказание будущего. Используй её как повод для саморефлексии.
          </p>
        </div>

        {/* === СКРЫТАЯ КАРТОЧКА ДЛЯ ГЕНЕРАЦИИ PNG === */}
        <div style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
          <ShareCard ref={shareRef} type="Карта дня" title={`${card.num} · ${card.name}`} subtitle={card.date} description={shortDesc} icon={card.reversed ? '🔄' : '✨'} accentColor="#d4af37" />
        </div>
      </main>
    </>
  );
}