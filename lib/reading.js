import { MAJOR_ARCANA } from './tarot';

export function shuffle(deck) {
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function drawCards(n = 3) {
  const deck = shuffle(MAJOR_ARCANA);
  return deck.slice(0, n).map((card, i) => ({
    ...card,
    position: i,
    reversed: Math.random() < 0.35,
  }));
}
