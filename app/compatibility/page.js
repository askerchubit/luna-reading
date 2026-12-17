'use client';

import { useState } from 'react';
import ShareButtons from '@/components/ShareButtons';

import Link from 'next/link';
import { countWords, isTextTruncated, formatWords } from '@/lib/length';

const SIGNS = ['Овен', 'Телец', 'Близнецы', 'Рак', 'Лев', 'Дева', 'Весы', 'Скорпион', 'Стрелец', 'Козерог', 'Водолей', 'Рыбы'];

export default function CompatibilityPage() {
  const [step, setStep] = useState('form');
  const [name1, setName1] = useState('');
  const [dob1, setDob1] = useState('');
  const [sign1, setSign1] = useState('');
  const [name2, setName2] = useState('');
  const [dob2, setDob2] = useState('');
  const [sign2, setSign2] = useState('');
  const [text, setText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [isTruncated, setIsTruncated] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [showPaywall, setShowPaywall] = useState(false);

  async function getCompat(e) {
    e.preventDefault();
    if (!name1.trim() || !sign1 || !name2.trim() || !sign2) return;
    setStep('loading');
    setError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'compatibility',
          data: { name1: name1.trim(), dob1, sign1, name2: name2.trim(), dob2, sign2 },
        }),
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
          data: { originalType: 'compatibility', lastPart: text.slice(-1000) },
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
            <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>Совместимость</h1>
            <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
              Проверьте ваш союз на прочность — по знакам, датам и именам.
            </p>

            <form onSubmit={getCompat} className="card">
              <div style={{ marginBottom: 8, fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>
                Партнёр 1
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label>Имя</label>
                  <input type="text" value={name1} onChange={(e) => setName1(e.target.value)} required />
                </div>
                <div>
                  <label>Дата рождения</label>
                  <input type="date" value={dob1} onChange={(e) => setDob1(e.target.value)} style={{ colorScheme: 'dark' }} />
                </div>
              </div>
              <div style={{ marginBottom: 24 }}>
                <label>Знак зодиака</label>
                <select value={sign1} onChange={(e) => setSign1(e.target.value)} required>
                  <option value="" disabled>Выбрать</option>
                  {SIGNS.map(s => <option key={s} value={s} style={{ background: '#12121f' }}>{s}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: 8, fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>
                Партнёр 2
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label>Имя</label>
                  <input type="text" value={name2} onChange={(e) => setName2(e.target.value)} required />
                </div>
                <div>
                  <label>Дата рождения</label>
                  <input type="date" value={dob2} onChange={(e) => setDob2(e.target.value)} style={{ colorScheme: 'dark' }} />
                </div>
              </div>
              <div style={{ marginBottom: 26 }}>
                <label>Знак зодиака</label>
                <select value={sign2} onChange={(e) => setSign2(e.target.value)} required>
                  <option value="" disabled>Выбрать</option>
                  {SIGNS.map(s => <option key={s} value={s} style={{ background: '#12121f' }}>{s}</option>)}
                </select>
              </div>

              <button type="submit" className="btn" style={{ width: '100%' }}>Узнать совместимость 💞</button>
              {error && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{error}</p>}
            </form>
          </div>
        )}

        {step === 'loading' && (
          <div className="fade-in" style={{ textAlign: 'center', paddingTop: 80 }}>
            <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>💞</div>
            <p style={{ color: 'var(--muted)', marginTop: 20 }}>Сверяем ваши звездные карты…</p>
            <p style={{ color: 'var(--muted)', marginTop: 8, fontSize: 12 }}>Это может занять до 30 секунд — готовим подробный разбор.</p>
          </div>
        )}

        {step === 'result' && (
          <div className="fade-in" style={{ marginTop: 40 }}>
            <h1 style={{ fontSize: 26, marginBottom: 24, textAlign: 'center' }}>{name1} и {name2}</h1>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                <span className="wordcount">📖 {formatWords(wordCount)}</span>
              </div>
              <div className="result-text">
                {showPaywall ? text : text.slice(0, 800) + (text.length > 800 ? '…' : '')}
              </div>

              {!showPaywall && text.length > 800 && (
                <div className="result-actions">
                  <button className="btn" onClick={() => setShowPaywall(true)}>Разблокировать полный разбор ✦</button>
                </div>
              )}

              {showPaywall && isTruncated && (
                <div className="result-actions">
                  <button className="btn" onClick={handleContinue} disabled={isLoadingMore}>
                    {isLoadingMore ? 'Продолжаем…' : 'Продолжить разбор →'}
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
