// app/tests/page.js
// Вирусные тесты: подробные трактовки + ИИ-разбор + shareable-карточка
'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';
import ShareButtons from '@/components/ShareButtons';

import { addToHistory, spendCredits, getCredits , getStarWord } from '@/lib/storage';
import ShareCard from '@/components/ShareCard';
import { downloadAsPng, getShareFilename } from '@/lib/share';

// === ПОДРОБНЫЕ ТРАКТОВКИ ===
const DEEP_READINGS = {
  aura: {
    'Красный': 'Ты полон энергии и страсти. Твоя аура излучает силу, решимость и готовность действовать. Ты лидер, который не боится трудностей. В любви ты страстный инициатор, тебе нужны яркие эмоции. В карьере ты преуспеваешь там, где нужно быстро принимать решения и вести за собой. Тень: агрессия, нетерпеливость, выгорание. Урок: учиться отдыхать и слушать других.',
    'Оранжевый': 'Ты творческая личность с ярким воображением. Твоя аура согревает окружающих, ты умеешь вдохновлять и радоваться жизни. В отношениях ты лёгкий и весёлый партнёр, с тобой не бывает скучно. В карьере тебе подходят творческие профессии, работа с людьми, ивенты. Тень: поверхностность, зависимость от внимания. Урок: углубляться в детали.',
    'Жёлтый': 'Ты интеллектуал и оптимист. Твоя аура светится умом и радостью. Ты умеешь находить решения там, где другие видят тупик. В любви ты ценишь интеллектуальную связь и юмор. В карьере ты аналитик, стратег, коммуникатор. Тень: сарказм, критичность, тревожность. Урок: доверять сердцу, а не только разуму.',
    'Зелёный': 'Ты целитель и гармонизатор. Твоя аура приносит покой и исцеление. Ты умеешь слушать и понимать людей на глубинном уровне. В отношениях ты заботливый и верный партнёр. В карьере тебе подходят медицина, психология, экология, работа с детьми. Тень: жертвенность, застой, страх перемен. Урок: ставить границы и заботиться о себе.',
    'Голубой': 'Ты коммуникатор и миротворец. Твоя аура излучает спокойствие и ясность. Ты умеешь выражать мысли и находить компромиссы. В любви ты ценишь честность и открытость. В карьере ты успешен в переговорах, преподавании, писательстве. Тень: холодность, отстранённость, болтливость. Урок: учиться молчать и слушать.',
    'Синий': 'Ты интуит и мудрец. Твоя аура глубока и спокойна. Ты видишь суть вещей и умеешь сохранять внутреннюю тишину. В отношениях ты ищешь глубокую духовную связь. В карьере тебе подходят наука, исследования, эзотерика. Тень: замкнутость, депрессивность, высокомерие. Урок: выходить к людям и делиться мудростью.',
    'Фиолетовый': 'Ты мистик и визионер. Твоя аура связана с высшим знанием. Ты чувствуешь тонкие энергии и понимаешь скрытые смыслы. В любви ты идеалист, ищешь родственную душу. В карьере тебе подходят искусство, психология, духовные практики. Тень: оторванность от реальности, гордыня. Урок: заземляться и воплощать идеи.',
    'Белый': 'Ты чистая душа с высокой вибрацией. Твоя аура излучает свет и любовь. Ты пришёл нести в мир гармонию и духовность. В отношениях ты бескорыстный и принимающий партнёр. В карьере тебе подходят целительство, волонтёрство, духовное наставничество. Тень: наивность, жертвенность, размытость границ. Урок: защищать свой свет.',
    'Золотой': 'Ты редкая личность с божественной искрой. Твоя аура сияет мудростью и состраданием. Ты способен менять жизни людей. В любви ты даёшь безусловное принятие. В карьере ты лидер, вдохновитель, реформатор. Тень: мессианский комплекс, выгорание от избытка отдачи. Урок: помнить, что ты тоже человек.',
  },
  totem: {
    'Волк': 'Ты свободный дух с сильным инстинктом стаи. Волк учит тебя верности, интуиции и умению работать в команде. Твоя сила — в единстве с близкими. В любви ты преданный и защищающий партнёр. В карьере ты успешен в командной работе, лидерстве, стратегическом планировании. Тень: агрессия, изоляция, подозрительность. Урок: доверять не только своим.',
    'Медведь': 'Ты мощный защитник с добрым сердцем. Медведь даёт тебе силу, терпение и способность к самоисцелению. Ты умеешь создавать безопасное пространство. В отношениях ты надёжный и заботливый. В карьере ты преуспеваешь в управлении, медицине, работе с ресурсами. Тень: лень, упрямство, вспышки гнева. Урок: использовать силу мягко.',
    'Орёл': 'Ты визионер с острым взглядом. Орёл дарит тебе способность видеть общую картину, подниматься над проблемами и находить решения сверху. В любви ты ценишь свободу и интеллектуальную связь. В карьере ты стратег, аналитик, руководитель. Тень: высокомерие, отстранённость, нетерпеливость. Урок: спускаться на землю и ценить мелочи.',
    'Лиса': 'Ты хитрый и адаптивный стратег. Лиса учит тебя гибкости, наблюдательности и умению находить выход из любой ситуации. В отношениях ты обаятельный и игривый партнёр. В карьере ты успешен в переговорах, маркетинге, кризис-менеджменте. Тень: манипуляции, недоверие, поверхностность. Урок: быть честным с собой и другими.',
    'Олень': 'Ты нежная душа с глубоким состраданием. Олень приносит тебе грацию, чувствительность и способность видеть красоту в мелочах. В любви ты романтичный и чуткий партнёр. В карьере тебе подходят искусство, дизайн, работа с людьми. Тень: пугливость, избегание конфликтов, жертвенность. Урок: развивать внутреннюю стойкость.',
    'Сова': 'Ты мудрый наблюдатель ночного мира. Сова дарит тебе интуицию, способность видеть скрытое и понимать то, что другие не замечают. В отношениях ты ценишь глубину и тайну. В карьере ты успешен в науке, исследованиях, психологии. Тень: замкнутость, цинизм, ночной образ жизни. Урок: делиться знаниями и выходить к людям.',
    'Дельфин': 'Ты игривый и умный коммуникатор. Дельфин приносит тебе радость, социальность и способность исцелять через смех и общение. В любви ты весёлый и преданный партнёр. В карьере тебе подходят работа с детьми, туризм, коммуникации. Тень: поверхностность, зависимость от компании, избегание серьёзных тем. Урок: углубляться в суть.',
    'Змея': 'Ты трансформер с мощной энергией обновления. Змея учит тебя отпускать старое, исцеляться и возрождаться сильнее. В отношениях ты интенсивный и страстный партнёр. В карьере ты успешен в психологии, медицине, бизнесе. Тень: манипуляции, ядовитость, страх перемен. Урок: использовать силу для исцеления.',
    'Лошадь': 'Ты свободный странник с неуёмной энергией. Лошадь дарит тебе выносливость, страсть к приключениям и умение двигаться вперёд. В любви ты ценишь свободу и совместные путешествия. В карьере ты успешен в спорте, логистике, предпринимательстве. Тень: нетерпеливость, бегство от проблем, упрямство. Урок: учиться останавливаться.',
    'Кот': 'Ты независимый исследователь с девятью жизнями. Кот учит тебя гибкости, любопытству и умению приземляться на лапы в любой ситуации. В отношениях ты ценишь личное пространство. В карьере ты успешен в творчестве, IT, независимой работе. Тень: эгоизм, отстранённость, капризность. Урок: открываться близости.',
  },
  angel: {
    'Михаил': 'Архангел защиты и силы. Он оберегает тебя от негатива, даёт смелость в трудных ситуациях и помогает преодолевать страхи. Ты под защитой воина света. В любви ты ищешь надёжного и сильного партнёра. В карьере ты успешен в силовых структурах, управлении, защите прав. Тень: агрессия, гиперконтроль. Урок: доверять миру.',
    'Гавриил': 'Архангел посланий и творчества. Он вдохновляет тебя на самовыражение, помогает находить правильные слова и поддерживает в творческих начинаниях. В любви ты ценишь общение и совместное творчество. В карьере тебе подходят искусство, писательство, коммуникации. Тень: болтливость, непостоянство. Урок: доводить дела до конца.',
    'Рафаил': 'Архангел исцеления и путешествий. Он защищает тебя в дороге, помогает восстанавливать силы и направляет к людям, которые могут помочь. В любви ты заботливый и целительный партнёр. В карьере тебе подходят медицина, туризм, психология. Тень: жертвенность, игнорирование своих потребностей. Урок: заботиться о себе.',
    'Уриил': 'Архангел мудрости и озарений. Он приносит тебе внезапные инсайты, помогает находить решения сложных задач и видеть свет в темноте. В любви ты ищешь интеллектуальную глубину. В карьере ты успешен в науке, аналитике, консалтинге. Тень: холодность, критичность. Урок: соединять ум с сердцем.',
    'Ариил': 'Архангел природы и изобилия. Он связывает тебя с энергией Земли, помогает находить ресурсы и создаёт поток достатка в твоей жизни. В любви ты ценишь стабильность и чувственность. В карьере тебе подходят экология, бизнес, работа с землёй. Тень: материализм, жадность. Урок: делиться изобилием.',
    'Азаил': 'Архангел прощения и освобождения. Он помогает отпускать обиды, исцелять старые раны и начинать жизнь с чистого листа. В любви ты способен на глубокое прощение и принятие. В карьере ты успешен в психологии, коучинге, работе с кризисами. Тень: застревание в прошлом, самообвинение. Урок: отпускать с благодарностью.',
    'Иофиил': 'Архангел красоты и гармонии. Он открывает твои глаза на красоту мира, помогает создавать уют и находить баланс во всём. В любви ты эстет и романтик. В карьере тебе подходят дизайн, искусство, архитектура. Тень: поверхностность, перфекционизм. Урок: видеть красоту в несовершенстве.',
    'Задкиил': 'Архангел памяти и трансформации. Он помогает превращать негативный опыт в мудрость и отпускать то, что больше не служит тебе. В любви ты ценишь глубину и общие уроки. В карьере ты успешен в истории, психологии, трансформационных практиках. Тень: ностальгия, страх будущего. Урок: жить в настоящем.',
  }
};

