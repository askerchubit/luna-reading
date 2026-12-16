// components/AchievementToast.js
// Всплывающее уведомление о новом достижении
'use client';

import { useEffect, useState } from 'react';

export default function AchievementToast() {
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    function onUnlock(e) {
      const achievement = e.detail;
      const toastId = Date.now() + Math.random();
      setQueue((prev) => [...prev, { ...achievement, toastId }]);
      // Убираем через 4 секунды
      setTimeout(() => {
        setQueue((prev) => prev.filter((t) => t.toastId !== toastId));
      }, 4000);
    }
    window.addEventListener('achievementUnlocked', onUnlock);
    return () => window.removeEventListener('achievementUnlocked', onUnlock);
  }, []);

  if (queue.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 80,
        right: 20,
        zIndex: 10001,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        maxWidth: 320,
      }}
    >
      {queue.map((t) => (
        <div
          key={t.toastId}
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
            border: '1px solid rgba(212, 175, 55, 0.5)',
            borderRadius: 16,
            padding: '16px 20px',
            boxShadow: '0 8px 32px rgba(212, 175, 55, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            animation: 'slideInRight 0.4s ease-out',
          }}
        >
          <div style={{ fontSize: 40, flexShrink: 0 }}>{t.icon}</div>
          <div>
            <div
              style={{
                fontSize: 11,
                color: 'var(--accent-2, #d4af37)',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              🏆 Новое достижение!
            </div>
            <div style={{ fontSize: 17, fontWeight: 'bold', marginBottom: 2 }}>{t.title}</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{t.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}