// lib/storage.js
// Система хранения данных в браузере (localStorage) + достижения + отзывы

const STORAGE_KEYS = {
  CREDITS: 'luna_credits',
  HISTORY: 'luna_history',
  USER: 'luna_user',
  USER_NAME: 'luna_user_name',
  ONBOARDED: 'luna_onboarded',
  ACHIEVEMENTS: 'luna_achievements',
  TOTAL_READINGS: 'luna_total_readings',
  DOWNLOADS: 'luna_downloads',
  PURCHASES: 'luna_purchases',
  SPENT: 'luna_spent',
  REVIEWS: 'luna_reviews',
  AI_REQUESTS: 'luna_ai_requests', // Новое: счётчик ИИ-запросов
};

// === КРЕДИТЫ ===
export function getCredits() {
  if (typeof window === 'undefined') return 0;
  const credits = localStorage.getItem(STORAGE_KEYS.CREDITS);
  return credits ? parseInt(credits, 10) : 10;
}

export function setCredits(amount) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.CREDITS, amount.toString());
  window.dispatchEvent(new Event('creditsChanged'));
}

export function spendCredits(amount = 1) {
  const current = getCredits();
  if (current < amount) return false;
  setCredits(current - amount);
  const spent = parseInt(localStorage.getItem(STORAGE_KEYS.SPENT) || '0', 10) + amount;
  localStorage.setItem(STORAGE_KEYS.SPENT, spent.toString());
  checkAchievements();
  return true;
}

export function addCredits(amount) {
  const current = getCredits();
  setCredits(current + amount);
  const purchases = parseInt(localStorage.getItem(STORAGE_KEYS.PURCHASES) || '0', 10) + 1;
  localStorage.setItem(STORAGE_KEYS.PURCHASES, purchases.toString());
  checkAchievements();
  return current + amount;
}

// === ИСТОРИЯ ===
export function getHistory() {
  if (typeof window === 'undefined') return [];
  const history = localStorage.getItem(STORAGE_KEYS.HISTORY);
  return history ? JSON.parse(history) : [];
}

export function addToHistory(reading) {
  const history = getHistory();
  history.unshift({
    ...reading,
    id: Date.now(),
    date: new Date().toISOString(),
  });
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history.slice(0, 50)));
  const total = parseInt(localStorage.getItem(STORAGE_KEYS.TOTAL_READINGS) || '0', 10) + 1;
  localStorage.setItem(STORAGE_KEYS.TOTAL_READINGS, total.toString());
  checkAchievements();
}

export function clearHistory() {
  localStorage.removeItem(STORAGE_KEYS.HISTORY);
}

// === ИМЯ ПОЛЬЗОВАТЕЛЯ ===
export function getUserName() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(STORAGE_KEYS.USER_NAME) || '';
}

export function setUserName(name) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.USER_NAME, name.trim());
}

export function hasUserName() {
  return getUserName().length > 0;
}

// === ОНБОРДИНГ ===
export function hasSeenOnboarding() {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem(STORAGE_KEYS.ONBOARDED) === 'true';
}

export function markOnboardingSeen() {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
}

// === ДОСТИЖЕНИЯ ===
export function getAchievements() {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
  return data ? JSON.parse(data) : [];
}

export function hasAchievement(id) {
  return getAchievements().includes(id);
}

export function unlockAchievement(id) {
  const list = getAchievements();
  if (list.includes(id)) return false;
  list.push(id);
  localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(list));
  return true;
}

export function checkAchievements(options = {}) {
  if (typeof window === 'undefined') return;
  const { ACHIEVEMENTS, gatherStats } = require('./achievements');
  const stats = gatherStats();
  const unlocked = [];
  ACHIEVEMENTS.forEach((a) => {
    if (!hasAchievement(a.id) && a.check(stats)) {
      unlockAchievement(a.id);
      unlocked.push(a);
    }
  });
  if (unlocked.length > 0 && !options.silent) {
    unlocked.forEach((a, i) => {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('achievementUnlocked', { detail: a }));
      }, i * 600);
    });
  }
}

export function incrementDownloads() {
  if (typeof window === 'undefined') return;
  const n = parseInt(localStorage.getItem(STORAGE_KEYS.DOWNLOADS) || '0', 10) + 1;
  localStorage.setItem(STORAGE_KEYS.DOWNLOADS, n.toString());
  checkAchievements();
}

// === ОТЗЫВЫ ===
export function getReviews() {
  if (typeof window === 'undefined') return [];
  const reviews = localStorage.getItem(STORAGE_KEYS.REVIEWS);
  return reviews ? JSON.parse(reviews) : [];
}

export function addReview(review) {
  const reviews = getReviews();
  reviews.unshift({
    ...review,
    id: Date.now(),
    date: new Date().toISOString(),
  });
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews.slice(0, 100)));
}

export function getAverageRating() {
  const reviews = getReviews();
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return (sum / reviews.length).toFixed(1);
}

export function getUserReview(serviceType) {
  const userName = getUserName();
  const reviews = getReviews();
  return reviews.find(r => r.serviceType === serviceType && r.userName === userName);
}

// === СЧЁТЧИК ИИ-ЗАПРОСОВ (НОВОЕ) ===
export function incrementAIRequests() {
  if (typeof window === 'undefined') return false;
  const count = parseInt(localStorage.getItem(STORAGE_KEYS.AI_REQUESTS) || '0', 10) + 1;
  localStorage.setItem(STORAGE_KEYS.AI_REQUESTS, count.toString());
  // Показываем форму каждые 5 запросов
  return count % 5 === 0;
}

export function resetAIRequestsCounter() {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.AI_REQUESTS, '0');
}

// === ДАННЫЕ ПОЛЬЗОВАТЕЛЯ ===
export function getUserData() {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem(STORAGE_KEYS.USER);
  return user ? JSON.parse(user) : null;
}

export function setUserData(data) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data));
}

// === СБРОС ===
export function resetAll() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}
// Функция склонения слова "звезда" для чисел
export function getStarWord(count) {
  const lastTwo = count % 100;
  const lastOne = count % 10;
  
  if (lastTwo >= 11 && lastTwo <= 19) return 'звёзд';
  if (lastOne === 1) return 'звезда';
  if (lastOne >= 2 && lastOne <= 4) return 'звезды';
  return 'звёзд';
}
