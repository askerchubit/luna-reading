// app/privacy/page.js
// Политика конфиденциальности
'use client';

import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>
            Политика конфиденциальности
          </h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Последнее обновление: 16 декабря 2026 г.
          </p>

          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)' }}>1. Общие положения</h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              Настоящая Политика конфиденциальности описывает, как сервис LUNA («мы», «нас», «наш») 
              собирает, использует и защищает информацию пользователей («вы», «ваш»). 
              Используя наш сервис, вы соглашаетесь с условиями данной Политики.
            </p>
          </div>

          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)' }}>2. Какие данные мы собираем</h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              <strong>Все данные хранятся локально в вашем браузере (localStorage).</strong> Мы не отправляем 
              ваши персональные данные на наши серверы и не передаём их третьим лицам.
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', marginTop: 16, margin: 0 }}>
              Данные, которые сохраняются в вашем браузере:
            </p>
            <ul style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', paddingLeft: 20, marginTop: 12, margin: 0 }}>
              <li>Имя (если вы его ввели)</li>
              <li>Дата и время рождения (для расчётов)</li>
              <li>История раскладов</li>
              <li>Баланс кредитов</li>
              <li>Отзывы и оценки</li>
              <li>Достижения</li>
            </ul>
          </div>

          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)' }}>3. ИИ-разборы</h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              При заказе ИИ-разбора данные вашего расчёта (без имени и даты рождения) отправляются 
              на сервер нейросети DeepSeek для генерации текста. Мы не сохраняем эти данные на наших 
              серверах. Нейросеть обрабатывает запрос и возвращает результат, который отображается 
              в вашем браузере.
            </p>
          </div>

          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)' }}>4. Cookies и аналитика</h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              Мы не используем cookies для отслеживания. Мы можем использовать анонимную аналитику 
              (например, Яндекс.Метрика) для понимания, как пользователи взаимодействуют с сайтом. 
              Эти данные не содержат персональной информации.
            </p>
          </div>

          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)' }}>5. Как удалить ваши данные</h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              Поскольку все данные хранятся в вашем браузере, вы можете удалить их в любой момент:
            </p>
            <ul style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', paddingLeft: 20, marginTop: 12, margin: 0 }}>
              <li>Очистите данные сайта в настройках браузера</li>
              <li>Используйте функцию «Очистить историю» в личном кабинете</li>
              <li>Используйте приватный режим браузера</li>
            </ul>
          </div>

          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)' }}>6. Безопасность</h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              Мы принимаем разумные меры для защиты данных, которые передаются через наш сервис 
              (например, при ИИ-разборах). Однако ни один метод передачи данных через Интернет 
              не является на 100% безопасным.
            </p>
          </div>

          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)' }}>7. Изменения в Политике</h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              Мы можем время от времени обновлять эту Политику. Изменения вступают в силу 
              сразу после публикации на этой странице. Мы рекомендуем периодически проверять 
              эту страницу для получения последней информации.
            </p>
          </div>

          <div className="card" style={{ padding: '32px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, marginBottom: 16, color: 'var(--accent-2)' }}>8. Контакты</h2>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              Если у вас есть вопросы по данной Политике конфиденциальности, свяжитесь с нами:
            </p>
            <ul style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', paddingLeft: 20, marginTop: 12, margin: 0 }}>
              <li>Email: support@luna-reading.ru</li>
              <li>Telegram: @luna_support</li>
            </ul>
          </div>

          {/* Ссылки */}
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link href="/about" style={{ color: 'var(--accent-2)', fontSize: 14, textDecoration: 'none', marginRight: 24 }}>
              О проекте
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