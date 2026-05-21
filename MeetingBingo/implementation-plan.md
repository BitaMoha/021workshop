# Meeting Bingo — Implementation Plan

## Context

Building a browser-based buzzword bingo game that auto-fills squares via live speech recognition (Web Speech API). Fully client-side, zero backend, deployable to Vercel for free. Target: functional MVP in ~90 minutes. Source docs: PRD, UXR, and Architecture doc all live in this directory.

---

## Stack

| Tool | Choice |
|------|--------|
| Framework | React 18 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v3 |
| Speech | Web Speech API (browser-native, free) |
| State | React useState + Context |
| Animation | canvas-confetti |
| Deploy | Vercel (free tier) |

---

## Phase 1 — Scaffold (10 min)

```bash
npm create vite@latest meeting-bingo -- --template react-ts
cd meeting-bingo
npm install canvas-confetti
npm install -D tailwindcss postcss autoprefixer @types/canvas-confetti
npx tailwindcss init -p
```

Configure `tailwind.config.js` to scan `./src/**/*.{ts,tsx}` and `./index.html`.  
Add Tailwind directives to `src/index.css`.

---

## Phase 2 — Types & Data (5 min)

**`src/types/index.ts`** — define:
- `CategoryId = 'agile' | 'corporate' | 'tech'`
- `BingoSquare` — id, word, isFilled, isAutoFilled, isFreeSpace, filledAt, row, col
- `BingoCard` — squares (5×5 grid), words (flat list for detection)
- `GameStatus = 'idle' | 'setup' | 'playing' | 'won'`
- `GameState` — status, category, card, isListening, startedAt, completedAt, winningLine, winningWord, filledCount
- `WinningLine` — type (row/column/diagonal), index, squares (string[])
- `SpeechRecognitionState` — isSupported, isListening, transcript, interimTranscript, error

**`src/data/categories.ts`** — three Category objects, each with 45+ words:
- `agile`: sprint, backlog, standup, velocity, blocker, story points, epic, user story, scrum master...
- `corporate`: synergy, leverage, circle back, take offline, bandwidth, low-hanging fruit, move the needle...
- `tech`: API, cloud, microservices, serverless, CI/CD, kubernetes, docker, DevOps, SLA...

---

## Phase 3 — Core Logic (10 min)

**`src/lib/cardGenerator.ts`**
- `shuffle<T>(array)` — Fisher-Yates
- `generateCard(categoryId)` — picks 24 words, builds 5×5 grid, sets center as FREE (pre-filled)

**`src/lib/bingoChecker.ts`**
- `checkForBingo(card)` — checks 5 rows, 5 columns, 2 diagonals; returns first `WinningLine` or null
- `countFilled(card)` — returns count of filled squares

**`src/lib/wordDetector.ts`**
- `normalizeText(text)` — lowercase, normalize quotes
- `detectWords(transcript, cardWords, alreadyFilled)` — word-boundary regex for single words, substring match for multi-word phrases
- `WORD_ALIASES` — map for abbreviations: CI/CD, MVP, ROI, API, DevOps

**`src/lib/utils.ts`**
- `cn(...classes)` — simple classname joiner

---

## Phase 4 — Speech Hook (10 min)

**`src/hooks/useSpeechRecognition.ts`**
- Wraps `window.SpeechRecognition || window.webkitSpeechRecognition`
- Config: `continuous: true`, `interimResults: true`, `lang: 'en-US'`
- `onend` auto-restarts if `isListening` is still true (prevents Chrome's ~60s timeout)
- Returns: `{ isSupported, isListening, transcript, interimTranscript, error, startListening, stopListening, resetTranscript }`
- `startListening` accepts optional `onResult(finalTranscript)` callback for word detection

---

## Phase 5 — Components (35 min)

### Screen flow
`LandingPage` → `CategorySelect` → `GameBoard` → `WinScreen`

### `src/App.tsx`
- Owns `screen` state (`landing | category | game | win`) and `GameState`
- `handleCategorySelect(categoryId)` — calls `generateCard`, transitions to game screen
- `handleWin(winningLine, winningWord)` — records `completedAt`, transitions to win screen
- `handlePlayAgain` / `handleBackToHome` reset state

### `src/components/LandingPage.tsx`
- App name, tagline ("Turn meetings into a game"), "Start Game" CTA
- Privacy note: "🔒 Audio never leaves your device"

### `src/components/CategorySelect.tsx`
- Three category cards with icon, name, description
- Click to select and immediately start game

### `src/components/GameBoard.tsx`
- Wires `useSpeechRecognition` → `detectWordsWithAliases` → fills matching squares → calls `checkForBingo`
- Maintains `alreadyFilled: Set<string>` to prevent double-detection
- Contains `BingoCard`, `TranscriptPanel`, `GameControls`
- Calls `onWin(winningLine, winningWord)` when bingo detected

### `src/components/BingoCard.tsx`
- Renders 5×5 grid of `BingoSquare` components
- Derives `winningSquareIds: Set<string>` from `winningLine` prop for highlight styling

### `src/components/BingoSquare.tsx`
Styles by state:
- Default: white bg, gray border
- Filled: blue-500, strikethrough text
- Free space: amber, star icon, non-clickable
- Winning: green-500 + ring-2

### `src/components/TranscriptPanel.tsx`
- Red pulsing dot indicator when listening
- Last ~100 chars of final transcript + italic interim text
- Badge row showing last 5 detected words (e.g. "✨ synergy")

### `src/components/GameControls.tsx`
- Start/Stop Listening toggle button (red when active)
- New Card button (resets game with same category)

### `src/components/WinScreen.tsx`
- Fires `canvas-confetti` on mount
- Stats: time to win, buzzwords detected, squares filled
- Share button — tries `navigator.share`, falls back to clipboard copy
- "Play Again" and "Home" buttons

---

## Phase 6 — Deploy (5 min)

```bash
npm run build
npx vercel --prod
```

Or push to GitHub and connect to Vercel dashboard for auto-deploys on every commit.

---

## Verification Checklist

- [ ] Card generates with exactly 24 unique words + FREE center
- [ ] Manual click fills/unfills a square
- [ ] Filling 5 in a row triggers WinScreen + confetti
- [ ] "Start Listening" requests mic permission and shows red indicator
- [ ] Speaking a card word auto-fills it within ~500ms
- [ ] Same word isn't double-detected
- [ ] Recognition auto-restarts after Chrome's 60s timeout
- [ ] Firefox shows graceful "not supported" fallback (manual mode still works)
- [ ] Share button copies result text to clipboard

---

## Key Constraints

- **Privacy**: Audio never leaves the browser — call this out explicitly in the UI
- **Manual fallback**: Clicking squares must always work regardless of speech state
- **Silent celebration**: Confetti only, no sound (users are in live meetings)
- **Speed**: Card generation must be instant (pure in-memory Fisher-Yates shuffle)
