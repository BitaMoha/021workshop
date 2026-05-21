import type { BingoCard, WinningLine } from '../types';

export function checkForBingo(card: BingoCard): WinningLine | null {
  const s = card.squares;

  // rows
  for (let r = 0; r < 5; r++) {
    if (s[r].every((sq) => sq.isFilled)) {
      return { type: 'row', index: r, squares: s[r].map((sq) => sq.id) };
    }
  }

  // columns
  for (let c = 0; c < 5; c++) {
    const col = s.map((row) => row[c]);
    if (col.every((sq) => sq.isFilled)) {
      return { type: 'column', index: c, squares: col.map((sq) => sq.id) };
    }
  }

  // top-left → bottom-right diagonal
  const diag1 = [s[0][0], s[1][1], s[2][2], s[3][3], s[4][4]];
  if (diag1.every((sq) => sq.isFilled)) {
    return { type: 'diagonal', index: 0, squares: diag1.map((sq) => sq.id) };
  }

  // top-right → bottom-left diagonal
  const diag2 = [s[0][4], s[1][3], s[2][2], s[3][1], s[4][0]];
  if (diag2.every((sq) => sq.isFilled)) {
    return { type: 'diagonal', index: 1, squares: diag2.map((sq) => sq.id) };
  }

  return null;
}

export function countFilled(card: BingoCard): number {
  return card.squares.flat().filter((sq) => sq.isFilled).length;
}
