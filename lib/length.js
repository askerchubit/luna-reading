/**
 * Утилиты для контроля длины и полноты ответа.
 */

export function countWords(text) {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Эвристика: если текст не заканчивается знаком завершения — вероятно, обрезан.
 */
export function isTextTruncated(text) {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length === 0) return false;
  
  // Если текст заканчивается на точку, восклицательный, вопросительный знак или многоточие — он завершен
  if (/[.!?…]$/.test(trimmed)) return false;
  
  // Во всех остальных случаях (запятая, тире, буква без точки и т.д.) считаем, что текст оборван
  return true;
}

export function formatWords(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k слов`;
  return `${n} слов`;
}