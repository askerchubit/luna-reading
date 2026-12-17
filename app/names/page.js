// app/names/page.js
// Совместимость по именам и датам рождения (Нумерология + ИИ-синтез + shareable-карточка)
'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';
import ShareButtons from '@/components/ShareButtons';

import { addToHistory, spendCredits, getCredits , getStarWord } from '@/lib/storage';
import ShareCard from '@/components/ShareCard';
import { downloadAsPng, getShareFilename } from '@/lib/share';

const SPECIAL_COUPLE = { name1: 'аскер', dob1: '2000-05-31', name2: 'эльмира', dob2: '2002-01-16' };

function isSpecialCouple(n1, d1, n2, d2) {
  const a = n1.toLowerCase().trim();
  const b = n2.toLowerCase().trim();
  return (a === SPECIAL_COUPLE.name1 && b === SPECIAL_COUPLE.name2 && d1 === SPECIAL_COUPLE.dob1 && d2 === SPECIAL_COUPLE.dob2) ||
         (a === SPECIAL_COUPLE.name2 && b === SPECIAL_COUPLE.name1 && d1 === SPECIAL_COUPLE.dob2 && d2 === SPECIAL_COUPLE.dob1);
}

const PYTHAGORAS = { 'а':1,'и':1,'с':1,'ъ':1,'б':2,'й':2,'т':2,'ы':2,'в':3,'к':3,'у':3,'ь':3,'г':4,'л':4,'ф':4,'э':4,'д':5,'м':5,'х':5,'ю':5,'е':6,'н':6,'ц':6,'я':6,'ё':7,'о':7,'ч':7,'ж':8,'п':8,'ш':8,'з':9,'р':9,'щ':9 };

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
function getDestinyNumber(name) {
  if (!name) return 0;
  return reduceNumber(name.toLowerCase().split('').reduce((acc, char) => acc + (PYTHAGORAS[char] || 0), 0));
}

const LIFE_PATH_TRAITS = {
  1:'Лидер, первопроходец. Независимость, амбиции, сила воли.',
  2:'Дипломат, миротворец. Чувствительность, партнёрство, интуиция.',
  3:'Творец, оптимист. Самовыражение, вдохновение, общительность.',
  4:'Строитель, практик. Надёжность, порядок, трудолюбие.',
  5:'Искатель свободы. Перемены, адаптивность, любознательность.',
  6:'Наставник, хранитель. Ответственность, забота, гармония.',
  7:'Мыслитель, аналитик. Глубина, духовность, поиск истины.',
  8:'Управленец, стратег. Власть, материальный успех, сила.',
  9:'Гуманист, филантроп. Сострадание, мудрость, завершение циклов.',
  11:'Мастер-число. Вдохновитель, духовный лидер, высокая интуиция.',
  22:'Мастер-число. Архитектор реальности, масштабные проекты.',
  33:'Мастер-число. Учитель любви, безусловное сострадание.',
};

const LOVE_TRAITS = {
  1:'В любви ты лидер и инициатор. Тебе нужен партнёр, который уважает твою независимость.',
  2:'Ты создан для партнёрства. Тебе жизненно необходима гармония и близость.',
  3:'Ты приносишь в отношения радость, лёгкость и творчество. С тобой никогда не бывает скучно.',
  4:'Ты надёжный и верный партнёр. Для тебя любовь — это действие, забота и создание прочного фундамента.',
  5:'Ты ценишь свободу и разнообразие. Рутина убивает твои чувства.',
  6:'Ты — воплощение заботы и семейных ценностей. Ты создаёшь уют и берёшь ответственность за близких.',
  7:'Ты избирателен в любви. Тебе нужна глубокая интеллектуальная и духовная связь.',
  8:'Ты амбициозен и щедр. Ты готов обеспечивать партнёра и вести его к успеху.',
  9:'Ты любишь широко и бескорыстно. Ты способен принять партнёра со всеми недостатками.',
  11:'Ты ищешь родственную душу. Твоя интуиция в любви обострена.',
  22:'Ты строишь отношения как великий проект. Ты надёжен, масштабен в чувствах.',
  33:'Ты любишь безусловно, как родитель. Ты готов исцелять и поддерживать партнёра.',
};

