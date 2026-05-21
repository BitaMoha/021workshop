import { useState } from 'react';
import type { CategoryId, BingoCard, WinningLine } from './types';
import { generateCard } from './lib/cardGenerator';
import LandingPage from './components/LandingPage';
import CategorySelect from './components/CategorySelect';
import GameBoard from './components/GameBoard';
import WinScreen from './components/WinScreen';

type Screen = 'landing' | 'category' | 'game' | 'win';

interface WinData {
  winningLine: WinningLine;
  winningWord: string;
  filledCount: number;
  buzzwordsDetected: number;
  startedAt: number;
  completedAt: number;
  category: CategoryId;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [card, setCard] = useState<BingoCard | null>(null);
  const [cardKey, setCardKey] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [winData, setWinData] = useState<WinData | null>(null);

  const handleCategorySelect = (id: CategoryId) => {
    setCategory(id);
    setCard(generateCard(id));
    setStartedAt(Date.now());
    setCardKey((k) => k + 1);
    setScreen('game');
  };

  const handleWin = (
    winningLine: WinningLine,
    winningWord: string,
    filledCount: number,
    buzzwordsDetected: number,
  ) => {
    setWinData({
      winningLine,
      winningWord,
      filledCount,
      buzzwordsDetected,
      startedAt: startedAt!,
      completedAt: Date.now(),
      category: category!,
    });
    setScreen('win');
  };

  const handleNewCard = () => {
    setCard(generateCard(category!));
    setStartedAt(Date.now());
    setCardKey((k) => k + 1);
  };

  const handlePlayAgain = () => {
    setWinData(null);
    setScreen('category');
  };

  const handleHome = () => {
    setWinData(null);
    setCategory(null);
    setCard(null);
    setScreen('landing');
  };

  if (screen === 'landing') {
    return <LandingPage onStart={() => setScreen('category')} />;
  }

  if (screen === 'category') {
    return <CategorySelect onSelect={handleCategorySelect} onBack={() => setScreen('landing')} />;
  }

  if (screen === 'game' && card && category) {
    return (
      <GameBoard
        key={cardKey}
        initialCard={card}
        category={category}
        onWin={handleWin}
        onNewCard={handleNewCard}
        onBack={() => setScreen('category')}
      />
    );
  }

  if (screen === 'win' && winData) {
    return <WinScreen winData={winData} onPlayAgain={handlePlayAgain} onHome={handleHome} />;
  }

  return null;
}
