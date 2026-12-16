// lib/achievements.js
// База достижений и логика проверки

export const ACHIEVEMENTS = [
  {
    id: 'first_reading',
    icon: '🌱',
    title: 'Первый шаг',
    desc: 'Сделал первый расклад',
    check: (s) => s.totalReadings >= 1,
  },
  {
    id: 'explorer',
    icon: '🔍',
    title: 'Исследователь',
    desc: 'Попробовал 3 разные услуги',
    check: (s) => s.uniqueTypes >= 3,
  },
  {
    id: 'collector',
    icon: '📚',
    title: 'Коллекционер',
    desc: '5 раскладов в истории',
    check: (s) => s.totalReadings >= 5,
  },
  {
    id: 'master',
    icon: '🏆',
    title: 'Мастер LUNA',
    desc: '15 раскладов в истории',
    check: (s) => s.totalReadings >= 15,
  },
  {
    id: 'matrix',
    icon: '🧿',
    title: 'Мастер Матрицы',
    desc: 'Рассчитал Матрицу судьбы',
    check: (s) => s.types.includes('Матрица судьбы'),
  },
  {
    id: 'natal',
    icon: '🪐',
    title: 'Астролог',
    desc: 'Составил натальную карту',
    check: (s) => s.types.includes('Натальная карта'),
  },
  {
    id: 'love',
    icon: '💘',
    title: 'Романтик',
    desc: 'Прошёл тест про любовь',
    check: (s) => s.types.includes('Когда я встречу любовь'),
  },
  {
    id: 'tests',
    icon: '🎨',
    title: 'Тестировщик',
    desc: 'Прошёл вирусный тест',
    check: (s) => s.types.some(t => ['Цвет ауры', 'Тотемное животное', 'Ангел-хранитель'].includes(t)),
  },
  {
    id: 'lunar',
    icon: '🌙',
    title: 'Луноман',
    desc: 'Заглянул в лунный календарь',
    check: (s) => s.types.includes('Лунный календарь'),
  },
  {
    id: 'affirmation',
    icon: '✨',
    title: 'Позитив',
    desc: 'Получил аффирмацию дня',
    check: (s) => s.types.includes('Аффирмация дня'),
  },
  {
    id: 'compat',
    icon: '💕',
    title: 'Дипломат',
    desc: 'Проверил совместимость',
    check: (s) => s.types.some(t => ['Совместимость по именам', 'Совместимость'].includes(t)),
  },
  {
    id: 'sharer',
    icon: '📤',
    title: 'Шерер',
    desc: 'Скачал карточку для соцсетей',
    check: (s) => s.downloads >= 1,
  },
  {
    id: 'investor',
    icon: '💎',
    title: 'Инвестор',
    desc: 'Пополнил баланс кредитов',
    check: (s) => s.purchases >= 1,
  },
  {
    id: 'deep',
    icon: '🔮',
    title: 'Глубокий взгляд',
    desc: 'Потратил 5 кредитов на ИИ-разборы',
    check: (s) => s.spent >= 5,
  },
];

// Собираем статистику пользователя из localStorage
export function gatherStats() {
  if (typeof window === 'undefined') {
    return { totalReadings: 0, uniqueTypes: 0, types: [], downloads: 0, purchases: 0, spent: 0 };
  }
  const history = JSON.parse(localStorage.getItem('luna_history') || '[]');
  const types = [...new Set(history.map(h => h.type).filter(Boolean))];
  return {
    totalReadings: parseInt(localStorage.getItem('luna_total_readings') || '0', 10),
    uniqueTypes: types.length,
    types,
    downloads: parseInt(localStorage.getItem('luna_downloads') || '0', 10),
    purchases: parseInt(localStorage.getItem('luna_purchases') || '0', 10),
    spent: parseInt(localStorage.getItem('luna_spent') || '0', 10),
  };
}