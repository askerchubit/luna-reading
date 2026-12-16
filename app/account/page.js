// app/account/page.js
// Личный кабинет: баланс, история, имитация покупки, достижения
'use client';

import Link from 'next/link';
import { getCredits, addCredits, getHistory, clearHistory, getAchievements, checkAchievements, getReviews, getUserName } from '@/lib/storage';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { useState, useEffect } from 'react';

export default function AccountPage() {
  const [credits, setCredits] = useState(0);
  const [history, setHistory] = useState([]);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [unlocked, setUnlocked] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  useEffect(() => {
    setCredits(getCredits());
    setHistory(getHistory());
    // Проверяем достижения без всплывающих окон (тихо)
    checkAchievements({ silent: true });
    setUnlocked(getAchievements());    // Загружаем отзывы пользователя
    const userName = getUserName();
    const allReviews = getReviews();
    setMyReviews(allReviews.filter(r => r.userName === userName));
  }, []);

  function handleBuy(amount) {
    const newBalance = addCredits(amount);
    setCredits(newBalance);
    setUnlocked(getAchievements());
    setShowBuyModal(false);
    alert(`✅ Успешно! Начислено ${amount} кредитов. Ваш баланс: ${newBalance} кредитов.`);
  }

  function handleClearHistory() {
    if (confirm('Вы уверены, что хотите очистить историю раскладов? Достижения останутся.')) {
      clearHistory();
      setHistory([]);
      alert('🗑 История очищена.');
    }
  }

  const unlockedCount = unlocked.length;
  const totalCount = ACHIEVEMENTS.length;
  const progress = Math.round((unlockedCount / totalCount) * 100);

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>
            Личный кабинет
          </h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Управляй кредитами, просматривай историю и коллекционируй достижения
          </p>

          {/* Баланс */}
          <div
            className="card"
            style={{
              textAlign: 'center',
              padding: '32px 24px',
              marginBottom: 24,
              background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(212, 175, 55, 0.05))',
              border: '1px solid rgba(212, 175, 55, 0.3)',
            }}
          >
            <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8, letterSpacing: '2px', textTransform: 'uppercase' }}>
              Ваш баланс
            </div>
            <div style={{ fontSize: 48, color: 'var(--accent-2)', fontWeight: 'bold', marginBottom: 16 }}>
              💎 {credits}
            </div>
            <button className="btn" onClick={() => setShowBuyModal(true)} style={{ fontSize: 16, padding: '12px 32px' }}>
              Купить кредиты
            </button>
          </div>

          {/* ДОСТИЖЕНИЯ */}
          <div className="card" style={{ padding: '24px', marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ fontSize: 22, margin: 0 }}>🏆 Достижения</h2>
              <div style={{ fontSize: 14, color: 'var(--accent-2)', fontWeight: 'bold' }}>
                {unlockedCount} из {totalCount}
              </div>
            </div>

            {/* Прогресс-бар */}
            <div style={{ width: '100%', height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginBottom: 24 }}>
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #d4af37, #8b5cf6)',
                  borderRadius: 4,
                  transition: 'width 0.5s ease',
                }}
              />
            </div>

            {/* Сетка бейджей */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
              {ACHIEVEMENTS.map((a) => {
                const isUnlocked = unlocked.includes(a.id);
                return (
                  <div
                    key={a.id}
                    style={{
                      padding: '16px 12px',
                      borderRadius: 12,
                      textAlign: 'center',
                      background: isUnlocked
                        ? 'linear-gradient(135deg, rgba(212, 175, 55, 0.15), rgba(139, 92, 246, 0.1))'
                        : 'rgba(255, 255, 255, 0.03)',
                      border: isUnlocked
                        ? '1px solid rgba(212, 175, 55, 0.4)'
                        : '1px solid rgba(255, 255, 255, 0.08)',
                      opacity: isUnlocked ? 1 : 0.5,
                      filter: isUnlocked ? 'none' : 'grayscale(0.8)',
                      transition: 'all 0.3s',
                    }}
                    title={a.desc}
                  >
                    <div style={{ fontSize: 36, marginBottom: 8 }}>{a.icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 4, color: isUnlocked ? 'var(--accent-2)' : 'var(--muted)' }}>
                      {a.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.4 }}>
                      {a.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* История */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 22, margin: 0 }}>История раскладов</h2>
              {history.length > 0 && (
                <button className="btn btn-ghost" onClick={handleClearHistory} style={{ fontSize: 13, padding: '8px 16px' }}>
                  Очистить
                </button>
              )}
            </div>          {/* ОТЗЫВЫ ПОЛЬЗОВАТЕЛЯ */}
          <div className="card" style={{ padding: '24px', marginTop: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16 }}>💬 Мои отзывы</h2>
            {myReviews.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                Вы ещё не оставляли отзывов. Оцените любой ИИ-разбор, и он появится здесь.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {myReviews.map((review) => (
                  <div
                    key={review.id}
                    style={{
                      padding: '16px',
                      borderRadius: 8,
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ fontSize: 15, fontWeight: 'bold' }}>{review.serviceType}</div>
                      <div style={{ fontSize: 18 }}>{'⭐'.repeat(review.rating)}</div>
                    </div>
                    {review.comment && (
                      <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, fontStyle: 'italic' }}>
                        «{review.comment}»
                      </p>
                    )}
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
                      {new Date(review.date).toLocaleString('ru-RU')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

            {history.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
                <p style={{ fontSize: 15 }}>История пуста</p>
                <p style={{ fontSize: 13, marginTop: 8 }}>Сделайте первый расклад, и он появится здесь</p>
                <Link href="/" style={{ textDecoration: 'none' }}>
                  <button className="btn btn-outline" style={{ marginTop: 16 }}>Перейти к услугам</button>
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {history.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: '16px',
                      borderRadius: 8,
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8 }}>{item.type || 'Расклад'}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>
                      {item.question || item.data?.question || 'Без вопроса'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {new Date(item.date).toLocaleString('ru-RU')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Кредиты и подписка — демонстрационный режим. Реальные платежи не проводятся.
          </p>
        </div>

        {/* Модалка покупки */}
        {showBuyModal && (
          <div
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0, 0, 0, 0.8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 1000, padding: 20,
            }}
            onClick={() => setShowBuyModal(false)}
          >
            <div className="card" style={{ maxWidth: 500, width: '100%', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
              <h2 style={{ fontSize: 24, marginBottom: 20, textAlign: 'center' }}>Выберите пакет кредитов</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button className="btn btn-outline" onClick={() => handleBuy(10)} style={{ padding: '16px', fontSize: 16 }}>
                  💎 10 кредитов — Бесплатно (тестовый режим)
                </button>
                <button className="btn btn-outline" onClick={() => handleBuy(50)} style={{ padding: '16px', fontSize: 16 }}>
                  💎 50 кредитов — 299 ₽ (скоро)
                </button>
                <button className="btn btn-outline" onClick={() => handleBuy(200)} style={{ padding: '16px', fontSize: 16 }}>
                  💎 200 кредитов — 999 ₽ (скоро)
                </button>
              </div>
              <button className="btn btn-ghost" onClick={() => setShowBuyModal(false)} style={{ width: '100%', marginTop: 20 }}>
                Отмена
              </button>
            </div>
          </div>
        )}
                {/* Ссылка на FAQ */}
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link href="/faq" style={{ color: 'var(--accent-2)', fontSize: 14, textDecoration: 'none' }}>
              ❓ Частые вопросы (FAQ)
            </Link>
          </div>          {/* Футер с ссылками */}
          <div style={{ marginTop: 40, textAlign: 'center', paddingBottom: 40 }}>
            <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
              <Link href="/about" style={{ color: 'var(--accent-2)', fontSize: 14, textDecoration: 'none' }}>
                О проекте
              </Link>
              <Link href="/faq" style={{ color: 'var(--accent-2)', fontSize: 14, textDecoration: 'none' }}>
                Частые вопросы
              </Link>
              <Link href="/privacy" style={{ color: 'var(--accent-2)', fontSize: 14, textDecoration: 'none' }}>
                Политика конфиденциальности
              </Link>
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              © 2026 LUNA. Все права защищены.
            </div>
          </div></main>
    </>
  );
}