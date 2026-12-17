// app/lunar/page.js
// Лунный календарь — фаза луны на сегодня + рекомендации + ИИ-разбор
'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import ShareButtons from '@/components/ShareButtons';

import { addToHistory, spendCredits, getCredits , getStarWord } from '@/lib/storage';
import ShareCard from '@/components/ShareCard';
import { downloadAsPng, getShareFilename } from '@/lib/share';

// === АСТРОНОМИЧЕСКИЙ РАСЧЁТ ФАЗЫ ЛУНЫ ===
function getMoonPhase(date = new Date()) {
  const synodicMonth = 29.53058867;
  const knownNewMoon = new Date('2000-01-06T18:14:00').getTime();
  const diffDays = (date.getTime() - knownNewMoon) / (1000 * 60 * 60 * 24);
  const phase = (diffDays % synodicMonth) / synodicMonth; // 0.0 to 1.0
  
  let phaseName, emoji, advice, avoid, energy;
  
  if (phase < 0.0625) { phaseName = 'Новолуние'; emoji = '🌑'; energy = 'Скрытая, начальная'; advice = 'Планировать, мечтать, медитировать, начинать новые циклы.'; avoid = 'Начинать активные действия, ссориться, принимать важные решения.'; }
  else if (phase < 0.1875) { phaseName = 'Растущий серп'; emoji = '🌒'; energy = 'Нарастающая, активная'; advice = 'Ставить цели, начинать проекты, знакомиться, учиться.'; avoid = 'Сомневаться в себе, откладывать дела на потом.'; }
  else if (phase < 0.3125) { phaseName = 'Первая четверть'; emoji = '🌓'; energy = 'Действенная, решительная'; advice = 'Преодолевать препятствия, проявлять инициативу, бороться.'; avoid = 'Пассивность, страх перед трудностями.'; }
  else if (phase < 0.4375) { phaseName = 'Растущая луна'; emoji = '🌔'; energy = 'Творческая, изобильная'; advice = 'Развивать начатое, привлекать ресурсы, укреплять отношения.'; avoid = 'Тратить энергию впустую, конфликтовать.'; }
  else if (phase < 0.5625) { phaseName = 'Полнолуние'; emoji = '🌕'; energy = 'Пиковая, эмоциональная'; advice = 'Завершать дела, праздновать успех, проявлять эмоции, любить.'; avoid = 'Принимать импульсивные решения, начинать новое, ссориться.'; }
  else if (phase < 0.6875) { phaseName = 'Убывающая луна'; emoji = '🌖'; energy = 'Освобождающая, очищающая'; advice = 'Избавляться от лишнего, прощать, убирать, отдавать долги.'; avoid = 'Начинать новые крупные проекты, накапливать вещи.'; }
  else if (phase < 0.8125) { phaseName = 'Последняя четверть'; emoji = '🌗'; energy = 'Аналитическая, спокойная'; advice = 'Анализировать опыт, отдыхать, подводить итоги, благодарить.'; avoid = 'Активные действия, суета, принятие важных решений.'; }
  else { phaseName = 'Убывающий серп'; emoji = '🌘'; energy = 'Мистическая, интуитивная'; advice = 'Заниматься духовными практиками, видеть сны, готовиться к новому циклу.'; avoid = 'Физические нагрузки, шумные компании.'; }

  return { phaseName, emoji, energy, advice, avoid, phaseValue: phase };
}

function countWords(text) { if (!text) return 0; return text.trim().split(/\s+/).filter(Boolean).length; }
function isTextTruncated(text) {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length === 0) return false;
  if (/[.!?…]$/.test(trimmed)) return false;
  return true;
}

