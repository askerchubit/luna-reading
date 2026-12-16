// components/Onboarding.js
// Модальное окно онбординга — показывается при первом заходе
'use client';

import { useState, useEffect } from 'react';
import { hasSeenOnboarding, markOnboardingSeen } from '@/lib/storage';

// 3 слайда онбординга
const SLIDES = [
  {
    icon: '🔮',
    title: 'Добро пожаловать в LUNA',
    text: 'Твой личный эзотерический гид. Таро, натальная карта, матрица судьбы, гороскопы и вирусные тесты — всё в одном месте.',
  },
    {
    icon: '💎',
    title: 'Как это работает',
    text: 'Выбери услугу на главной странице. Некоторые разборы бесплатны и мгновенны. За глубокий персональный ИИ-разбор — 1 кредит. Тебе уже начислено 10 кредитов!',
  },
  {
    icon: '📤',
    title: 'Делись результатом',
    text: 'После любого разбора можно скачать красивую карточку для Instagram, VK или Telegram. Выложи в сторис — и друзья тоже захотят пройти тест!',
  },
];

export default function Onboarding() {
  const [visible, setVisible] = useState(false);
  const [slide, setSlide] = useState(0);

  // Проверяем, нужно ли показывать онбординг
  useEffect(() => {
    if (!hasSeenOnboarding()) {
      setVisible(true);
    }
  }, []);

  function handleClose() {
    markOnboardingSeen();
    setVisible(false);
    setSlide(0);
  }

  function handleNext() {
    if (slide < SLIDES.length - 1) {
      setSlide(slide + 1);
    } else {
      handleClose();
    }
  }

  function handleSkip() {
    handleClose();
  }

  if (!visible) return null;

  const current = SLIDES[slide];

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        padding: 20,
      }}
    >
      <div
        style={{
          maxWidth: 500,
          width: '100%',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          border: '1px solid rgba(212, 175, 55, 0.3)',
          borderRadius: 20,
          padding: '40px 32px',
          textAlign: 'center',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          position: 'relative',
        }}
      >
        {/* Кнопка закрыть (крестик) */}
        <button
          onClick={handleSkip}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'transparent',
            border: 'none',
            color: 'var(--muted)',
            fontSize: 24,
            cursor: 'pointer',
            width: 32,
            height: 32,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Закрыть"
        >
          ✕
        </button>

        {/* Иконка слайда */}
        <div style={{ fontSize: 72, marginBottom: 20 }}>{current.icon}</div>

        {/* Заголовок */}
        <h2
          style={{
            fontSize: 26,
            marginBottom: 16,
            color: 'var(--accent-2, #d4af37)',
            fontFamily: 'Georgia, serif',
          }}
        >
          {current.title}
        </h2>

        {/* Текст */}
        <p
          style={{
            fontSize: 16,
            lineHeight: 1.6,
            color: 'rgba(255, 255, 255, 0.8)',
            marginBottom: 32,
            minHeight: 80,
          }}
        >
          {current.text}
        </p>

        {/* Индикаторы слайдов (точки) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 24,
          }}
        >
          {SLIDES.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === slide ? 24 : 8,
                height: 8,
                borderRadius: 4,
                background:
                  i === slide
                    ? 'var(--accent-2, #d4af37)'
                    : 'rgba(255, 255, 255, 0.2)',
                transition: 'all 0.3s',
              }}
            />
          ))}
        </div>

        {/* Кнопки */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {slide > 0 && (
            <button
              onClick={() => setSlide(slide - 1)}
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'transparent',
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: 15,
                cursor: 'pointer',
                minWidth: 100,
              }}
            >
              Назад
            </button>
          )}

          <button
            onClick={handleNext}
            style={{
              padding: '12px 32px',
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #d4af37, #b8942f)',
              color: '#0a0a14',
              fontSize: 15,
              fontWeight: 'bold',
              cursor: 'pointer',
              minWidth: 140,
              boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)',
            }}
          >
            {slide === SLIDES.length - 1 ? 'Начать ✦' : 'Далее →'}
          </button>
        </div>

        {/* Пропустить (если не последний слайд) */}
        {slide < SLIDES.length - 1 && (
          <button
            onClick={handleSkip}
            style={{
              marginTop: 16,
              background: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: 13,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Пропустить
          </button>
        )}
      </div>
    </div>
  );
}