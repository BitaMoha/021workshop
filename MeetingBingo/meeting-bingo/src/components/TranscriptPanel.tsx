interface Props {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  interimTranscript: string;
  detectedWords: string[];
}

export default function TranscriptPanel({
  isListening,
  isSupported,
  transcript,
  interimTranscript,
  detectedWords,
}: Props) {
  if (!isSupported) {
    return (
      <div className="w-full max-w-sm bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
        <p className="text-sm text-amber-800 font-medium">Speech recognition not supported</p>
        <p className="text-xs text-amber-600 mt-1">Use Chrome for auto-detection. Tap squares manually!</p>
      </div>
    );
  }

  const displayText = transcript.slice(-100);

  return (
    <div className="w-full max-w-sm bg-white border border-gray-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full flex-shrink-0 ${isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-300'}`}
        />
        <span className="text-xs font-medium text-gray-600">
          {isListening ? 'Listening…' : 'Microphone off'}
        </span>
      </div>

      {(displayText || interimTranscript) && (
        <p className="text-xs text-gray-500 leading-relaxed">
          {displayText}
          {interimTranscript && <em className="text-gray-400"> {interimTranscript}</em>}
        </p>
      )}

      {detectedWords.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {detectedWords.map((word, i) => (
            <span
              key={i}
              className="text-xs bg-blue-100 text-blue-700 rounded-full px-2 py-0.5 font-medium"
            >
              ✨ {word}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
