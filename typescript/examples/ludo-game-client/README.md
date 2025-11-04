# Ludo Game Client

An interactive React client for playing a local game of **Ludo**. Roll a virtual die, move tokens around the board, capture opponents, and guide all four of your pieces home to win.

> This example lives under `typescript/examples`, and is designed to be launched locally with Vite.

## Features

- 🎲 Animated board built with SVG and React.
- 🔄 Turn-based state management with a reusable `useLudoGame` hook.
- 🛡️ Safe squares, capturing, and home stretch support.
- 🧮 Control panel with live token statistics per player.
- 📝 Action log recording rolls, captures, and finishes.
- ✅ Unit tests for the core game logic (Vitest).

## Getting started

1. **Install dependencies** (from the repo root):

   ```bash
   pnpm install
   ```

2. **Run the dev server**:

   ```bash
   pnpm --filter @coinbase/ludo-game-client dev
   ```

   Then open `http://localhost:5173`.

3. **Run tests**:

   ```bash
   pnpm --filter @coinbase/ludo-game-client test
   ```

## Gameplay overview

- Four players (Red, Blue, Yellow, Green) take turns in that order.
- Roll the die with the control panel. A `6` lets you enter a new token or move an existing one and grants an extra turn.
- Land on opponents to capture them (unless the square is safe). Captured tokens return to base.
- Safe squares include every coloured start tile and star markers; multiple colours can share a safe square without conflict.
- Tokens enter the coloured home path once they complete a full lap and must reach the centre exactly to finish.
- The first player to finish all four tokens wins.

### Simplifications

To keep the implementation approachable, the client applies a few streamlined rules:

- Blocking (two tokens of the same colour on one square preventing passage) is not enforced.
- Rolling three consecutive sixes does not forfeit a token; the player simply keeps rolling.
- The board is rendered as a radial layout rather than a strict replica of the classic cross-style board.

These rules can be extended inside `src/game/logic.ts` if you need stricter parity with a physical Ludo set.

## Project structure

```
src/
  App.tsx           # Shell combining board, controls, and log
  main.tsx          # Vite entry point
  styles.css        # Global styling (board + UI)
  components/       # Presentational components (Board, ControlPanel, GameLog)
  game/
    boardLayout.ts  # Coordinate helpers for placing pieces visually
    constants.ts    # Player metadata & rules
    formatters.ts   # Shared formatting helpers
    logic.ts        # Pure game rules + move generation
    logic.test.ts   # Vitest coverage for the core logic
  hooks/
    useLudoGame.ts  # React state container wrapping the logic helpers
```

## Next steps

- Add AI opponents or multiplayer networking.
- Animate token movement along the highlighted paths.
- Persist game state in local storage to continue after refresh.
- Integrate sound effects for rolls, captures, and victories.

Have fun building on top of the Ludo client!
