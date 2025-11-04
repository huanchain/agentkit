import { BASE_LOCATION, HOME_PATH_LENGTH, PLAYER_CONFIG_MAP, PLAYER_ORDER, SAFE_SPACES, TOKENS_PER_PLAYER, TRACK_LENGTH } from "./constants";
import type { CaptureSummary, GameTokens, MoveOption, MoveType, PlayerId, PlayerTokens, TokenLocation } from "./types";

const cloneToken = (token: TokenLocation): TokenLocation => {
  switch (token.kind) {
    case "base":
      return { kind: "base" };
    case "track":
      return { kind: "track", index: token.index };
    case "home":
      return { kind: "home", index: token.index };
    default:
      return token;
  }
};

const cloneTokens = (tokens: GameTokens): GameTokens =>
  PLAYER_ORDER.reduce((acc, playerId) => {
    acc[playerId] = tokens[playerId].map(cloneToken);
    return acc;
  }, {} as GameTokens);

export const createInitialTokens = (): GameTokens =>
  PLAYER_ORDER.reduce((acc, playerId) => {
    acc[playerId] = Array.from({ length: TOKENS_PER_PLAYER }, () => ({ ...BASE_LOCATION }));
    return acc;
  }, {} as GameTokens);

const trackDistance = (from: number, to: number): number => (to - from + TRACK_LENGTH) % TRACK_LENGTH;

const buildTrackPath = (start: number, steps: number): number[] =>
  Array.from({ length: steps }, (_, step) => (start + step + 1) % TRACK_LENGTH);

const getCapturesAtIndex = (
  tokens: GameTokens,
  playerId: PlayerId,
  index: number
): CaptureSummary[] => {
  if (SAFE_SPACES.has(index)) {
    return [];
  }

  const result = new Map<PlayerId, number[]>();

  for (const opponentId of PLAYER_ORDER) {
    if (opponentId === playerId) continue;
    tokens[opponentId].forEach((token, tokenIndex) => {
      if (token.kind === "track" && token.index === index) {
        const list = result.get(opponentId) ?? [];
        list.push(tokenIndex);
        result.set(opponentId, list);
      }
    });
  }

  return Array.from(result.entries()).map(([opponentId, tokenIndices]) => ({
    playerId: opponentId,
    tokenIndices
  }));
};

interface TrackMoveResult {
  target: TokenLocation;
  type: MoveType;
  path: number[];
  captures: CaptureSummary[];
}

const computeTrackMove = (
  tokens: GameTokens,
  playerId: PlayerId,
  currentIndex: number,
  diceValue: number
): TrackMoveResult | null => {
  const config = PLAYER_CONFIG_MAP[playerId];
  const distanceToHomeEntry = trackDistance(currentIndex, config.homeEntryIndex);

  if (diceValue <= distanceToHomeEntry) {
    const targetIndex = (currentIndex + diceValue) % TRACK_LENGTH;
    return {
      target: { kind: "track", index: targetIndex },
      type: "advance",
      path: buildTrackPath(currentIndex, diceValue),
      captures: getCapturesAtIndex(tokens, playerId, targetIndex)
    };
  }

  const remaining = diceValue - distanceToHomeEntry - 1;

  if (remaining < 0) {
    return null;
  }

  if (remaining < HOME_PATH_LENGTH - 1) {
    return {
      target: { kind: "home", index: remaining },
      type: "home",
      path: buildTrackPath(currentIndex, distanceToHomeEntry),
      captures: []
    };
  }

  if (remaining === HOME_PATH_LENGTH - 1) {
    return {
      target: { kind: "home", index: HOME_PATH_LENGTH - 1 },
      type: "finish",
      path: buildTrackPath(currentIndex, distanceToHomeEntry),
      captures: []
    };
  }

  return null;
};

