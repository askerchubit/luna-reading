// components/ShareButtons.js
// Универсальные кнопки "Поделиться" для страниц результатов
'use client';

import { useState } from 'react';

export default function ShareButtons({ title, text }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = text || title || 'Посмотри мой расклад в LUNA!';

  const vkUrl = `https://vk.com/share.php?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareText)}`;
  const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;

  async function handleNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: title || 'LUNA', text: shareText, url: shareUrl });
      } catch (err) {}
    } else {
      handleCopy();
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(shareText + ' ' + shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const btnStyle = {
    padding: '10px 16px',
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.15)',
    background: 'rgba(255,255,255,0.05)',
    color: 'var(--text)',
    fontSize: 14,
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    transition: 'background 0.2s',
  };

  return (
    <div style={{ marginTop: 24, textAlign: 'center' }}>
      <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
        Поделиться результатом:
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        {typeof navigator !== 'undefined' && navigator.share && (
          <button onClick={handleNativeShare} style={btnStyle}>
            📤 Поделиться
          </button>
        )}
        <a href={vkUrl} target="_blank" rel="noopener noreferrer" style={btnStyle}>
          💙 VK
        </a>
        <a href={tgUrl} target="_blank" rel="noopener noreferrer" style={btnStyle}>
          ✈️ Telegram
        </a>
        <a href={waUrl} target="_blank" rel="noopener noreferrer" style={btnStyle}>
          💚 WhatsApp
        </a>
        <button onClick={handleCopy} style={btnStyle}>
          {copied ? '✅ Скопировано' : '📋 Копировать'}
        </button>
      </div>
    </div>
  );
}