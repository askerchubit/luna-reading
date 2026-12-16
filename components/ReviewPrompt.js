// components/ReviewPrompt.js
// Глобальный компонент: показывает форму отзыва раз в 5 ИИ-запросов
'use client';

import { useState, useEffect } from 'react';
import { incrementAIRequests, getReviews } from '@/lib/storage';
import ReviewForm from '@/components/ReviewForm';

export default function ReviewPrompt() {
  const [showForm, setShowForm] = useState(false);
  const [lastServiceType, setLastServiceType] = useState('');

  // Слушаем событие после ИИ-разбора
  useEffect(() => {
    function onAIReadingComplete(e) {
      const serviceType = e.detail?.serviceType || 'ИИ-разбор';
      const shouldShow = incrementAIRequests();
      if (shouldShow) {
        setLastServiceType(serviceType);
        setShowForm(true);
      }
    }
    window.addEventListener('aiReadingComplete', onAIReadingComplete);
    return () => window.removeEventListener('aiReadingComplete', onAIReadingComplete);
  }, []);

  function handleDismiss() {
    setShowForm(false);
  }

  function handleSubmitted() {
    setShowForm(false);
  }

  if (!showForm) return null;

  return (
    <ReviewForm
      serviceType={lastServiceType}
      onSubmitted={handleSubmitted}
      onDismiss={handleDismiss}
    />
  );
}