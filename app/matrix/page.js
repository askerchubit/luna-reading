// app/matrix/page.js
// Матрица судьбы — подробные трактовки + ИИ-разбор + shareable-карточка + автозаполнение имени
'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { addToHistory, spendCredits, getCredits, getUserName, setUserName } from '@/lib/storage';
import ShareCard from '@/components/ShareCard';
import { downloadAsPng, getShareFilename } from '@/lib/share';
import ShareButtons from '@/components/ShareButtons';

// === ПОДРОБНЫЕ ТРАКТОВКИ 22 АРКАНОВ ===
const ARCANA_DEEP = {
  1: { name: 'Маг', text: 'Ты — творец своей реальности. Обладаешь мощной силой воли, харизмой и способностью воплощать идеи в жизнь. В любви ты инициатор, не ждёшь, а действуешь. В карьере — прирождённый лидер и новатор. Теневая сторона: манипуляции, эгоизм, использование людей. Твой урок: направлять силу на созидание, а не на контроль.' },
  2: { name: 'Жрица', text: 'Ты интуитивен и мудр. Обладаешь глубоким внутренним знанием, которое приходит через тишину и созерцание. В отношениях ты ценишь глубину и духовную связь, поверхностные связи тебя утомляют. В карьере тебе подходят науки, психология, эзотерика. Теневая сторона: скрытность, холодность, уход в себя. Твой урок: доверять интуиции и делиться мудростью.' },
  3: { name: 'Императрица', text: 'Ты несёшь энергию изобилия, красоты и заботы. Творческая натура, способная создавать уют и гармонию вокруг себя. В любви ты щедр, чувственен и стремишься к созданию семьи. В карьере преуспеваешь в искусстве, дизайне, работе с людьми. Теневая сторона: капризность, гиперопека, зависимость от комфорта. Твой урок: любить себя и позволять миру заботиться о тебе.' },
  4: { name: 'Император', text: 'Ты — структура и порядок. Обладаешь организаторскими способностями, умеешь брать ответственность и вести за собой. В отношениях ты надёжный партнёр, но иногда слишком controlling. В карьере — отличный управленец, бизнесмен, стратег. Теневая сторона: тирания, упрямство, эмоциональная закрытость. Твой урок: сочетать силу с гибкостью и эмпатией.' },
  5: { name: 'Иерофант', text: 'Ты — учитель и хранитель традиций. Стремишься к знаниям, мудрости и передаче опыта другим людям. В любви ты ценишь верность, традиционные ценности и духовное единство. В карьере тебе подходят преподавание, консультирование, духовные практики. Теневая сторона: догматизм, поучение других, нетерпимость к инакомыслию. Твой урок: учить через личный пример, а не через нотации.' },
  6: { name: 'Влюблённые', text: 'Ты стоишь перед выбором сердца. Твой путь — через любовь, гармонию и поиск своего истинного призвания. В отношениях ты идеалист, ищешь родственную душу. В карьере тебе важно делать то, что любишь, иначе выгоришь. Теневая сторона: нерешительность, идеализация партнёра, зависимость от чужого мнения. Твой урок: делать выбор сердцем и принимать его последствия.' },
  7: { name: 'Колесница', text: 'Ты — победитель. Обладаешь силой воли и решимостью преодолевать препятствия. Движение вперёд — твоя стихия. В любви ты завоеватель, тебе нравится динамика и вызовы. В карьере ты достигаешь целей через упорство и амбиции. Теневая сторона: агрессия, нетерпеливость, желание побеждать любой ценой. Твой урок: управлять своей энергией и помнить, что не всякая битва стоит сил.' },
  8: { name: 'Сила', text: 'Твоя сила — в мягкости и терпении. Ты умеешь укрощать внутренние страхи и вдохновлять других своей стойкостью. В отношениях ты тёплый, принимающий партнёр. В карьере тебе подходят сферы, где нужно убеждать, а не давить. Теневая сторона: подавление эмоций, слабость воли, сомнения в себе. Твой урок: принять свою внутреннюю силу и не бояться проявлять уязвимость.' },
  9: { name: 'Отшельник', text: 'Ты — искатель истины. Тебе важно время наедине с собой, чтобы найти ответы внутри. Мудрость приходит через уединение. В любви ты избирателен, тебе нужен партнёр, который уважает твоё пространство. В карьере ты аналитик, исследователь, эксперт. Теневая сторона: изоляция, высокомерие, страх близости. Твой урок: выходить к людям и делиться своим светом.' },
  10: { name: 'Колесо Фортуны', text: 'Ты умеешь ловить момент. Жизнь полна циклов, и ты интуитивно чувствуешь, когда действовать, а когда ждать. В отношениях ты лёгкий, непредсказуемый партнёр. В карьере тебе везёт в проектах, связанных с риском и переменами. Теневая сторона: пассивность, фатализм, нежелание брать ответственность. Твой урок: создавать свою удачу через осознанные действия.' },
  11: { name: 'Справедливость', text: 'Ты стремишься к балансу и честности. Обладаешь острым чувством справедливости и умеешь видеть суть вещей. В отношениях ты ценишь равноправие и честность. В карьере тебе подходят юриспруденция, аудит, аналитика. Теневая сторона: осуждение, холодность, зацикленность на правилах. Твой урок: понимать, что жизнь не всегда справедлива, но всегда мудра.' },
  12: { name: 'Повешенный', text: 'Ты умеешь смотреть на мир под другим углом. Твоя сила — в принятии и способности отпускать контроль. В отношениях ты жертвенный, эмпатичный партнёр. В карьере тебе подходят творческие и помогающие профессии. Теневая сторона: позиция жертвы, нерешительность, зависание в проблемах. Твой урок: менять перспективу и отпускать то, что не служит тебе.' },
  13: { name: 'Трансформация', text: 'Ты — феникс. Способен возрождаться после любых кризисов сильнее, чем прежде. Перемены — твой союзник. В любви ты интенсивный, страстный партнёр, не терпящий поверхностности. В карьере ты успешен в антикризисном управлении, психологии, трансформационных сферах. Теневая сторона: разрушение ради разрушения, страх перемен, манипуляции. Твой урок: отпускать старое с благодарностью.' },
  14: { name: 'Умеренность', text: 'Ты — алхимик жизни. Умеешь находить золотую середину, сочетать несочетаемое и создавать гармонию из противоположностей. В отношениях ты спокойный, уравновешенный партнёр. В карьере тебе подходят медицина, искусство, дипломатия. Теневая сторона: нерешительность, компромисс в ущерб себе, скука. Твой урок: находить баланс между духовным и материальным.' },
  15: { name: 'Искушение', text: 'Ты сталкиваешься с искушениями, но именно они делают тебя сильнее. Твой путь — осознанный выбор и работа с теневыми сторонами. В любви ты магнетический, страстный партнёр. В карьере тебе подходят бизнес, политика, психология. Теневая сторона: зависимости, манипуляции, материализм. Твой урок: принимать свою тень и превращать её в ресурс.' },
  16: { name: 'Башня', text: 'Ты способен разрушать старое, чтобы построить новое. Внезапные перемены — это не конец, а освобождение места для лучшего. В любви ты интенсивный, иногда провоцирующий партнёр. В карьере ты успешен в кризисных ситуациях, строительстве, реформах. Теневая сторона: агрессия, разрушение отношений, страх стабильности. Твой урок: строить на прочном фундаменте и не бояться перемен.' },
  17: { name: 'Звезда', text: 'Ты — источник вдохновения. Несёшь свет и надежду другим. Твой путь — через веру в себя и вселенную. В отношениях ты романтичный, идеалистичный партнёр. В карьере тебе подходят творчество, эзотерика, общественная деятельность. Теневая сторона: оторванность от реальности, разочарование, гордыня. Твой урок: сиять, оставаясь на земле.' },
  18: { name: 'Луна', text: 'Ты живёшь в мире образов и снов. Обладаешь богатым воображением и глубокой эмоциональной чувствительностью. В любви ты тонкий, интуитивный партнёр. В карьере тебе подходят искусство, психология, работа с подсознанием. Теневая сторона: иллюзии, страхи, эмоциональная нестабильность. Твой урок: доверять интуиции, но проверять факты.' },
  19: { name: 'Солнце', text: 'Ты — радость и свет. Обладаешь природным оптимизмом, умеешь согревать других своим присутствием. Успех приходит естественно. В любви ты щедрый, открытый, жизнерадостный партнёр. В карьере тебе подходят лидерство, творчество, работа с детьми. Теневая сторона: эгоцентризм, выгорание от избытка энергии, наивность. Твой урок: делиться светом, не сжигая себя.' },
  20: { name: 'Пробуждение', text: 'Ты слышишь внутренний зов к переменам. Способен к глубокому обновлению и осознанию своего истинного пути. В отношениях ты ищешь глубокую духовную связь. В карьере тебе подходят коучинг, целительство, общественные движения. Теневая сторона: страх перемен, чувство вины, ожидание спасителя. Твой урок: слушать свой внутренний голос и действовать по зову души.' },
  21: { name: 'Мир', text: 'Ты — завершитель циклов. Обладаешь целостностью и мудростью, которая приходит через опыт. Мир открывается тебе. В отношениях ты гармоничный, принимающий партнёр. В карьере тебе подходят международная деятельность, туризм, завершение крупных проектов. Теневая сторона: незавершённость, страх финала, разбросанность. Твой урок: доводить дела до конца и праздновать успех.' },
  22: { name: 'Шут', text: 'Ты — чистый потенциал. Начинаешь путь с открытым сердцем, готовый к любым приключениям. Доверие к жизни — твоя сила. В любви ты лёгкий, спонтанный, непредсказуемый партнёр. В карьере тебе подходят стартапы, творчество, всё новое и нестандартное. Теневая сторона: безответственность, наивность, бегство от проблем. Твой урок: доверять жизни, но сохранять осознанность.' },
};

