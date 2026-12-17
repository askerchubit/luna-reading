// app/faq/page.js
// Страница с часто задаваемыми вопросами
'use client';

import Link from 'next/link';
import { useState } from 'react';

const FAQ_ITEMS = [
  {
    question: 'Как это работает?',
    answer: 'Выбери услугу на главной странице. Некоторые разборы (Матрица судьбы, Карта дня, Вирусные тесты) работают мгновенно и бесплатно — расчёт происходит прямо в твоём браузере. За глубокий персональный ИИ-разбор на основе нейросети нужно потратить 1 кредит. Тебе при регистрации уже начислено 10 кредитов!',
  },
  {
    question: 'Это бесплатно?',
    answer: 'Базовые разборы полностью бесплатны и работают мгновенно. ИИ-разборы (с подробным анализом) стоят 1 кредит каждый. Ты можешь пополнить баланс через личный кабинет. В тестовом режиме начисление кредитов бесплатное.',
  },
  {
    question: 'Можно ли доверять результатам?',
    answer: 'Сервис создан в развлекательных и познавательных целях. Астрология, нумерология и таро — это инструменты самопознания, а не точная наука. Результаты основаны на традиционных системах (астрономические формулы, нумерология Пифагора, архетипы Таро), но не являются гарантией событий. Используй их как повод для размышления, а не как приговор.',
  },
  {
    question: 'Как работает ИИ-разбор?',
    answer: 'После бесплатного расчёта (например, Матрицы судьбы) ты можешь заказать глубокий ИИ-разбор за 1 кредит. Нейросеть получает данные твоего расчёта и составляет персональный текст с подробным анализом, где объясняет, как все элементы работают именно у тебя. Генерация занимает 30-40 секунд.',
  },
  {
    question: 'Что такое кредиты?',
    answer: 'Кредиты — внутренняя валюта сервиса. 1 кредит = 1 ИИ-разбор. При регистрации тебе начисляется 10 кредитов. Ты можешь пополнить баланс в личном кабинете. В тестовом режиме пополнение бесплатное.',
  },
  {
    question: 'Сохраняются ли мои данные?',
    answer: 'Все данные (имя, дата рождения, история раскладов, отзывы) хранятся только в твоём браузере (localStorage). Мы не отправляем их на сервер и не передаём третьим лицам. Если ты очистишь данные браузера — всё удалится. Это сделано для максимальной приватности.',
  },
  {
    question: 'Как скачать карточку для соцсетей?',
    answer: 'После любого разбора (бесплатного или ИИ) появится кнопка «📥 Скачать карточку для соцсетей». При нажатии генерируется красивая вертикальная картинка 1080×1920 px, идеально подходящая для Instagram Stories, VK, Telegram. Просто скачай и выложи!',
  },
  {
    question: 'Почему натальная карта не учитывает город?',
    answer: 'Наш расчёт натальной карты упрощённый — он считает положение планет только по дате и времени рождения, без географических координат. Для точного расчёта с учётом города нужны платные астрономические базы данных (эфемериды). Мы добавили поле «Место рождения» для полноты картины, но оно не влияет на результат. Для профессиональной консультации обратись к астрологу.',
  },
  {
    question: 'Как связаться с поддержкой?',
    answer: 'Напиши нам на почту support@luna-reading.ru или в Telegram @luna_support. Мы отвечаем в течение 24 часов. Также можешь оставить отзыв прямо на сайте — мы читаем все отзывы.',
  },
  {
    question: 'Можно ли вернуть кредиты?',
    answer: 'В тестовом режиме кредиты начисляются бесплатно, поэтому возврат не требуется. В будущем, когда подключим реальные платежи, будет политика возврата в течение 14 дней, если ИИ-разбор не устроил качеством.',
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState(null);

  function toggle(index) {
    setOpenIndex(openIndex === index ? null : index);
  }

  return (
    <>
      <div className="stars" />
      <main className="container">
        <Link href="/" style={{ color: 'var(--muted)', fontSize: 13, letterSpacing: '2px' }}>
          ← На главную
        </Link>

        <div className="fade-in" style={{ marginTop: 40, maxWidth: 800, margin: '40px auto 0' }}>
          <h1 style={{ fontSize: 30, marginBottom: 10, textAlign: 'center' }}>
            ❓ Частые вопросы
          </h1>
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 32, fontSize: 15 }}>
            Ответы на самые популярные вопросы о сервисе LUNA
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {FAQ_ITEMS.map((item, index) => (
              <div
                key={index}
                className="card"
                style={{
                  padding: '20px',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                  border: openIndex === index ? '1px solid var(--accent-2)' : '1px solid var(--border)',
                }}
                onClick={() => toggle(index)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                  <h3 style={{ fontSize: 17, margin: 0, color: 'var(--text)', fontWeight: 'bold' }}>
                    {item.question}
                  </h3>
                  <div
                    style={{
                      fontSize: 24,
                      color: 'var(--accent-2)',
                      transition: 'transform 0.3s',
                      transform: openIndex === index ? 'rotate(45deg)' : 'rotate(0)',
                      flexShrink: 0,
                    }}
                  >
                    +
                  </div>
                </div>
                {openIndex === index && (
                  <p
                    style={{
                      fontSize: 15,
                      lineHeight: 1.7,
                      color: 'var(--muted)',
                      marginTop: 16,
                      marginBottom: 0,
                    }}
                  >
                    {item.answer}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Блок поддержки */}
          <div
            className="card"
            style={{
              marginTop: 40,
              padding: '32px',
              textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(139, 92, 246, 0.1))',
              border: '1px solid rgba(212, 175, 55, 0.3)',
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>💬</div>
            <h2 style={{ fontSize: 22, marginBottom: 12, color: 'var(--accent-2)' }}>
              Не нашёл ответ?
            </h2>
            <p style={{ fontSize: 15, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.6 }}>
              Напиши нам — мы ответим в течение 24 часов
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
                📧 Написать на почту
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

          <p className="disclaimer" style={{ marginTop: 40, textAlign: 'center' }}>
            Сервис создан в развлекательных целях. Полученная информация не является предсказанием, медицинской или психологической рекомендацией.
          </p>
        </div>
      </main>
    </>
  );
}