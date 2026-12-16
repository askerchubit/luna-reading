// app/page.js
// Главная страница с 12 услугами + приветствие по имени
'use client';

import Link from 'next/link';
import { getCredits, getUserName } from '@/lib/storage';
import { useState, useEffect } from 'react';
import ReviewsList from '@/components/ReviewsList';

export default function Home() {
  const [credits, setCredits] = useState(0);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    setCredits(getCredits());
    setUserName(getUserName());
  }, []);

  const services = [
    { title: 'Расклад Таро', desc: 'Три карты раскроют прошлое, настоящее и будущее ваших отношений.', icon: '🃏', link: '/tarot', cost: 1 },
    { title: 'Гороскоп', desc: 'Точный прогноз на сегодня: любовь, карьера и совет от звезд.', icon: '✨', link: '/horoscope', cost: 1 },
    { title: 'Совместимость', desc: 'Проверьте, насколько вы подходите друг другу по знакам зодиака.', icon: '💞', link: '/compatibility', cost: 1 },
    { title: 'Психопортрет', desc: 'Глубокий анализ личности по дате рождения. Ваши сильные стороны и скрытый потенциал.', icon: '🧠', link: '/personality', cost: 1 },
    { title: 'Матрица судьбы', desc: 'Расчёт 22 арканов по дате рождения. Узнайте свои кармические задачи и предназначение.', icon: '🧿', link: '/matrix', cost: 0 },
    { title: 'Натальная карта', desc: 'Упрощённый расчёт по дате, времени и месту рождения. Положение планет и их влияние.', icon: '🪐', link: '/natal', cost: 0 },
    { title: 'Совместимость по именам', desc: 'Нумерологический анализ совместимости по именам и датам рождения.', icon: '💕', link: '/names', cost: 0 },
    { title: 'Карта дня', desc: 'Ежедневный расклад на сегодня. Один и тот же для всех в течение дня.', icon: '🌙', link: '/daily', cost: 0 },
    { title: 'Вирусные тесты', desc: 'Цвет ауры, тотемное животное, ангел-хранитель. Узнайте себя с новой стороны!', icon: '🎨', link: '/tests', cost: 0 },
    { title: 'Когда я встречу любовь', desc: 'Ответь на 7 вопросов — и узнай, когда судьба сведёт тебя с твоим человеком.', icon: '💘', link: '/love', cost: 0 },
    { title: 'Лунный календарь', desc: 'Фаза луны на сегодня: что благоприятно делать, а чего избегать.', icon: '🌙', link: '/lunar', cost: 0 },
    { title: 'Аффирмация дня', desc: 'Уникальная фраза-настройка, созданная специально для тебя на сегодня.', icon: '✨', link: '/affirmation', cost: 0 },
  ];

  return (
    <>
      <div className="stars" />
      <main className="container">
        <div style={{ textAlign: 'center', paddingTop: 40 }} className="fade-in">
          <div style={{ fontSize: 13, letterSpacing: '4px', color: 'var(--accent-2)', textTransform: 'uppercase', marginBottom: 24 }}>
            ✦ LUNA ✦
          </div>
          
          {/* Приветствие по имени */}
          {userName && (
            <h2 style={{ fontSize: 24, marginBottom: 20, color: 'var(--accent-2)', fontWeight: 'normal' }}>
              Привет, {userName}! 👋
            </h2>
          )}
          
          <h1 style={{ fontSize: 38, marginBottom: 20, lineHeight: 1.15 }}>
            Твой личный<br />
            <span style={{ color: 'var(--accent)' }}>эзотерический гид</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 16, maxWidth: 480, margin: '0 auto 40px' }}>
            Выбери, что тебя интересует прямо сейчас. Доверься интуиции.
          </p>

          {/* Баланс кредитов */}
          <div style={{ display: 'inline-block', padding: '12px 24px', borderRadius: 24, background: 'rgba(212, 175, 55, 0.1)', border: '1px solid rgba(212, 175, 55, 0.3)', color: 'var(--accent-2)', fontSize: 16, marginBottom: 32 }}>
            💎 Ваш баланс: <strong>{credits} кредитов</strong>
          </div>

          {/* Сетка услуг */}
          <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', maxWidth: 900, margin: '0 auto' }} className="fade-in">
            {services.map((s) => (
              <Link href={s.link} key={s.title} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ textAlign: 'left', cursor: 'pointer', transition: 'transform 0.2s, border-color 0.2s', height: '100%', padding: '24px' }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'var(--accent)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <div style={{ fontSize: 40, marginBottom: 16 }}>{s.icon}</div>
                  <div style={{ fontSize: 20, marginBottom: 10, color: 'var(--text)', fontFamily: 'Georgia, serif' }}>{s.title}</div>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 12 }}>{s.desc}</div>
                  <div style={{ fontSize: 12, color: s.cost === 0 ? '#4ade80' : 'var(--accent-2)', fontWeight: 'bold' }}>
                    {s.cost === 0 ? '✓ Бесплатно' : `💎 ${s.cost} кредит`}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <p className="disclaimer" style={{ marginTop: 40 }}>
            Сервис создан в развлекательных целях. Полученная информация не является предсказанием, медицинской или психологической рекомендацией.
          </p>
        </div>
               {/* ОТЗЫВЫ ПОЛЬЗОВАТЕЛЕЙ */}
          <div style={{ marginTop: 60, maxWidth: 900, margin: '60px auto 0' }}>
            <ReviewsList />
          </div>          {/* Футер с ссылками */}
          <div style={{ marginTop: 60, textAlign: 'center', paddingBottom: 40 }}>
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
          </div>          {/* Ссылка на FAQ */}
          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link href="/faq" style={{ color: 'var(--accent-2)', fontSize: 14, textDecoration: 'none' }}>
              ❓ Частые вопросы (FAQ)
            </Link>
          </div> </main>
    </>
  );
}