// === ЦВЕТА АКЦЕНТА ДЛЯ КАРТОЧЕК ===
const AURA_HEX = {
  'Красный': '#ef4444', 'Оранжевый': '#f97316', 'Жёлтый': '#eab308',
  'Зелёный': '#22c55e', 'Голубой': '#38bdf8', 'Синий': '#3b82f6',
  'Фиолетовый': '#a855f7', 'Белый': '#e2e8f0', 'Золотой': '#d4af37',
};
function getAccentColor(type, title) {
  if (type === 'Цвет ауры') return AURA_HEX[title] || '#d4af37';
  if (type === 'Тотемное животное') return '#22c55e';
  if (type === 'Ангел-хранитель') return '#38bdf8';
  return '#d4af37';
}

const TESTS_DATA = [
  { id: 'aura', title: 'Цвет ауры', desc: 'Какой цвет излучает твоя энергия?', icon: '🎨' },
  { id: 'totem', title: 'Тотемное животное', desc: 'Кто твой духовный проводник?', icon: '🐺' },
  { id: 'angel', title: 'Ангел-хранитель', desc: 'Кто оберегает тебя с рождения?', icon: '👼' },
];

const AURA_COLORS = Object.keys(DEEP_READINGS.aura);
const TOTEM_ANIMALS = Object.keys(DEEP_READINGS.totem);
const GUARDIAN_ANGELS = Object.keys(DEEP_READINGS.angel);

