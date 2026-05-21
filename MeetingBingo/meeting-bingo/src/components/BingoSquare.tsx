import type { BingoSquare as BingoSquareType } from '../types';
import { cn } from '../lib/utils';

interface Props {
  square: BingoSquareType;
  isWinning: boolean;
  onClick: (id: string) => void;
}

export default function BingoSquare({ square, isWinning, onClick }: Props) {
  return (
    <button
      onClick={() => !square.isFreeSpace && onClick(square.id)}
      disabled={square.isFreeSpace}
      className={cn(
        'aspect-square flex items-center justify-center p-1 text-center rounded-lg border-2 text-xs font-medium leading-tight transition-all select-none',
        square.isFreeSpace
          ? 'bg-amber-400 border-amber-500 text-white cursor-default'
          : isWinning
          ? 'bg-green-500 border-green-600 text-white ring-2 ring-green-300 ring-offset-1 scale-105'
          : square.isFilled
          ? 'bg-blue-500 border-blue-600 text-white'
          : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50 hover:border-gray-300 cursor-pointer',
      )}
    >
      {square.isFreeSpace ? (
        <span className="text-lg">⭐</span>
      ) : (
        <span className={cn(square.isFilled && 'line-through opacity-90')}>{square.word}</span>
      )}
    </button>
  );
}
