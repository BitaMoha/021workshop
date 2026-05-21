# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a workshop repository. The primary project being built is **Meeting Bingo** — a fully client-side, browser-based buzzword bingo game that auto-fills squares via live speech recognition (Web Speech API). Zero backend, deployable to Vercel for free.

Design documents live in `MeetingBingo/`:
- `meeting-bingo-prd.md` — product requirements
- `meeting-bingo-uxr.md` — UX research
- `meeting-bingo-architecture.md` — technical architecture
- `implementation-plan.md` — phased build plan (start here)

## Stack

- **Framework**: React 18 + TypeScript
- **Build**: Vite
- **Styling**: Tailwind CSS v3
- **Speech**: Web Speech API (browser-native, no keys)
- **State**: React `useState` + Context (no Redux/Zustand)
- **Animation**: `canvas-confetti`
- **Deploy**: Vercel free tier

## Common Commands

```bash
# Scaffold (run once, from MeetingBingo/)
npm create vite@latest meeting-bingo -- --template react-ts
cd meeting-bingo
npm install canvas-confetti
npm install -D tailwindcss postcss autoprefixer @types/canvas-confetti
npx tailwindcss init -p

# Dev
npm run dev

# Build
npm run build

# Deploy
npx vercel --prod
```

## Architecture

The app is entirely client-side — no server, no API keys, no database.

**Screen flow**: `LandingPage` → `CategorySelect` → `GameBoard` → `WinScreen`

**State ownership**: `App.tsx` owns top-level `screen` state and `GameState`. `GameBoard` owns the speech recognition lifecycle.

**Key modules** (all under `src/`):
- `hooks/useSpeechRecognition.ts` — wraps Web Speech API; auto-restarts on Chrome's ~60s timeout
- `lib/cardGenerator.ts` — Fisher-Yates shuffle, builds 5×5 grid with FREE center
- `lib/bingoChecker.ts` — checks 5 rows, 5 cols, 2 diagonals
- `lib/wordDetector.ts` — regex word-boundary matching + `WORD_ALIASES` map (CI/CD, MVP, etc.)

**Speech → bingo flow**: `useSpeechRecognition` fires `onResult(finalTranscript)` → `detectWords` checks transcript against card words → matched squares filled → `checkForBingo` called → `onWin` triggered if bingo found.

## Key Constraints

- **Privacy**: Audio never leaves the browser — the UI must say so explicitly ("🔒 Audio never leaves your device")
- **Manual fallback**: Clicking squares must always work regardless of speech recognition state
- **Silent celebration**: Confetti only, no audio (users are in live meetings)
- **Firefox**: Web Speech API unsupported — show graceful fallback, manual mode still works
- **No double-detection**: `alreadyFilled: Set<string>` in `GameBoard` prevents the same word triggering twice
