import { describe, expect, it } from "vitest";

import { SAFE_SPACES } from "./constants";
import {
  applyMove,
  createInitialTokens,
  describeMove,
  getPossibleMoves,
  hasPlayerFinished
} from "./logic";

describe("Ludo logic", () => {
  it("allows pieces to enter play on a roll of six", () => {
    const tokens = createInitialTokens();
    const moves = getPossibleMoves(tokens, "red", 6);

    expect(moves).toHaveLength(4);
    moves.forEach((move) => {
      expect(move.type).toBe("enter");
      expect(move.to.kind).toBe("track");
    });
  });

  it("captures opponent tokens on an unsafe square", () => {
    const tokens = createInitialTokens();
    tokens.red[0] = { kind: "track", index: 10 };
    tokens.blue[0] = { kind: "track", index: 12 };
    expect(SAFE_SPACES.has(12)).toBe(false);

    const moves = getPossibleMoves(tokens, "red", 2);
    expect(moves).toHaveLength(1);
    const captureMove = moves[0];
    expect(captureMove.captures).toHaveLength(1);

    const nextState = applyMove(tokens, captureMove);
    expect(nextState.blue[0]).toEqual({ kind: "base" });
    expect(describeMove(captureMove)).toMatch(/Captures/);
  });

  it("does not capture on a safe square", () => {
    const tokens = createInitialTokens();
    tokens.red[0] = { kind: "track", index: 11 };
    tokens.yellow[0] = { kind: "track", index: 13 };
    expect(SAFE_SPACES.has(13)).toBe(true);

    const moves = getPossibleMoves(tokens, "red", 2);
    expect(moves).toHaveLength(1);
    const move = moves[0];
    expect(move.captures).toHaveLength(0);

    const nextState = applyMove(tokens, move);
    expect(nextState.yellow[0]).toEqual({ kind: "track", index: 13 });
  });

  it("advances tokens into the home path and finishes at the goal", () => {
    const tokens = createInitialTokens();
    tokens.red[0] = { kind: "track", index: 50 };

    const intoHome = getPossibleMoves(tokens, "red", 2);
    expect(intoHome).toHaveLength(1);
    expect(intoHome[0].type).toBe("home");
    expect(intoHome[0].to).toEqual({ kind: "home", index: 0 });

    const stateAfterHome = applyMove(tokens, intoHome[0]);
    expect(stateAfterHome.red[0]).toEqual({ kind: "home", index: 0 });

    const finishMoves = getPossibleMoves(stateAfterHome, "red", 5);
    expect(finishMoves).toHaveLength(1);
    expect(finishMoves[0].type).toBe("finish");

    const finalState = applyMove(stateAfterHome, finishMoves[0]);
    expect(finalState.red[0]).toEqual({ kind: "home", index: 5 });
    expect(hasPlayerFinished(finalState, "red")).toBe(false);

    finalState.red = finalState.red.map(() => ({ kind: "home", index: 5 }));
    expect(hasPlayerFinished(finalState, "red")).toBe(true);
  });
});
