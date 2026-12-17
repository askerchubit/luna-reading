'use client';

import { useState } from 'react';
import ShareButtons from '@/components/ShareButtons';

import Link from 'next/link';
import { drawCards } from '@/lib/reading';
import { POSITIONS } from '@/lib/tarot';
import { generateFallback } from '@/lib/fallback';
import { countWords, isTextTruncated, formatWords } from '@/lib/length';
import TarotCard from '@/components/TarotCard';

export default function TarotPage() {
  const [step, setStep] = useState('form');
  const [name, setName] = useState('');
  const [question, setQuestion] = useState('');
  const [cards, setCards] = useState([]);
  const [revealedCount, setRevealedCount] = useState(0);
  const [interpretation, setInterpretation] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [isTruncated, setIsTruncated] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [showPaywall, setShowPaywall] = useState(false);
  const [continueCount, setContinueCount] = useState(0); // Новый счетчик

  function startReading(e) {
    e.preventDefault();
    if (!name.trim() || !question.trim()) return;
    setCards(drawCards(3));
    setRevealedCount(0);
    setStep('choose');
  }

  function revealCard(i) {
    if (i !== revealedCount) return;
    const next = revealedCount + 1;
    setRevealedCount(next);
    if (next === 3) {
      setTimeout(() => getInterpretation(), 700);
    }
  }

  async function getInterpretation() {
    setStep('loading');
    setError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'tarot',
          data: { name: name.trim(), question: question.trim(), cards },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
      const text = data.interpretation;
      setInterpretation(text);
      setWordCount(countWords(text));
      setIsTruncated(isTextTruncated(text));
      setStep('result');
    } catch (err) {
      const fallback = generateFallback('tarot', { name, question, cards });
      setInterpretation(fallback);
      setWordCount(countWords(fallback));
      setIsTruncated(false);
      setError('Не удалось получить ответ от AI. Показан базовый разбор. ' + err.message);
      setStep('result');
    }
  }

  async function handleContinue() {
    if (!isTruncated || continueCount >= 2) return; // Максимум 2 продолжения
    setIsLoadingMore(true);
    setError('');
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'continue',
          data: {
            originalType: 'tarot',
            lastPart: interpretation.slice(-1000),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      const newText = interpretation + '\n\n' + data.interpretation;
      setInterpretation(newText);
      setWordCount(countWords(newText));
      setIsTruncated(isTextTruncated(data.interpretation));
      setContinueCount((prev) => prev + 1); // Увеличиваем счетчик
    } catch (err) {
      setError('Не удалось продолжить разбор: ' + err.message);
    } finally {
      setIsLoadingMore(false);
    }
  }

  function reset() {
    setStep('form');
    setCards([]);
    setRevealedCount(0);
    setInterpretation('');
    setWordCount(0);
    setIsTruncated(false);
    setError('');
    setShowPaywall(false);
    setContinueCount(0); // Сбрасываем счетчик при новом раскладе
  }

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        {step === 'form' && (
          <div className="fade-in" style={{ marginTop: 40 }}>
            <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>Расклад Таро</h1>
            <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
              Ответь на два вопроса — и колода услышит тебя.
            </p>

            <form onSubmit={startReading} className="card">
              <div style={{ marginBottom: 22 }}>
                <label htmlFor="name">Как тебя зовут?</label>
                <input id="name" type="text" placeholder="Твоё имя" value={name}
                  onChange={(e) => setName(e.target.value)} maxLength={40} required />
              </div>
              <div style={{ marginBottom: 26 }}>
                <label htmlFor="q">Что ты хочешь узнать?</label>
                <textarea id="q" placeholder="Например: есть ли у нас с ним будущее?"
                  value={question} onChange={(e) => setQuestion(e.target.value)}
                  rows={3} maxLength={300} required />
              </div>
              <button type="submit" className="btn" style={{ width: '100%' }}>
                Тасовать колоду ✦
              </button>
            </form>
          </div>
        )}

        {step === 'choose' && (
          <div className="fade-in" style={{ marginTop: 40 }}>
            <h1 style={{ fontSize: 26, marginBottom: 8, textAlign: 'center' }}>Выбери три карты</h1>
            <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 20, fontSize: 14 }}>
              Нажимай на карту, чтобы открыть её — по одной, слева направо.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
              {cards.map((card, i) => (
                <div key={i}>
                  <div style={{ fontSize: 11, textAlign: 'center',
                    color: i === revealedCount ? 'var(--accent-2)' : 'var(--muted)',
                    marginBottom: 8, letterSpacing: '0.5px', minHeight: 16 }}>
                    {POSITIONS[i].label}
                  </div>
                  <TarotCard
                    card={card}
                    revealed={i < revealedCount}
                    selected={i === revealedCount}
                    onClick={() => revealCard(i)}
                    disabled={i > revealedCount}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'loading' && (
          <div className="fade-in" style={{ textAlign: 'center', paddingTop: 80 }}>
            <div style={{ fontSize: 44, color: 'var(--accent-2)', animation: 'twinkle 1.4s ease-in-out infinite alternate' }}>✦</div>
            <p style={{ color: 'var(--muted)', marginTop: 20 }}>Карты складываются в послание для {name}…</p>
            <p style={{ color: 'var(--muted)', marginTop: 8, fontSize: 12 }}>
              Это займёт до 40 секунд. Мы готовим для вас очень подробный разбор.
            </p>
          </div>
        )}

        {step === 'result' && (
          <div className="fade-in" style={{ marginTop: 40 }}>
            <h1 style={{ fontSize: 26, marginBottom: 8, textAlign: 'center' }}>Твой расклад, {name}</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, margin: '24px 0 28px' }}>
              {cards.map((card, i) => (
                <div key={i}>
                  <div style={{ fontSize: 11, textAlign: 'center', color: 'var(--muted)', marginBottom: 8 }}>{POSITIONS[i].label}</div>
                  <TarotCard card={card} revealed={true} />
                </div>
              ))}
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: 12, letterSpacing: '2px', color: 'var(--accent-2)', textTransform: 'uppercase' }}>
                  Послание карт
                </div>
                <span className="wordcount">📖 {formatWords(wordCount)}</span>
              </div>

              <div className="result-text">
                {showPaywall ? interpretation : interpretation.slice(0, 800) + (interpretation.length > 800 ? '…' : '')}
              </div>

              {!showPaywall && interpretation.length > 800 && (
                <div className="result-actions">
                  <button className="btn" onClick={() => setShowPaywall(true)}>
                    Разблокировать полный разбор ✦
                  </button>
                </div>
              )}

              {/* Кнопка видна только если текст оборван и нажатий меньше 2 */}
              {showPaywall && isTruncated && continueCount < 2 && (
                <div className="result-actions">
                  <button className="btn btn-outline" onClick={handleContinue} disabled={isLoadingMore}>
                    {isLoadingMore ? 'Дописываем…' : 'Продолжить разбор →'}
                  </button>
                </div>
              )}

              {error && <p style={{ color: 'var(--danger)', marginTop: 12, fontSize: 13 }}>{error}</p>}
            </div>

            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <button className="btn btn-ghost" onClick={reset}>Сделать новый расклад</button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}