function reduceToArcana(num) {
  while (num > 22) {
    num = String(num).split('').reduce((sum, digit) => sum + parseInt(digit), 0);
  }
  return num === 0 ? 22 : num;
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

export default function MatrixPage() {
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

  // Автозаполнение имени из localStorage
  useEffect(() => {
    const savedName = getUserName();
    if (savedName) setName(savedName);
  }, []);

  // Сохранение имени при вводе
  function handleNameChange(e) {
    const newName = e.target.value;
    setName(newName);
    if (newName.trim().length > 0) {
      setUserName(newName.trim());
    }
  }

  function calculateMatrix(e) {
    e.preventDefault();
    if (!name.trim() || !dob) return;

    const [year, month, day] = dob.split('-').map(Number);
    const arcanaDay = reduceToArcana(day);
    const arcanaMonth = reduceToArcana(month);
    const arcanaYear = reduceToArcana(String(year).split('').reduce((sum, d) => sum + parseInt(d), 0));
    const arcanaDestiny = reduceToArcana(arcanaDay + arcanaMonth + arcanaYear);

    const matrixResult = {
      name: name.trim(),
      dob,
      day: { num: arcanaDay, ...ARCANA_DEEP[arcanaDay] },
      month: { num: arcanaMonth, ...ARCANA_DEEP[arcanaMonth] },
      year: { num: arcanaYear, ...ARCANA_DEEP[arcanaYear] },
      destiny: { num: arcanaDestiny, ...ARCANA_DEEP[arcanaDestiny] },
    };

    setResult(matrixResult);
    setAIReading('');
    setAIError('');
    setAIWordCount(0);
    setAITruncated(false);
    setAIContinueCount(0);

    addToHistory({
      type: 'Матрица судьбы',
      question: `${name.trim()}, ${dob}`,
      data: matrixResult,
    });
  }

  async function getAIReading() {
    if (!result) return;
    if (!spendCredits(1)) {     
      setAIError('Недостаточно кредитов. Пополни баланс в личном кабинете.');
      return;
    }
    setAILoading(true);
    setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'matrix',
          data: {
            name: result.name,
            arcanaDay: `${result.day.num} — ${result.day.name}`,
            arcanaMonth: `${result.month.num} — ${result.month.name}`,
            arcanaYear: `${result.year.num} — ${result.year.name}`,
            arcanaDestiny: `${result.destiny.num} — ${result.destiny.name}`,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
      setAIReading(data.interpretation);      window.dispatchEvent(new CustomEvent('aiReadingComplete', { detail: { serviceType: 'Матрица судьбы' } }));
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
        body: JSON.stringify({ type: 'continue', data: { originalType: 'matrix', lastPart: aiReading.slice(-1000) } }),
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
    const title = `${result.day.num} ${result.day.name} · ${result.destiny.num} ${result.destiny.name}`;
    const ok = await downloadAsPng(shareRef.current, getShareFilename('Матрица-судьбы', title));
    setIsDownloading(false);
    if (ok) {
      alert('✅ Карточка сохранена! Теперь можно выложить её в Instagram, VK или Telegram.');
    } else {
      alert('❌ Не удалось сохранить картинку. Попробуй ещё раз.');
    }
  }

  function reset() {
    setResult(null);
    setName('');
    setDob('');
    setAIReading('');
    setAIError('');
  }

  const shortDesc = result
    ? `Аркан Дня: ${result.day.name}. Аркан Судьбы: ${result.destiny.name}. ${result.destiny.text.slice(0, 120)}…`
    : '';

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>
            🧿 Матрица судьбы
          </h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Узнай свои 4 ключевых аркана по дате рождения. Подробный разбор и синтез от ИИ.
          </p>

          {!result ? (
            <form onSubmit={calculateMatrix} className="card">
              <div style={{ marginBottom: 22 }}>
                <label htmlFor="name">Как тебя зовут?</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Твоё имя"
                  value={name}
                  onChange={handleNameChange}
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
              <button type="submit" className="btn" style={{ width: '100%' }}>
                Рассчитать матрицу ✦
              </button>
            </form>
          ) : (
            <div className="fade-in">
              <h2 style={{ fontSize: 24, textAlign: 'center', marginBottom: 24 }}>Матрица {result.name}</h2>

              <div style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
                {[
                  { label: 'Аркан дня', subtitle: 'Твой характер, как тебя видят люди', data: result.day, icon: '🌅' },
                  { label: 'Аркан месяца', subtitle: 'Твои таланты и связь с высшим', data: result.month, icon: '🌙' },
                  { label: 'Аркан года', subtitle: 'Кармические задачи и зона роста', data: result.year, icon: '🌟' },
                  { label: 'Аркан судьбы', subtitle: 'Главное предназначение', data: result.destiny, icon: '✨' },
                ].map((item) => (
                  <div key={item.label} className="card" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.08), rgba(139, 92, 246, 0.08))', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      <span style={{ fontSize: 32 }}>{item.icon}</span>
                      <div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase' }}>{item.label}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>{item.subtitle}</div>
                        <div style={{ fontSize: 22, color: 'var(--accent-2)', fontWeight: 'bold' }}>{item.data.num} — {item.data.name}</div>
                      </div>
                    </div>
                    <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--text)', margin: 0 }}>{item.data.text}</p>
                  </div>
                ))}
              </div>

              {/* Кнопка скачивания */}
              <button className="btn" onClick={handleDownload} disabled={isDownloading} style={{ width: '100%', marginBottom: 24, opacity: isDownloading ? 0.6 : 1 }}>
                {isDownloading ? '🖼 Генерируем картинку…' : '📥 Скачать карточку для соцсетей'}
              </button>
              <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: -16, marginBottom: 24 }}>
                Красивая картинка 1080×1920 — идеально для Instagram Stories, VK, Telegram
              </p>

              {/* Кнопка ИИ-разбора */}
              {!aiReading && !aiLoading && (
                <div className="card" style={{ padding: '28px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(212,175,55,0.3)', marginBottom: 32 }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🔮</div>
                  <h3 style={{ fontSize: 22, marginBottom: 12 }}>Хочешь узнать, как они работают вместе?</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 20, maxWidth: 600, margin: '0 auto 20px' }}>
                    Нейросеть составит персональный синтез твоей Матрицы с подробным анализом: как все 4 аркана влияют на твою личность, отношения, карьеру и предназначение.
                  </p>
                  <button className="btn" onClick={getAIReading} style={{ fontSize: 16, padding: '14px 32px' }}>Получить синтез Матрицы ✦ (💎 1 кредит)</button>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>У тебя {getCredits()} кредитов. Генерация займёт 30-40 секунд.</div>
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              {aiLoading && !aiReading && (
                <div className="card" style={{ padding: '40px', textAlign: 'center', marginBottom: 32 }}>
                  <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
                  <p style={{ color: 'var(--muted)', marginTop: 20 }}>Мастер Матрицы изучает твою карту…</p>
                </div>
              )}

              {aiReading && (
                <div className="card" style={{ padding: '28px', marginBottom: 32 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>🔮 Персональный синтез Матрицы</div>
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
                <button className="btn btn-ghost" onClick={reset}>Рассчитать для другого человека</button>
              </div>
            </div>
          )}

<ShareButtons title="Мой расклад Матрицы судьбы в LUNA" text="Посмотри мой расклад Матрицы судьбы — узнала свои кармические задачи и предназначение!" />         
 <ShareButtons title="Моя Матрица судьбы в LUNA" text="Рассчитала 22 аркана по дате рождения — узнала свои кармические задачи и предназначение!" />
          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Сервис создан в развлекательных целях. Матрица судьбы — это инструмент самопознания, а не предсказание будущего.
          </p>
        </div>

        {/* Скрытая карточка для PNG */}
        {result && (
          <div style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
            <ShareCard ref={shareRef} type="Матрица судьбы" title={`${result.day.num} · ${result.day.name}`} subtitle={`Аркан судьбы: ${result.destiny.num} · ${result.destiny.name}`} description={shortDesc} icon="🧿" accentColor="#d4af37" userName={name} />
          </div>
        )}
      </main>
    </>
  );
}