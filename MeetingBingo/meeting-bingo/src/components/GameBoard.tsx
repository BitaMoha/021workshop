import { useState, useRef, useCallback, useEffect } from 'react';
import type { BingoCard as BingoCardType, CategoryId, WinningLine } from '../types';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { detectWords } from '../lib/wordDetector';
import { checkForBingo, countFilled } from '../lib/bingoChecker';
import { getCategoryById } from '../data/categories';
import BingoCard from './BingoCard';
import TranscriptPanel from './TranscriptPanel';
import GameControls from './GameControls';

interface Props {
  initialCard: BingoCardType;
  category: CategoryId;
  onWin: (winningLine: WinningLine, winningWord: string, filledCount: number, buzzwordsDetected: number) => void;
  onNewCard: () => void;
  onBack: () => void;
}

export default function GameBoard({ initialCard, category, onWin, onNewCard, onBack }: Props) {
  const [card, setCard] = useState<BingoCardType>(initialCard);
  const [winningLine, setWinningLine] = useState<WinningLine | null>(null);
  const [detectedWords, setDetectedWords] = useState<string[]>([]);

  const alreadyFilled = useRef(new Set<string>());
  const wonRef = useRef(false);
  const detectedCountRef = useRef(0);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  const { isSupported, isListening, transcript, interimTranscript, startListening, stopListening, resetTranscript } =
    useSpeechRecognition();

  const handleSquareClick = useCallback((id: string) => {
    setCard((prev) => ({
      ...prev,
      squares: prev.squares.map((row) =>
        row.map((sq) =>
          sq.id === id
            ? { ...sq, isFilled: !sq.isFilled, isAutoFilled: false, filledAt: sq.isFilled ? null : Date.now() }
            : sq,
        ),
      ),
    }));
  }, []);

  // Stable callback — deps are all refs or stable setters
  const handleSpeechResult = useCallback((finalTranscript: string) => {
    const detected = detectWords(finalTranscript, initialCard.words, alreadyFilled.current);
    if (detected.length === 0) return;

    detected.forEach((w) => alreadyFilled.current.add(w));
    detectedCountRef.current += detected.length;
    setDetectedWords((prev) => [...prev, ...detected].slice(-5));

    setCard((prev) => {
      let updated = prev;
      for (const word of detected) {
        const sq = updated.squares
          .flat()
          .find((s) => !s.isFreeSpace && s.word.toLowerCase() === word.toLowerCase());
        if (sq && !sq.isFilled) {
          updated = {
            ...updated,
            squares: updated.squares.map((row) =>
              row.map((s) =>
                s.id === sq.id ? { ...s, isFilled: true, isAutoFilled: true, filledAt: Date.now() } : s,
              ),
            ),
          };
        }
      }
      return updated;
    });
  }, []); // initialCard.words never changes; all other deps are refs/stable setters

  // Bingo check after every card change
  useEffect(() => {
    if (wonRef.current) return;
    const winning = checkForBingo(card);
    if (!winning) return;

    wonRef.current = true;
    stopListening();

    const winningSq = winning.squares
      .map((id) => card.squares.flat().find((s) => s.id === id)!)
      .filter((s) => !s.isFreeSpace)
      .sort((a, b) => (b.filledAt ?? 0) - (a.filledAt ?? 0))[0];

    setWinningLine(winning);
    const filled = countFilled(card);
    const detected = detectedCountRef.current;

    setTimeout(() => {
      onWinRef.current(winning, winningSq?.word ?? '', filled, detected);
    }, 1200);
  }, [card, stopListening]);

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening(handleSpeechResult);
    }
  };

  const categoryName = getCategoryById(category)?.name ?? '';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <button onClick={onBack} className="text-gray-500 hover:text-gray-800 text-sm font-medium">
          ← Back
        </button>
        <div className="text-center">
          <div className="text-sm font-bold text-gray-900">Meeting Bingo</div>
          <div className="text-xs text-gray-400">{categoryName}</div>
        </div>
        <span className="text-xs text-gray-400">🔒 Private</span>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-6 gap-4">
        <BingoCard card={card} winningLine={winningLine} onSquareClick={handleSquareClick} />
        <TranscriptPanel
          isListening={isListening}
          isSupported={isSupported}
          transcript={transcript}
          interimTranscript={interimTranscript}
          detectedWords={detectedWords}
        />
        <GameControls
          isListening={isListening}
          isSupported={isSupported}
          onToggleListening={handleToggleListening}
          onNewCard={onNewCard}
        />
      </main>
    </div>
  );
}
