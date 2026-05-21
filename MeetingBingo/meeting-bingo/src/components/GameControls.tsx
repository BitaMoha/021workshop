interface Props {
  isListening: boolean;
  isSupported: boolean;
  onToggleListening: () => void;
  onNewCard: () => void;
}

export default function GameControls({ isListening, isSupported, onToggleListening, onNewCard }: Props) {
  return (
    <div className="w-full max-w-sm flex gap-3">
      {isSupported && (
        <button
          onClick={onToggleListening}
          className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-colors ${
            isListening
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isListening ? '⏹ Stop Listening' : '🎤 Start Listening'}
        </button>
      )}
      <button
        onClick={onNewCard}
        className="flex-1 py-3 rounded-xl font-semibold text-sm border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 transition-colors"
      >
        🔀 New Card
      </button>
    </div>
  );
}