export default function LunarPage() {
  const [today, setToday] = useState(new Date());
  const [moon, setMoon] = useState(null);
  const [userName, setUserName] = useState('');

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

  useEffect(() => { setMoon(getMoonPhase(today)); }, [today]);

  async function getAIReading() {
    if (!moon) return;
    if (!userName.trim()) { setAIError('Пожалуйста, введи своё имя.'); return; }
    if (!spendCredits(1)) { setAIError('Недостаточно звёзд.'); return; }
    setAILoading(true); setAIError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'lunar', data: { name: userName.trim(), phase: moon.phaseName, date: today.toLocaleDateString('ru-RU') } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      setAIReading(data.interpretation);      window.dispatchEvent(new CustomEvent('aiReadingComplete', { detail: { serviceType: 'Лунный календарь' } }));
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
        body: JSON.stringify({ type: 'continue', data: { originalType: 'lunar', lastPart: aiReading.slice(-1000) } }),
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
    if (!moon || !shareRef.current) return;
    setIsDownloading(true);
    const ok = await downloadAsPng(shareRef.current, getShareFilename('Лунный-календарь', moon.phaseName));
    setIsDownloading(false);
    if (ok) alert('✅ Карточка сохранена!');
    else alert('❌ Ошибка генерации.');
  }

  if (!moon) return <div style={{padding: 40, textAlign: 'center'}}>Загрузка...</div>;

  const dateStr = today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  const shortDesc = `Фаза: ${moon.phaseName}. Энергия дня: ${moon.energy}. ${moon.advice}`;

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>← На главную</Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>🌙 Лунный календарь</h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Энергия дня на {dateStr}. Узнай, что благоприятно делать сегодня.
          </p>

          {/* Основная карточка фазы */}
          <div className="card" style={{ textAlign: 'center', padding: '40px 24px', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(59, 130, 246, 0.15))', border: '1px solid rgba(139, 92, 246, 0.3)', marginBottom: 32 }}>
            <div style={{ fontSize: 14, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 16 }}>Фаза Луны сегодня</div>
            <div style={{ fontSize: 100, marginBottom: 16, lineHeight: 1 }}>{moon.emoji}</div>
            <h2 style={{ fontSize: 32, color: 'var(--accent-2)', marginBottom: 8 }}>{moon.phaseName}</h2>
            <div style={{ fontSize: 16, color: 'var(--muted)', marginBottom: 24 }}>Энергия дня: {moon.energy}</div>
            
            <div style={{ display: 'grid', gap: 16, textAlign: 'left', marginTop: 24 }}>
              <div style={{ padding: 20, borderRadius: 12, background: 'rgba(74, 222, 128, 0.1)', border: '1px solid rgba(74, 222, 128, 0.3)' }}>
                <h4 style={{ color: '#4ade80', margin: '0 0 8px 0', fontSize: 18 }}>✅ Благоприятно</h4>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>{moon.advice}</p>
              </div>
              <div style={{ padding: 20, borderRadius: 12, background: 'rgba(248, 113, 113, 0.1)', border: '1px solid rgba(248, 113, 113, 0.3)' }}>
                <h4 style={{ color: '#f87171', margin: '0 0 8px 0', fontSize: 18 }}>⚠️ Избегать</h4>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>{moon.avoid}</p>
              </div>
            </div>
          </div>

          {/* Кнопка скачивания */}
          <button className="btn" onClick={handleDownload} disabled={isDownloading} style={{ width: '100%', marginBottom: 24, opacity: isDownloading ? 0.6 : 1 }}>
            {isDownloading ? '🖼 Генерируем картинку…' : '📥 Скачать карточку для соцсетей'}
          </button>
          <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: -16, marginBottom: 24 }}>
            Идеально для Stories — расскажи друзьям, какая сегодня Луна
          </p>

          {/* ИИ-разбор */}
          {!aiReading && !aiLoading && (
            <div className="card" style={{ padding: '28px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(212,175,55,0.3)', marginBottom: 32 }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🔮</div>
              <h3 style={{ fontSize: 22, marginBottom: 12 }}>Персональный совет от Луны</h3>
              <p style={{ color: 'var(--muted)', fontSize: 15, marginBottom: 20 }}>Как энергия {moon.phaseName} влияет именно на тебя сегодня?</p>
              <div style={{ maxWidth: 400, margin: '0 auto 20px' }}>
                <input type="text" placeholder="Введи своё имя" value={userName} onChange={(e) => setUserName(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)', background: 'rgba(0,0,0,0.3)', color: 'var(--text)' }} />
              </div>
              <button className="btn" onClick={getAIReading} style={{ fontSize: 16, padding: '14px 32px' }}>Получить совет ✦ (⭐ ⭐ 1)</button>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>У тебя {getCredits()} {getStarWord(getCredits())}</div>
              {aiError && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{aiError}</p>}
            </div>
          )}

          {aiLoading && !aiReading && (
            <div className="card" style={{ padding: '40px', textAlign: 'center', marginBottom: 32 }}>
              <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
              <p style={{ color: 'var(--muted)', marginTop: 20 }}>Луна шепчет твой совет…</p>
            </div>
          )}

          {aiReading && (
            <div className="card" style={{ padding: '28px', marginBottom: 32 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>🔮 Персональный совет</div>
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

          <ShareButtons title="Лунный календарь в LUNA" text="Фаза луны на сегодня — что благоприятно делать, а чего избегать!" />
          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Лунный календарь создан в развлекательных и рекомендательных целях.
          </p>
        </div>

        {/* Скрытая карточка для PNG */}
        <div style={{ position: 'fixed', left: '-9999px', top: 0, zIndex: -1, pointerEvents: 'none' }}>
          <ShareCard ref={shareRef} type="Лунный календарь" title={moon.phaseName} subtitle={dateStr} description={shortDesc} icon={moon.emoji} accentColor="#8b5cf6" userName={userName} />
        </div>
      </main>
    </>
  );
}