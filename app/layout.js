// app/layout.js
// Главный макет сайта с SEO, онбордингом, достижениями и формой отзыва

import './globals.css';
import Nav from '@/components/Nav';
import Onboarding from '@/components/Onboarding';
import AchievementToast from '@/components/AchievementToast';
import ReviewPrompt from '@/components/ReviewPrompt';

export const metadata = {
  title: 'LUNA — Твой личный эзотерический гид',
  description: 'Таро, натальная карта, матрица судьбы, гороскопы, совместимость и вирусные тесты. Узнай себя с новой стороны.',
  keywords: 'таро, гороскоп, натальная карта, матрица судьбы, совместимость, эзотерика, астрология, нумерология',
  authors: [{ name: 'LUNA' }],
  openGraph: {
    title: 'LUNA — Твой личный эзотерический гид',
    description: 'Таро, натальная карта, матрица судьбы, гороскопы, совместимость и вирусные тесты. Узнай себя с новой стороны.',
    type: 'website',
    locale: 'ru_RU',
    siteName: 'LUNA',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LUNA — Твой личный эзотерический гид',
    description: 'Таро, натальная карта, матрица судьбы, гороскопы, совместимость и вирусные тесты.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body style={{ margin: 0, padding: 0, background: '#0a0a14', color: '#fff', fontFamily: 'system-ui, sans-serif', minHeight: '100vh' }}>
        <Onboarding />
        <AchievementToast />
        <ReviewPrompt />
        <Nav />
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px' }}>
          {children}
        </div>
      </body>
    </html>
  );
}