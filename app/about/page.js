// app/about/page.js
// Страница "О нас" — история проекта, миссия, команда
'use client';

import Link from 'next/link';

export default function AboutPage() {
  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>
            ✦ О проекте LUNA ✦
          </h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Твой личный эзотерический гид
          </p>

          {/* Миссия */}
          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 24, marginBottom: 16, color: 'var(--accent-2)' }}>🎯 Наша миссия</h2>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              Мы создали LUNA, чтобы сделать эзотерические знания доступными каждому. 
              Таро, астрология, нумерология — это не магия, а древние системы самопознания, 
              которые помогают лучше понять себя и мир вокруг. Мы верим, что каждый человек 
              заслуживает глубокого персонального разбора, а не общих фраз из гороскопа в газете.
            </p>
          </div>

          {/* Что мы предлагаем */}
          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 24, marginBottom: 16, color: 'var(--accent-2)' }}>🔮 Что мы предлагаем</h2>
            <ul style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text)', paddingLeft: 20, margin: 0 }}>
              <li style={{ marginBottom: 12 }}><strong>12 услуг</strong> — от классического Таро до вирусных тестов</li>
              <li style={{ marginBottom: 12 }}><strong>Бесплатные разборы</strong> — мгновенный расчёт в браузере без ИИ</li>
              <li style={{ marginBottom: 12 }}><strong>ИИ-разборы с подробным анализом</strong> — глубокий персональный анализ за 1 кредит</li>
              <li style={{ marginBottom: 12 }}><strong>Shareable-карточки</strong> — красивые картинки для соцсетей</li>
              <li style={{ marginBottom: 12 }}><strong>Приватность</strong> — все данные хранятся только в твоём браузере</li>
            </ul>
          </div>

          {/* Как это работает */}
          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 24, marginBottom: 16, color: 'var(--accent-2)' }}>⚙️ Как это работает</h2>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              <strong>Бесплатные услуги</strong> (Матрица судьбы, Карта дня, Вирусные тесты и др.) работают 
              мгновенно — расчёт происходит прямо в твоём браузере по проверенным формулам (нумерология, 
              астрономические расчёты). Никаких запросов к серверу, никаких задержек.
            </p>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text)', marginTop: 16, margin: 0 }}>
              <strong>ИИ-разборы</strong> используют нейросеть DeepSeek для генерации персонального текста 
              с подробным анализом. Нейросеть получает данные твоего расчёта и объясняет, как все элементы 
              работают именно у тебя. Генерация занимает 30-40 секунд.
            </p>
          </div>

          {/* Команда */}
          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 24, marginBottom: 16, color: 'var(--accent-2)' }}>👥 Наша команда</h2>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              LUNA создана небольшим энтузиастами, которые верят в силу самопознания. 
              Мы не астрологи и не тарологи — мы разработчики, которые сделали эзотерические 
              знания доступными через технологии. Все трактовки основаны на классических 
              системах (Таро Уэйта, нумерология Пифагора, западная астрология).
            </p>
          </div>

          {/* Контакты */}
          <div
            className="card"
            style={{
              padding: '32px',
              textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(139, 92, 246, 0.1))',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              marginBottom: 24,
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>📬</div>
            <h2 style={{ fontSize: 24, marginBottom: 12, color: 'var(--accent-2)' }}>Свяжись с нами</h2>
            <p style={{ fontSize: 15, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.6 }}>
              Есть вопросы, предложения или хочешь сотрудничать? Напиши нам!
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a
                href="mailto:support@luna-reading.ru"
                style={{
                  padding: '12px 24px',
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #d4af37, #b8942f)',
                  color: '#0a0a14',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  fontSize: 15,
                }}
              >
                📧 support@luna-reading.ru
              </a>
              <a
                href="https://t.me/luna_support"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '12px 24px',
                  borderRadius: 12,
                  border: '1px solid rgba(212, 175, 55, 0.5)',
                  background: 'transparent',
                  color: 'var(--accent-2)',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  fontSize: 15,
                }}
              >
                💬 Telegram
              </a>
            </div>
          </div>

          {/* Ссылки */}
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link href="/privacy" style={{ color: 'var(--accent-2)', fontSize: 14, textDecoration: 'none', marginRight: 24 }}>
              Политика конфиденциальности
            </Link>
            <Link href="/faq" style={{ color: 'var(--accent-2)', fontSize: 14, textDecoration: 'none' }}>
              Частые вопросы
            </Link>
          </div>

          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Сервис создан в развлекательных целях. Полученная информация не является предсказанием, медицинской или психологической рекомендацией.
          </p>
        </div>
      </main>
    </>
  );
}