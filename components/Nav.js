// components/Nav.js
// Навигационная шапка сайта с балансом кредитов и именем пользователя
'use client';

import Link from 'next/link';
import { getCredits, getUserName } from '@/lib/storage';
import { useState, useEffect } from 'react';

export default function Nav() {
  const [credits, setCredits] = useState(0);
  const [userName, setUserName] = useState('');

  function refreshData() {
    setCredits(getCredits());
    setUserName(getUserName());
  }

  useEffect(() => {
    refreshData();
  }, []);

  useEffect(() => {
    window.addEventListener('creditsChanged', refreshData);
    window.addEventListener('storage', refreshData);
    return () => {
      window.removeEventListener('creditsChanged', refreshData);
      window.removeEventListener('storage', refreshData);
    };
  }, []);

  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 24px',
        borderBottom: '1px solid var(--border, rgba(255,255,255,0.1))',
        background: 'rgba(10, 10, 20, 0.8)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Логотип */}
      <Link
        href="/"
        style={{
          textDecoration: 'none',
          fontSize: 20,
          letterSpacing: '4px',
          color: 'var(--accent-2, #d4af37)',
          textTransform: 'uppercase',
          fontWeight: 'bold',
        }}
      >
        ✦ LUNA ✦
      </Link>

      {/* Правая часть: имя + кредиты */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {userName && (
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>
            Привет, <strong style={{ color: 'var(--accent-2)' }}>{userName}</strong>
          </div>
        )}
        <Link
          href="/account"
          style={{
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 20,
            background: 'rgba(212, 175, 55, 0.1)',
            border: '1px solid rgba(212, 175, 55, 0.3)',
            color: 'var(--accent-2, #d4af37)',
            fontSize: 14,
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(212, 175, 55, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(212, 175, 55, 0.1)';
          }}
        >
          <span>💎</span>
          <span>{credits} кредитов</span>
        </Link>
      </div>
    </header>
  );
}