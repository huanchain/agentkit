import type { PlayerConfig, PlayerId, TokenLocation } from "./types";

export const TRACK_LENGTH = 52;
export const TOKENS_PER_PLAYER = 4;
export const HOME_PATH_LENGTH = 6;

export const SAFE_SPACES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);

const baseConfigs: Array<Omit<PlayerConfig, "homeEntryIndex">> = [
  {
    id: "red",
    name: "Red",
    color: "#ef4444",
    accent: "#fecaca",
    startIndex: 0,
    angle: -90
  },
  {
    id: "blue",
    name: "Blue",
    color: "#3b82f6",
    accent: "#bfdbfe",
    startIndex: 13,
    angle: 0
  },
  {
    id: "yellow",
    name: "Gold",
    color: "#f59e0b",
    accent: "#fef08a",
    startIndex: 26,
    angle: 90
  },
  {
    id: "green",
    name: "Green",
    color: "#22c55e",
    accent: "#bbf7d0",
    startIndex: 39,
    angle: 180
  }
];

export const PLAYER_CONFIGS: PlayerConfig[] = baseConfigs.map((config) => ({
  ...config,
  homeEntryIndex: (config.startIndex + TRACK_LENGTH - 1) % TRACK_LENGTH
}));

export const PLAYER_ORDER: PlayerId[] = PLAYER_CONFIGS.map((config) => config.id);

export const PLAYER_CONFIG_MAP: Record<PlayerId, PlayerConfig> = PLAYER_CONFIGS.reduce(
  (acc, config) => {
    acc[config.id] = config;
    return acc;
  },
  {} as Record<PlayerId, PlayerConfig>
);

export const BASE_LOCATION: TokenLocation = { kind: "base" } as const;