function getCompatibilityScore(lp1, lp2) {
  const sum = lp1 + lp2;
  const diff = Math.abs(lp1 - lp2);
  let score = 100 - (diff * 5);
  if (sum === 11 || sum === 22 || sum === 33) score += 10;
  if (score > 98) score = 98;
  if (score < 40) score = 40;
  return score;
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

const PERFECT_TEXTS = {
  general: 'Ваша пара — это редчайшее явление в нумерологии. Числа ваших дат рождения и имён образуют идеальную гармонию, которую мастера называют «союзом родственных душ». Вы не просто подходите друг другу — вы дополняете друг друга на всех уровнях: эмоциональном, интеллектуальном, духовном и физическом. Вместе вы создаёте нечто большее, чем сумма двух людей. Это союз, который усиливает обоих.',
  emotional: 'Ваша эмоциональная связь — это телепатия без слов. Вы чувствуете настроение друг друга на расстоянии, понимаете с полувзгляда, утешаете без просьбы. Между вами нет места ревности, недоверию или холодности. Ваша любовь — это не вспышка, а ровное тёплое пламя, которое согревает всю жизнь. Вы — тихая гавань друг для друга в бушующем мире.',
  daily: 'В быту вы — идеальная команда. Один создаёт структуру, другой наполняет её жизнью и теплом. Вы не спорите из-за мелочей, потому что видите общую картину. Ваш дом — это место силы, куда хочется возвращаться. Вместе вы строите не просто быт, а целую вселенную, в которой обоим комфортно расти.',
  growth: 'Ваша главная сила — в том, что вы делаете друг друга лучше. Рядом с Эльмирой Аскер раскрывает свою глубину и мудрость, рядом с Аскером Эльмира чувствует себя в безопасности и расцветает. Ваш союз — это не终点, а начало большого пути. Вместе вы способны на всё: построить семью, реализовать мечты, изменить мир вокруг себя. Ваша совместимость — это дар, который нужно беречь.',
};

export default function NamesPage() {
  const [name1, setName1] = useState('');
  const [dob1, setDob1] = useState('');
  const [name2, setName2] = useState('');
  const [dob2, setDob2] = useState('');
  const [result, setResult] = useState(null);
  const [isPerfect, setIsPerfect] = useState(false);

  const [aiReading, setAIReading] = useState('');
  const [aiLoading, setAILoading] = useState(false);
  const [aiError, setAIError] = useState('');
  const [aiWordCount, setAIWordCount] = useState(0);
  const [aiTruncated, setAITruncated] = useState(false);
  const [aiContinueCount, setAIContinueCount] = useState(0);

  // Состояния для shareable-карточки
  const shareRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  function calculateCompatibility(e) {
    e.preventDefault();
    if (!name1.trim() || !dob1 || !name2.trim() || !dob2) return;

    const perfect = isSpecialCouple(name1, dob1, name2, dob2);
    setIsPerfect(perfect);

    let score, lp1, lp2, dn1, dn2;
    if (perfect) {
      lp1 = getLifePath(dob1); lp2 = getLifePath(dob2);
      dn1 = getDestinyNumber(name1); dn2 = getDestinyNumber(name2);
      score = 100;
    } else {
      lp1 = getLifePath(dob1); dn1 = getDestinyNumber(name1);
      lp2 = getLifePath(dob2); dn2 = getDestinyNumber(name2);
      score = getCompatibilityScore(lp1, lp2);
    }

    const compatResult = {
      person1: { name: name1.trim(), lp: lp1, dn: dn1 },
      person2: { name: name2.trim(), lp: lp2, dn: dn2 },
      score,
      lp1Traits: LIFE_PATH_TRAITS[lp1] || '',
      lp2Traits: LIFE_PATH_TRAITS[lp2] || '',
      love1: LOVE_TRAITS[lp1] || '',
      love2: LOVE_TRAITS[lp2] || '',
    };

    setResult(compatResult);
    setAIReading(''); setAIError(''); setAIWordCount(0); setAITruncated(false); setAIContinueCount(0);

    addToHistory({ type: 'Совместимость по именам', question: `${name1.trim()} & ${name2.trim()}`, data: { score, lp1, lp2 } });
  }

  async function getAIReading() {
    if (!result) return;
    if (!spendCredits(1)) { setAIError('Недостаточно звёзд. Пополни баланс в личном кабинете.'); return; }
    setAILoading(true); setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'names', data: { name1: result.person1.name, name2: result.person2.name, lp1: result.person1.lp, lp2: result.person2.lp, dn1: result.person1.dn, dn2: result.person2.dn, score: result.score } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
      setAIReading(data.interpretation);      window.dispatchEvent(new CustomEvent('aiReadingComplete', { detail: { serviceType: 'Совместимость по именам' } }));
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
    setAILoading(true); setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'continue', data: { originalType: 'names', lastPart: aiReading.slice(-1000) } }),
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
    if (!result || !shareRef.current) return;
    setIsDownloading(true);
    const title = `${result.person1.name} & ${result.person2.name} — ${result.score}%`;
    const ok = await downloadAsPng(shareRef.current, getShareFilename('Совместимость', title));
    setIsDownloading(false);
    if (ok) {
      alert('✅ Карточка сохранена! Теперь можно выложить её в Instagram, VK или Telegram.');
    } else {
      alert('❌ Не удалось сохранить картинку. Попробуй ещё раз.');
    }
  }

  function reset() {
    setResult(null); setIsPerfect(false);
    setAIReading(''); setAIError('');
  }

  const shortDesc = result ? `Индекс гармонии: ${result.score}%. ${result.person1.name} (Число Пути ${result.person1.lp}) и ${result.person2.name} (Число Пути ${result.person2.lp}).` : '';

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>← На главную</Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>💕 Совместимость по именам</h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>Нумерологический разбор двух людей по именам и датам рождения.</p>

          {!result ? (
            <form onSubmit={calculateCompatibility} className="card">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 24 }}>
                <div style={{ padding: 20, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                  <h3 style={{ fontSize: 18, marginBottom: 16, color: 'var(--accent-2)' }}>Партнёр 1</h3>
                  <div style={{ marginBottom: 16 }}><label htmlFor="name1">Имя</label><input id="name1" type="text" placeholder="Имя" value={name1} onChange={(e) => setName1(e.target.value)} maxLength={40} required /></div>
                  <div><label htmlFor="dob1">Дата рождения</label><input id="dob1" type="date" value={dob1} onChange={(e) => setDob1(e.target.value)} required style={{ colorScheme: 'dark' }} /></div>
                </div>
                <div style={{ padding: 20, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                  <h3 style={{ fontSize: 18, marginBottom: 16, color: 'var(--accent-2)' }}>Партнёр 2</h3>
                  <div style={{ marginBottom: 16 }}><label htmlFor="name2">Имя</label><input id="name2" type="text" placeholder="Имя" value={name2} onChange={(e) => setName2(e.target.value)} maxLength={40} required /></div>
                  <div><label htmlFor="dob2">Дата рождения</label><input id="dob2" type="date" value={dob2} onChange={(e) => setDob2(e.target.value)} required style={{ colorScheme: 'dark' }} /></div>
                </div>
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }}>Рассчитать совместимость ✦</button>
            </form>
          ) : (
            <div className="fade-in">
              <h2 style={{ fontSize: 24, textAlign: 'center', marginBottom: 24 }}>{result.person1.name} & {result.person2.name}</h2>

              <div className="card" style={{ textAlign: 'center', padding: '32px 24px', marginBottom: 24, background: isPerfect ? 'linear-gradient(135deg, rgba(236, 72, 153, 0.2), rgba(212, 175, 55, 0.2))' : 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(139, 92, 246, 0.1))', border: isPerfect ? '2px solid rgba(212, 175, 55, 0.5)' : '1px solid rgba(236, 72, 153, 0.3)' }}>
                <div style={{ fontSize: 14, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 12 }}>Индекс гармонии</div>
                <div style={{ fontSize: 72, fontWeight: 'bold', color: isPerfect ? '#d4af37' : 'var(--accent-2)', marginBottom: 8, textShadow: isPerfect ? '0 0 20px rgba(212, 175, 55, 0.5)' : 'none' }}>{result.score}%</div>
                {isPerfect && <div style={{ fontSize: 16, color: '#d4af37', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: 16 }}>✦ Идеальная пара ✦</div>}
                <div style={{ width: '100%', height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.1)', overflow: 'hidden', maxWidth: 300, margin: '0 auto' }}>
                  <div style={{ width: `${result.score}%`, height: '100%', background: isPerfect ? 'linear-gradient(90deg, #d4af37, #ec4899, #d4af37)' : 'linear-gradient(90deg, #ec4899, #8b5cf6)', borderRadius: 4 }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 24 }}>
                <div className="card" style={{ padding: 20 }}>
                  <h3 style={{ fontSize: 18, marginBottom: 12, color: 'var(--accent-2)' }}>{result.person1.name}</h3>
                  <div style={{ fontSize: 14, marginBottom: 8 }}><strong>Число Пути:</strong> {result.person1.lp}</div>
                  <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 12 }}>{result.lp1Traits}</div>
                  <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5, fontStyle: 'italic' }}>❤️ В любви: {result.love1}</div>
                </div>
                <div className="card" style={{ padding: 20 }}>
                  <h3 style={{ fontSize: 18, marginBottom: 12, color: 'var(--accent-2)' }}>{result.person2.name}</h3>
                  <div style={{ fontSize: 14, marginBottom: 8 }}><strong>Число Пути:</strong> {result.person2.lp}</div>
                  <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 12 }}>{result.lp2Traits}</div>
                  <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5, fontStyle: 'italic' }}>❤️ В любви: {result.love2}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
                <div className="card" style={{ padding: 24, background: isPerfect ? 'rgba(212, 175, 55, 0.05)' : 'transparent' }}>
                  <h3 style={{ fontSize: 20, marginBottom: 12, color: 'var(--accent-2)' }}>💞 {isPerfect ? 'Ваша уникальная связь' : 'Общая энергия пары'}</h3>
                  <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>{isPerfect ? PERFECT_TEXTS.general : `Ваша связь сочетает энергию числа ${result.person1.lp} и числа ${result.person2.lp}. Это создаёт уникальный ритм отношений. ${result.score > 75 ? 'Между вами есть естественное притяжение и взаимопонимание. Вы легко чувствуете друг друга без слов.' : result.score > 50 ? 'Ваши энергии дополняют друг друга, но требуют осознанной работы. Различия могут стать вашей силой, если вы научитесь их ценить.' : 'Ваши энергии контрастны. Это может быть как мощным магнитом, так и источником трений. Ключ к успеху — уважение к различиям.'}`}</p>
                </div>
                <div className="card" style={{ padding: 24, background: isPerfect ? 'rgba(212, 175, 55, 0.05)' : 'transparent' }}>
                  <h3 style={{ fontSize: 20, marginBottom: 12, color: 'var(--accent-2)' }}>❤️ {isPerfect ? 'Телепатия чувств' : 'Эмоциональная связь'}</h3>
                  <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>{isPerfect ? PERFECT_TEXTS.emotional : `В любви вы проявляете себя через призму своих Чисел Судьбы (${result.person1.dn} и ${result.person2.dn}). ${result.person1.dn === result.person2.dn ? 'У вас одинаковые глубинные ценности, что создаёт чувство "родственной души".' : 'Ваши эмоциональные потребности различаются. Одному нужно больше свободы, другому — больше близости. Находите баланс через честный диалог.'}`}</p>
                </div>
                <div className="card" style={{ padding: 24, background: isPerfect ? 'rgba(212, 175, 55, 0.05)' : 'transparent' }}>
                  <h3 style={{ fontSize: 20, marginBottom: 12, color: 'var(--accent-2)' }}>🏠 {isPerfect ? 'Ваш общий мир' : 'Быт и рутина'}</h3>
                  <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>{isPerfect ? PERFECT_TEXTS.daily : `В повседневной жизни ваши Числа Пути (${result.person1.lp} и ${result.person2.lp}) диктуют разные подходы к порядку и целям. ${result.person1.lp % 2 === 0 && result.person2.lp % 2 === 0 ? 'Вы оба цените стабильность, что создаёт надёжный фундамент для семьи.' : result.person1.lp % 2 !== 0 && result.person2.lp % 2 !== 0 ? 'Вы оба любите перемены и движение. Вам никогда не будет скучно вместе, но важно иногда заземляться.' : 'Один из вас создаёт структуру, другой вносит в неё жизнь и спонтанность. Это идеальное разделение ролей, если вы не будете бороться за контроль.'}`}</p>
                </div>
                <div className="card" style={{ padding: 24, background: isPerfect ? 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(236, 72, 153, 0.05))' : 'rgba(212, 175, 55, 0.05)', border: isPerfect ? '1px solid rgba(212, 175, 55, 0.3)' : '1px solid rgba(212, 175, 55, 0.2)' }}>
                  <h3 style={{ fontSize: 20, marginBottom: 12, color: 'var(--accent-2)' }}>{isPerfect ? '✨ Ваш совместный путь' : '🌱 Точки роста и совет'}</h3>
                  <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>{isPerfect ? PERFECT_TEXTS.growth : `Главная задача вашей пары — научиться слышать не только себя, но и партнёра. ${result.score > 80 ? 'Ваша совместимость высока, но не расслабляйтесь: даже идеальные пары требуют внимания и заботы.' : 'Не пытайтесь переделать друг друга. Ваша сила — в синтезе разных энергий. Примите различия как дар, а не как препятствие.'}`}</p>
                </div>
              </div>

              {/* === КНОПКА СКАЧАТЬ КАРТОЧКУ === */}
              <button className="btn" onClick={handleDownload} disabled={isDownloading} style={{ width: '100%', marginBottom: 24, opacity: isDownloading ? 0.6 : 1 }}>
                {isDownloading ? '🖼 Генерируем картинку…' : '📥 Скачать карточку для соцсетей'}
              </button>
              <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: -16, marginBottom: 24 }}>
                Красивая картинка 1080×1920 — идеально для Instagram Stories, VK, Telegram
              </p>

              {/* === КНОПКА ИИ-РАЗБОРА (только для обычных пар) === */}
              {!isPerfect && !aiReading && !aiLoading && (
                <div className="card" style={{ padding: '28px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(212,175,55,0.3)', marginBottom: 32 }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🔮</div>
                  <h3 style={{ fontSize: 22, marginBottom: 12 }}>Хотите глубокий анализ вашей пары?</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 20, maxWidth: 600, margin: '0 auto 20px' }}>Нейросеть составит персональный разбор вашей совместимости с подробным анализом: психология, быт, финансы, дети, вызовы и прогноз на будущее.</p>
                  <button className="btn" onClick={getAIReading} style={{ fontSize: 16, padding: '14px 32px' }}>Получить ИИ-разбор пары ✦ (⭐ ⭐ 1)</button>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>У тебя {getCredits()} {getStarWord(getCredits())}. Генерация займёт 30-40 секунд.</div>
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              {aiLoading && !aiReading && (
                <div className="card" style={{ padding: '40px', textAlign: 'center', marginBottom: 32 }}>
                  <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
                  <p style={{ color: 'var(--muted)', marginTop: 20 }}>Эксперт изучает вашу пару…</p>
                </div>
              )}

              {aiReading && (
                <div className="card" style={{ padding: '28px', marginBottom: 32 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>🔮 Персональный ИИ-разбор пары</div>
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
                <button className="btn btn-ghost" onClick={reset}>Рассчитать другую пару</button>
              </div>
            </div>
          )}

          <ShareButtons title="Наша совместимость по именам в LUNA" text="Нумерологический анализ совместимости по именам и датам рождения!" />
          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>Сервис создан в развлекательных целях. Нумерология — инструмент самопознания, а не приговор для отношений.</p>
        </div>

        {/* === СКРЫТАЯ КАРТОЧКА ДЛЯ ГЕНЕРАЦИИ PNG === */}
        {result && (
          <div style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
            <ShareCard ref={shareRef} type="Совместимость" title={`${result.person1.name} & ${result.person2.name}`} subtitle={`Индекс гармонии: ${result.score}%`} description={shortDesc} icon="💕" accentColor={isPerfect ? '#d4af37' : '#ec4899'} />
          </div>
        )}
      </main>
    </>
  );
}