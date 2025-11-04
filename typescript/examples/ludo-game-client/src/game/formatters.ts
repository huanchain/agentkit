import { PLAYER_CONFIG_MAP } from "./constants";
import type { MoveOption } from "./types";

export const pluralise = (value: number, word: string, pluralForm?: string) =>
  `${value} ${value === 1 ? word : pluralForm ?? `${word}s`}`;

export const summariseMove = (move: MoveOption) => {
  const tokenLabel = `Token ${move.tokenIndex + 1}`;
  const captureSuffix = move.captures.length
    ? ` (capture ${move.captures
        .map((capture) =>
          `${capture.tokenIndices.length} ${PLAYER_CONFIG_MAP[capture.playerId].name.toLowerCase()}`
        )
        .join(", ")})`
    : "";

  switch (move.type) {
    case "enter":
      return `${tokenLabel}: enter play${captureSuffix}`;
    case "advance":
      return `${tokenLabel}: advance ${pluralise(move.diceValue, "step")} to tile ${
        move.to.kind === "track" ? move.to.index + 1 : ""
      }${captureSuffix}`;
    case "home":
      return `${tokenLabel}: home path to tile ${(move.to.kind === "home" ? move.to.index : 0) + 1}${captureSuffix}`;
    case "finish":
      return `${tokenLabel}: finish!${captureSuffix}`;
    default:
      return `${tokenLabel}: move`;
  }
};
