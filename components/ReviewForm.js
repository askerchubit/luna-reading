// components/ReviewForm.js
// Компактная форма для оценки после ИИ-разбора (показывается раз в 5 запросов)
'use client';

import { useState } from 'react';
import { addReview, getUserName, getUserReview, resetAIRequestsCounter } from '@/lib/storage';

export default function ReviewForm({ serviceType, onSubmitted, onDismiss }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const existingReview = getUserReview(serviceType);

  function handleSubmit() {
    if (rating === 0) {
      alert('Пожалуйста, выберите оценку (1-5 звёзд).');
      return;
    }

    const userName = getUserName() || 'Аноним';
    addReview({
      serviceType,
      userName,
      rating,
      comment: comment.trim(),
    });

    resetAIRequestsCounter(); // Сбрасываем счётчик
    setSubmitted(true);
    if (onSubmitted) onSubmitted();
  }

  function handleDismiss() {
    // Просто закрываем, не сбрасывая счётчик — покажем в следующий раз
    if (onDismiss) onDismiss();
  }

  if (existingReview) {
    return null; // Не показываем, если уже оставлял отзыв для этой услуги
  }

  if (submitted) {
    return null; // Скрываем после отправки
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 10002,
        maxWidth: 380,
        width: 'calc(100% - 40px)',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(212, 175, 55, 0.4)',
        borderRadius: 16,
        padding: '24px',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5)',
        animation: 'slideInRight 0.4s ease-out',
      }}
    >
      {/* Крестик закрыть */}
      <button
        onClick={handleDismiss}
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: 'transparent',
          border: 'none',
          color: 'rgba(255,255,255,0.5)',
          fontSize: 20,
          cursor: 'pointer',
          width: 28,
          height: 28,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        ✕
      </button>

      <h3 style={{ fontSize: 17, marginBottom: 12, color: 'var(--accent-2)', margin: 0 }}>
        💬 Как вам разбор?
      </h3>

      {/* Звёзды */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 12 }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: 28,
              cursor: 'pointer',
              color: star <= (hoverRating || rating) ? '#fbbf24' : 'rgba(255,255,255,0.2)',
              transition: 'color 0.2s',
              padding: 0,
            }}
          >
            ★
          </button>
        ))}
      </div>

      {/* Комментарий */}
      <textarea
        placeholder="Комментарий (необязательно)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={300}
        rows={2}
        style={{
          width: '100%',
          padding: '8px 12px',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(0,0,0,0.3)',
          color: 'var(--text)',
          fontSize: 13,
          resize: 'none',
          marginBottom: 12,
          boxSizing: 'border-box',
        }}
      />

      {/* Кнопки */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={handleSubmit}
          disabled={rating === 0}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 8,
            border: 'none',
            background: rating > 0 ? 'linear-gradient(135deg, #d4af37, #b8942f)' : 'rgba(255,255,255,0.1)',
            color: rating > 0 ? '#0a0a14' : 'rgba(255,255,255,0.3)',
            fontSize: 14,
            fontWeight: 'bold',
            cursor: rating > 0 ? 'pointer' : 'not-allowed',
          }}
        >
          Отправить
        </button>
        <button
          onClick={handleDismiss}
          style={{
            padding: '10px 16px',
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'transparent',
            color: 'rgba(255,255,255,0.6)',
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          Позже
        </button>
      </div>
    </div>
  );
}