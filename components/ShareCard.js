// components/ShareCard.js
// Красивая карточка для скачивания и шаринга в соцсетях
'use client';

import { forwardRef } from 'react';

export default forwardRef(function ShareCard({ type, title, subtitle, description, icon, accentColor = '#d4af37', userName }, ref) {
  return (
    <div
      ref={ref}
      style={{
        width: 1080,
        height: 1920,
        padding: '80px 60px',
        background: `radial-gradient(ellipse at top, #1a1a2e 0%, #0a0a14 60%, #000000 100%)`,
        color: '#fff',
        fontFamily: 'Georgia, serif',
        boxSizing: 'border-box',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Звёзды на фоне */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.6 }}>
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 2,
              height: 2,
              background: '#fff',
              borderRadius: '50%',
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.8 + 0.2,
            }}
          />
        ))}
      </div>

      {/* Верхняя часть: логотип */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <div
          style={{
            fontSize: 32,
            letterSpacing: '8px',
            color: accentColor,
            textTransform: 'uppercase',
            marginBottom: 20,
          }}
        >
          ✦ LUNA ✦
        </div>
        <div
          style={{
            fontSize: 22,
            color: 'rgba(255,255,255,0.6)',
            letterSpacing: '4px',
            textTransform: 'uppercase',
          }}
        >
          {type}
        </div>
      </div>

      {/* Центральная часть: результат */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ fontSize: 200, marginBottom: 40 }}>{icon}</div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 'bold',
            color: accentColor,
            marginBottom: 30,
            lineHeight: 1.1,
            textShadow: `0 0 40px ${accentColor}40`,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontSize: 36,
              color: 'rgba(255,255,255,0.8)',
              marginBottom: 40,
              fontStyle: 'italic',
            }}
          >
            {subtitle}
          </div>
        )}
        {description && (
          <div
            style={{
              fontSize: 28,
              color: 'rgba(255,255,255,0.7)',
              lineHeight: 1.5,
              maxWidth: 900,
              margin: '0 auto',
            }}
          >
            {description}
          </div>
        )}
      </div>

      {/* Нижняя часть: имя и ссылка */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        {userName && (
          <div
            style={{
              fontSize: 28,
              color: 'rgba(255,255,255,0.6)',
              marginBottom: 20,
              fontStyle: 'italic',
            }}
          >
            для {userName}
          </div>
        )}
        <div
          style={{
            width: '60%',
            height: 1,
            background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
            margin: '0 auto 20px',
          }}
        />
        <div
          style={{
            fontSize: 24,
            color: accentColor,
            letterSpacing: '3px',
          }}
        >
          luna-reading.ru
        </div>
      </div>
    </div>
  );
});