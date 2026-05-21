import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import type { CategoryId, WinningLine } from '../types';
import { getCategoryById } from '../data/categories';

interface WinData {
  winningLine: WinningLine;
  winningWord: string;
  filledCount: number;
  buzzwordsDetected: number;
  startedAt: number;
  completedAt: number;
  category: CategoryId;
}

interface Props {
  winData: WinData;
  onPlayAgain: () => void;
  onHome: () => void;
}

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
}

export default function WinScreen({ winData, onPlayAgain, onHome }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
  }, []);

  const elapsed = winData.completedAt - winData.startedAt;
  const categoryName = getCategoryById(winData.category)?.name ?? '';

  const shareText = `🎉 BINGO! I won Meeting Bingo (${categoryName}) in ${formatTime(elapsed)} with ${winData.buzzwordsDetected} buzzwords detected!`;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Meeting Bingo', text: shareText });
      } else {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // cancelled or unsupported
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-6">
        <div className="space-y-2">
          <div className="text-6xl">🎉</div>
          <h1 className="text-3xl font-bold text-gray-900">BINGO!</h1>
          <p className="text-gray-600">
            {winData.winningWord ? `"${winData.winningWord}" sealed the deal` : 'You won!'}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">{formatTime(elapsed)}</div>
              <div className="text-xs text-gray-500 mt-0.5">Time to win</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{winData.buzzwordsDetected}</div>
              <div className="text-xs text-gray-500 mt-0.5">Buzzwords</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{winData.filledCount}</div>
              <div className="text-xs text-gray-500 mt-0.5">Squares filled</div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleShare}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {copied ? '✅ Copied!' : '📤 Share Result'}
          </button>
          <button
            onClick={onPlayAgain}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            Play Again
          </button>
          <button
            onClick={onHome}
            className="w-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-xl transition-colors"
          >
            Home
          </button>
        </div>
      </div>
    </div>
  );
}
