export type PlayerId = "red" | "blue" | "yellow" | "green";

export interface PlayerConfig {
  id: PlayerId;
  name: string;
  color: string;
  accent: string;
  startIndex: number;
  homeEntryIndex: number;
  angle: number;
}

export type TokenLocation =
  | { kind: "base" }
  | { kind: "track"; index: number }
  | { kind: "home"; index: number };

export type PlayerTokens = TokenLocation[];

export type GameTokens = Record<PlayerId, PlayerTokens>;

export interface CaptureSummary {
  playerId: PlayerId;
  tokenIndices: number[];
}

export type MoveType = "enter" | "advance" | "home" | "finish";

export interface MoveOption {
  playerId: PlayerId;
  tokenIndex: number;
  from: TokenLocation;
  to: TokenLocation;
  diceValue: number;
  type: MoveType;
  path: number[];
  captures: CaptureSummary[];
}

export type GameStatus = "active" | "won";