export const getPossibleMoves = (
  tokens: GameTokens,
  playerId: PlayerId,
  diceValue: number
): MoveOption[] => {
  const playerTokens: PlayerTokens = tokens[playerId];
  const config = PLAYER_CONFIG_MAP[playerId];
  const moves: MoveOption[] = [];

  playerTokens.forEach((token, tokenIndex) => {
    switch (token.kind) {
      case "base":
        if (diceValue === 6) {
          const target = { kind: "track" as const, index: config.startIndex };
          moves.push({
            playerId,
            tokenIndex,
            from: token,
            to: target,
            diceValue,
            type: "enter",
            path: [config.startIndex],
            captures: getCapturesAtIndex(tokens, playerId, config.startIndex)
          });
        }
        break;
      case "track": {
        const result = computeTrackMove(tokens, playerId, token.index, diceValue);
        if (result) {
          moves.push({
            playerId,
            tokenIndex,
            from: token,
            to: result.target,
            diceValue,
            type: result.type,
            path: result.path,
            captures: result.captures
          });
        }
        break;
      }
      case "home": {
        if (token.index >= HOME_PATH_LENGTH - 1) {
          return;
        }

        const targetIndex = token.index + diceValue;

        if (targetIndex < HOME_PATH_LENGTH - 1) {
          moves.push({
            playerId,
            tokenIndex,
            from: token,
            to: { kind: "home", index: targetIndex },
            diceValue,
            type: "home",
            path: [],
            captures: []
          });
        } else if (targetIndex === HOME_PATH_LENGTH - 1) {
          moves.push({
            playerId,
            tokenIndex,
            from: token,
            to: { kind: "home", index: targetIndex },
            diceValue,
            type: "finish",
            path: [],
            captures: []
          });
        }
        break;
      }
      default:
        break;
    }
  });

  return moves;
};

export const applyMove = (tokens: GameTokens, move: MoveOption): GameTokens => {
  const nextTokens = cloneTokens(tokens);

  nextTokens[move.playerId][move.tokenIndex] = cloneToken(move.to);

  for (const capture of move.captures) {
    capture.tokenIndices.forEach((tokenIndex) => {
      nextTokens[capture.playerId][tokenIndex] = { kind: "base" };
    });
  }

  return nextTokens;
};

const plural = (value: number, singular: string, pluralForm?: string) =>
  `${value} ${value === 1 ? singular : pluralForm ?? `${singular}s`}`;

const formatCaptureText = (captures: CaptureSummary[]): string | null => {
  if (captures.length === 0) {
    return null;
  }

  const parts = captures.map((capture) => {
    const opponent = PLAYER_CONFIG_MAP[capture.playerId];
    return `${capture.tokenIndices.length} ${opponent.name.toLowerCase()} token${
      capture.tokenIndices.length > 1 ? "s" : ""
    }`;
  });

  if (parts.length === 1) {
    return `Captures ${parts[0]}.`;
  }

  return `Captures ${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}.`;
};

export const describeMove = (move: MoveOption): string => {
  const player = PLAYER_CONFIG_MAP[move.playerId];
  const tokenLabel = `token ${move.tokenIndex + 1}`;

  let base: string;

  switch (move.type) {
    case "enter":
      base = `${player.name} brings ${tokenLabel} into play.`;
      break;
    case "advance":
      base = `${player.name} moves ${tokenLabel} ${plural(move.diceValue, "step")} to track tile ${
        move.to.kind === "track" ? move.to.index + 1 : PLAYER_CONFIG_MAP[move.playerId].homeEntryIndex + 1
      }.`;
      break;
    case "home":
      base = `${player.name} advances ${tokenLabel} ${plural(move.diceValue, "step")} along the home path to tile ${
        move.to.kind === "home" ? move.to.index + 1 : ""
      }.`;
      break;
    case "finish":
      base = `${player.name} guides ${tokenLabel} ${plural(move.diceValue, "step")} into the goal!`;
      break;
    default:
      base = `${player.name} moves ${tokenLabel}.`;
  }

  const captureText = formatCaptureText(move.captures);

  return captureText ? `${base} ${captureText}` : base;
};

export const hasPlayerFinished = (tokens: GameTokens, playerId: PlayerId): boolean =>
  tokens[playerId].every((token) => token.kind === "home" && token.index === HOME_PATH_LENGTH - 1);