function calculateFromDob(dob) {
  const [year, month, day] = dob.split('-').map(Number);
  const sum = day + month + String(year).split('').reduce((s, d) => s + parseInt(d), 0);
  return sum;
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

export default function TestsPage() {
  const [selectedTest, setSelectedTest] = useState(null);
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

  function startTest(testType) {
    setSelectedTest(testType);
    setResult(null);
    setAIReading('');
  }

  function calculateTest(e) {
    e.preventDefault();
    if (!name.trim() || !dob) return;

    const sum = calculateFromDob(dob);
    let testResult = {};

    if (selectedTest === 'aura') {
      const index = sum % AURA_COLORS.length;
      const title = AURA_COLORS[index];
      testResult = { type: 'Цвет ауры', title, deepReading: DEEP_READINGS.aura[title], icon: '🎨' };
    } else if (selectedTest === 'totem') {
      const index = sum % TOTEM_ANIMALS.length;
      const title = TOTEM_ANIMALS[index];
      testResult = { type: 'Тотемное животное', title, deepReading: DEEP_READINGS.totem[title], icon: '🐺' };
    } else if (selectedTest === 'angel') {
      const nameSum = name.trim().split('').reduce((s, char) => s + char.charCodeAt(0), 0);
      const index = (sum + nameSum) % GUARDIAN_ANGELS.length;
      const title = GUARDIAN_ANGELS[index];
      testResult = { type: 'Ангел-хранитель', title, deepReading: DEEP_READINGS.angel[title], icon: '👼' };
    }

    setResult(testResult);
    setAIReading('');
    setAIError('');
    setAIWordCount(0);
    setAITruncated(false);
    setAIContinueCount(0);

    addToHistory({
      type: testResult.type,
      question: `${name.trim()}, ${dob}`,
      data: testResult,
    });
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
          type: 'tests',
          data: { name: name.trim(), testType: result.type, resultTitle: result.title },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
      setAIReading(data.interpretation);      window.dispatchEvent(new CustomEvent('aiReadingComplete', { detail: { serviceType: result.type } }));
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
        body: JSON.stringify({ type: 'continue', data: { originalType: 'tests', lastPart: aiReading.slice(-1000) } }),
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
    const ok = await downloadAsPng(shareRef.current, getShareFilename(result.type, result.title));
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

  function backToMenu() {
    setSelectedTest(null);
    setResult(null);
    setAIReading('');
  }

  // Короткое описание для карточки (чтобы влезло в 1920px)
  const shortDesc = result
    ? (result.deepReading.length > 280 ? result.deepReading.slice(0, 280).trim() + '…' : result.deepReading)
    : '';
  const accentColor = result ? getAccentColor(result.type, result.title) : '#d4af37';

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>
            🎨 Вирусные тесты
          </h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Узнай свой цвет ауры, тотемное животное или ангела-хранителя. Подробный разбор и ИИ-синтез.
          </p>

          {!selectedTest ? (
            <div style={{ display: 'grid', gap: 16 }}>
              {TESTS_DATA.map((test) => (
                <button
                  key={test.id}
                  className="card"
                  onClick={() => startTest(test.id)}
                  style={{
                    textAlign: 'left', cursor: 'pointer', padding: '24px',
                    display: 'flex', alignItems: 'center', gap: 16,
                    transition: 'transform 0.2s, border-color 0.2s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'var(--accent)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <span style={{ fontSize: 40 }}>{test.icon}</span>
                  <div>
                    <div style={{ fontSize: 20, marginBottom: 8, color: 'var(--text)', fontFamily: 'Georgia, serif' }}>{test.title}</div>
                    <div style={{ fontSize: 14, color: 'var(--muted)' }}>{test.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          ) : !result ? (
            <form onSubmit={calculateTest} className="card">
              <h2 style={{ fontSize: 24, marginBottom: 20, textAlign: 'center' }}>
                {selectedTest === 'aura' && '🎨 Узнай свой цвет ауры'}
                {selectedTest === 'totem' && '🐺 Найди своё тотемное животное'}
                {selectedTest === 'angel' && '👼 Узнай своего ангела-хранителя'}
              </h2>
              <div style={{ marginBottom: 22 }}>
                <label htmlFor="name">Как тебя зовут?</label>
                <input id="name" type="text" placeholder="Твоё имя" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required />
              </div>
              <div style={{ marginBottom: 26 }}>
                <label htmlFor="dob">Дата рождения</label>
                <input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} required style={{ colorScheme: 'dark' }} />
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }}>Узнать результат ✦</button>
              <button type="button" className="btn btn-ghost" onClick={backToMenu} style={{ width: '100%', marginTop: 12 }}>← Вернуться к выбору теста</button>
            </form>
          ) : (
            <div className="fade-in">
              {/* Бесплатная подробная трактовка */}
              <div
                className="card"
                style={{
                  textAlign: 'center', padding: '40px 24px',
                  background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(139, 92, 246, 0.1))',
                  border: '1px solid rgba(212, 175, 55, 0.3)', marginBottom: 24,
                }}
              >
                <div style={{ fontSize: 64, marginBottom: 16 }}>{result.icon}</div>
                <div style={{ fontSize: 14, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 12 }}>
                  {result.type}
                </div>
                <h2 style={{ fontSize: 32, color: 'var(--accent-2)', marginBottom: 20 }}>{result.title}</h2>
                <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--text)', maxWidth: 600, margin: '0 auto', textAlign: 'left' }}>
                  {result.deepReading}
                </p>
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
                    Нейросеть составит персональный разбор с подробным анализом: как эта энергия влияет на твой характер, любовь, карьеру и жизненный путь.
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

              {/* === ЗАГРУЗКА ИИ === */}
              {aiLoading && !aiReading && (
                <div className="card" style={{ padding: '40px', textAlign: 'center', marginBottom: 32 }}>
                  <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
                  <p style={{ color: 'var(--muted)', marginTop: 20 }}>Эксперт изучает твою энергию…</p>
                </div>
              )}

              {/* === РЕЗУЛЬТАТ ИИ-РАЗБОРА === */}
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
                      <button className="btn btn-outline" onClick={handleAIContinue}>Продолжить разбор →</button>
                    </div>
                  )}
                  {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: 28, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="btn btn-ghost" onClick={reset}>Пройти ещё раз</button>
                <button className="btn btn-outline" onClick={backToMenu}>Выбрать другой тест</button>
              </div>
            </div>
          )}

          <ShareButtons title="Мои вирусные тесты в LUNA" text="Узнала цвет своей ауры, тотемное животное и ангела-хранителя!" />
          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Тесты созданы в развлекательных целях. Результаты основаны на нумерологии и символизме.
          </p>
        </div>

        {/* === СКРЫТАЯ КАРТОЧКА ДЛЯ ГЕНЕРАЦИИ PNG === */}
        {result && (
          <div style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
            <ShareCard
              ref={shareRef}
              type={result.type}
              title={result.title}
              description={shortDesc}
              icon={result.icon}
              accentColor={accentColor}
              userName={name}
            />
          </div>
        )}
      </main>
    </>
  );
}