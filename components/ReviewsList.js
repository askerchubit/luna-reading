// components/ReviewsList.js
// Список отзывов для главной страницы
'use client';

import { getReviews, getAverageRating } from '@/lib/storage';
import { useState, useEffect } from 'react';

export default function ReviewsList() {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);

  useEffect(() => {
    setReviews(getReviews());
    setAverageRating(parseFloat(getAverageRating()));
  }, []);

  if (reviews.length === 0) {
    return (
      <div className="card" style={{ padding: '32px', textAlign: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>💬</div>
        <h3 style={{ fontSize: 20, marginBottom: 8, color: 'var(--accent-2)' }}>Пока нет отзывов</h3>
        <p style={{ fontSize: 14, color: 'var(--muted)' }}>
          Будьте первым, кто оставит отзыв!
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: '32px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h3 style={{ fontSize: 24, marginBottom: 8, color: 'var(--accent-2)' }}>
          Что говорят пользователи
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ fontSize: 36, fontWeight: 'bold', color: '#fbbf24' }}>
            {averageRating}
          </div>
          <div style={{ fontSize: 24 }}>
            {'⭐'.repeat(Math.round(averageRating))}
          </div>
        </div>
        <div style={{ fontSize: 14, color: 'var(--muted)' }}>
          На основе {reviews.length} {reviews.length === 1 ? 'отзыва' : 'отзывов'}
        </div>
      </div>

      <div style={{ display: 'grid', gap: 16 }}>
        {reviews.slice(0, 5).map((review) => (
          <div
            key={review.id}
            style={{
              padding: '20px',
              borderRadius: 12,
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 15, fontWeight: 'bold', color: 'var(--accent-2)' }}>
                {review.userName}
              </div>
              <div style={{ fontSize: 18 }}>
                {'⭐'.repeat(review.rating)}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
              {review.serviceType} • {new Date(review.date).toLocaleDateString('ru-RU')}
            </div>
            {review.comment && (
              <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', margin: 0, fontStyle: 'italic' }}>
                «{review.comment}»
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}