interface Props {
  onStart: () => void;
}

export default function LandingPage({ onStart }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-3">
          <div className="text-6xl">🎯</div>
          <h1 className="text-4xl font-bold text-gray-900">Meeting Bingo</h1>
          <p className="text-xl text-gray-600">Turn meetings into a game</p>
          <p className="text-sm text-gray-500">Auto-fills squares as buzzwords are spoken</p>
        </div>

        <button
          onClick={onStart}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-xl text-lg transition-colors shadow-md"
        >
          Start Game
        </button>

        <p className="text-xs text-gray-400">🔒 Audio never leaves your device</p>
        <p className="text-xs text-gray-400">Browser extensions may still have microphone access.</p>
      </div>
    </div>
  );
}
