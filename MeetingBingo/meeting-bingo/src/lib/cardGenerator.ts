import type { BingoCard, BingoSquare, CategoryId } from '../types';
import { getCategoryById } from '../data/categories';

function shuffle<T>(array: T[]): T[] {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateCard(categoryId: CategoryId): BingoCard {
  const category = getCategoryById(categoryId);
  if (!category) throw new Error(`Unknown category: ${categoryId}`);

  const picked = shuffle(category.words).slice(0, 24);
  const squares: BingoSquare[][] = [];

  for (let row = 0; row < 5; row++) {
    squares[row] = [];
    for (let col = 0; col < 5; col++) {
      const isFreeSpace = row === 2 && col === 2;
      const wordIndex = row * 5 + col;
      // FREE center uses index 12 slot — adjust for the gap
      const pickedIndex = wordIndex < 12 ? wordIndex : wordIndex - 1;

      squares[row][col] = {
        id: `${row}-${col}`,
        word: isFreeSpace ? 'FREE' : picked[pickedIndex],
        isFilled: isFreeSpace,
        isAutoFilled: false,
        isFreeSpace,
        filledAt: isFreeSpace ? Date.now() : null,
        row,
        col,
      };
    }
  }

  return {
    squares,
    words: picked,
  };
}
