// lib/share.js
// Утилиты для генерации и скачивания PNG-карточек
import { toPng } from 'html-to-image';
import { incrementDownloads } from '@/lib/storage';

export async function downloadAsPng(node, filename = 'luna-card.png') {
  if (!node) return false;
  try {
    const dataUrl = await toPng(node, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#0a0a14',
    });
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
    // Засчитываем скачивание для достижения
    incrementDownloads();
    return true;
  } catch (err) {
    console.error('Ошибка генерации PNG:', err);
    return false;
  }
}

export function getShareFilename(type, title) {
  const cleanTitle = title.replace(/\s+/g, '-').toLowerCase();
  const cleanType = type.replace(/\s+/g, '-').toLowerCase();
  return `luna-${cleanType}-${cleanTitle}.png`;
}