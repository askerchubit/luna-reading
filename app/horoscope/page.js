'use client';

import { useState } from 'react';
import ShareButtons from '@/components/ShareButtons';

import Link from 'next/link';
import { countWords, isTextTruncated, formatWords } from '@/lib/length';

const SIGNS = ['Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева', 'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'];

export default function HoroscopePage() {
  const [step, setStep] = useState('form');
  const [name, setName] = useState('');
  const [sign, setSign] = useState('');
  const [text, setText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [isTruncated, setIsTruncated] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [showPaywall, setShowPaywall] = useState(false);

  async function getHoroscope(e) {
    e.preventDefault();
    if (!name.trim() || !sign) return;
    setStep('loading');
    setError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'horoscope', data: { name: name.trim(), sign } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      setText(data.interpretation);
      setWordCount(countWords(data.interpretation));
      setIsTruncated(isTextTruncated(data.interpretation));
      setStep('result');
    } catch (err) {
      setError(err.message);
      setStep('form');
    }
  }

  async function handleContinue() {
    if (!isTruncated) return;
    setIsLoadingMore(true);
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'continue',
          data: { originalType: 'horoscope', lastPart: text.slice(-1000) },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const newText = text + '\n\n' + data.interpretation;
      setText(newText);
      setWordCount(countWords(newText));
      setIsTruncated(isTextTruncated(data.interpretation));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>← На главную</Link>

        {step === 'form' && (
          <div className="fade-in" style={{ marginTop: 40 }}>
            <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>Гороскоп на сегодня</h1>
            <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>Узнай, что звезды приготовили для тебя.</p>

            <form onSubmit={getHoroscope} className="card">
              <div style={{ marginBottom: 22 }}>
                <label>Как тебя зовут?</label>
                <input type="text" placeholder="Имя" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div style={{ marginBottom: 26 }}>
                <label>Твой знак зодиака</label>
                <select value={sign} onChange={(e) => setSign(e.target.value)} required>
                  <option value="" disabled>Выбери знак</option>
                  {SIGNS.map(s => <option key={s} value={s} style={{ background: '#12121f' }}>{s}</option>)}
                </select>
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }}>Получить прогноз ✨</button>
              {error && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{error}</p>}
            </form>
          </div>
        )}

        {step === 'loading' && (
          <div className="fade-in" style={{ textAlign: 'center', paddingTop: 80 }}>
            <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✨</div>
            <p style={{ color: 'var(--muted)', marginTop: 20 }}>Читаем движение звезд для {name}…</p>
            <p style={{ color: 'var(--muted)', marginTop: 8, fontSize: 12 }}>Это может занять до 30 секунд — готовим подробный прогноз.</p>
          </div>
        )}

        {step === 'result' && (
          <div className="fade-in" style={{ marginTop: 40 }}>
            <h1 style={{ fontSize: 26, marginBottom: 24, textAlign: 'center' }}>Прогноз для {name}</h1>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                <span className="wordcount">📖 {formatWords(wordCount)}</span>
              </div>
              <div className="result-text">
                {showPaywall ? text : text.slice(0, 800) + (text.length > 800 ? '…' : '')}
              </div>

              {!showPaywall && text.length > 800 && (
                <div className="result-actions">
                  <button className="btn" onClick={() => setShowPaywall(true)}>Разблокировать полный прогноз ✦</button>
                </div>
              )}

              {showPaywall && isTruncated && (
                <div className="result-actions">
                  <button className="btn" onClick={handleContinue} disabled={isLoadingMore}>
                    {isLoadingMore ? 'Продолжаем…' : 'Продолжить прогноз →'}
                  </button>
                </div>
              )}
              {error && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{error}</p>}
            </div>
            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <button className="btn btn-ghost" onClick={() => { setStep('form'); setShowPaywall(false); }}>Назад</button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
