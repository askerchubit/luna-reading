// components/Nav.js
// Навигационная шапка сайта с балансом звёзд и именем пользователя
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
        padding: '12px 20px',
        borderBottom: '1px solid var(--border, rgba(255,255,255,0.1))',
        background: 'rgba(10, 10, 20, 0.85)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Логотип — белый пробел не ломается */}
      <Link
        href="/"
        className="nav-logo"
        style={{
          textDecoration: 'none',
          fontSize: 20,
          letterSpacing: '3px',
          color: 'var(--accent-2, #d4af37)',
          textTransform: 'uppercase',
          fontWeight: 'bold',
          whiteSpace: 'nowrap',
        }}
      >
        ✦ LUNA ✦
      </Link>

      {/* Правая часть: имя + баланс */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {userName && (
          <div className="nav-username" style={{ fontSize: 13, color: 'var(--muted)' }}>
            Привет, <strong style={{ color: 'var(--accent-2)' }}>{userName}</strong>
          </div>
        )}
        <Link
          href="/account"
          className="nav-balance"
          style={{
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 20,
            background: 'rgba(212, 175, 55, 0.08)',
            border: '1px solid rgba(212, 175, 55, 0.25)',
            color: 'var(--accent-2, #d4af37)',
            fontSize: 14,
            fontWeight: 600,
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(212, 175, 55, 0.18)';
            e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(212, 175, 55, 0.08)';
            e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.25)';
          }}
        >
          <span>⭐</span>
          <span>{credits}</span>
        </Link>
      </div>
    </header>
  );
}