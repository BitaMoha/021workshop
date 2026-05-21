import type { BingoCard as BingoCardType, WinningLine } from '../types';
import BingoSquare from './BingoSquare';

interface Props {
  card: BingoCardType;
  winningLine: WinningLine | null;
  onSquareClick: (id: string) => void;
}

export default function BingoCard({ card, winningLine, onSquareClick }: Props) {
  const winningIds = new Set(winningLine?.squares ?? []);

  return (
    <div className="w-full max-w-sm">
      <div className="grid grid-cols-5 gap-1.5">
        {card.squares.flat().map((square) => (
          <BingoSquare
            key={square.id}
            square={square}
            isWinning={winningIds.has(square.id)}
            onClick={onSquareClick}
          />
        ))}
      </div>
    </div>
  );
}
