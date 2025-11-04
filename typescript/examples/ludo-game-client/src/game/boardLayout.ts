import type { PlayerId } from "./types";
import { HOME_PATH_LENGTH, PLAYER_CONFIG_MAP, PLAYER_ORDER, TRACK_LENGTH } from "./constants";

export interface BoardPoint {
  x: number;
  y: number;
}

const BOARD_CENTER: BoardPoint = { x: 50, y: 50 };
const TRACK_RADIUS = 38;
const HOME_START_RADIUS = 30;
const HOME_END_RADIUS = 6;

const BASE_POINTS: Record<PlayerId, BoardPoint[]> = {
  red: [
    { x: 18, y: 16 },
    { x: 30, y: 16 },
    { x: 18, y: 28 },
    { x: 30, y: 28 }
  ],
  blue: [
    { x: 70, y: 16 },
    { x: 82, y: 16 },
    { x: 70, y: 28 },
    { x: 82, y: 28 }
  ],
  yellow: [
    { x: 70, y: 72 },
    { x: 82, y: 72 },
    { x: 70, y: 84 },
    { x: 82, y: 84 }
  ],
  green: [
    { x: 18, y: 72 },
    { x: 30, y: 72 },
    { x: 18, y: 84 },
    { x: 30, y: 84 }
  ]
};

const polarToPoint = (angleDeg: number, radius: number): BoardPoint => {
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: BOARD_CENTER.x + radius * Math.cos(angleRad),
    y: BOARD_CENTER.y + radius * Math.sin(angleRad)
  };
};

export const TRACK_POINTS: BoardPoint[] = Array.from({ length: TRACK_LENGTH }, (_, index) => {
  const angleDeg = -90 + (index * 360) / TRACK_LENGTH;
  return polarToPoint(angleDeg, TRACK_RADIUS);
});

const buildHomePathPoints = (playerId: PlayerId): BoardPoint[] => {
  const { angle } = PLAYER_CONFIG_MAP[playerId];
  return Array.from({ length: HOME_PATH_LENGTH }, (_, position) => {
    const t = position / (HOME_PATH_LENGTH - 1);
    const radius = HOME_START_RADIUS - t * (HOME_START_RADIUS - HOME_END_RADIUS);
    return polarToPoint(angle, radius);
  });
};

export const HOME_PATH_POINTS: Record<PlayerId, BoardPoint[]> = PLAYER_ORDER.reduce(
  (acc, playerId) => {
    acc[playerId] = buildHomePathPoints(playerId);
    return acc;
  },
  {} as Record<PlayerId, BoardPoint[]>
);

export const FINISH_CLUSTER_POINTS: Record<PlayerId, BoardPoint[]> = {
  red: [
    { x: BOARD_CENTER.x - 4, y: BOARD_CENTER.y - 10 },
    { x: BOARD_CENTER.x + 4, y: BOARD_CENTER.y - 10 },
    { x: BOARD_CENTER.x - 4, y: BOARD_CENTER.y - 4 },
    { x: BOARD_CENTER.x + 4, y: BOARD_CENTER.y - 4 }
  ],
  blue: [
    { x: BOARD_CENTER.x + 10, y: BOARD_CENTER.y - 4 },
    { x: BOARD_CENTER.x + 16, y: BOARD_CENTER.y - 4 },
    { x: BOARD_CENTER.x + 10, y: BOARD_CENTER.y + 4 },
    { x: BOARD_CENTER.x + 16, y: BOARD_CENTER.y + 4 }
  ],
  yellow: [
    { x: BOARD_CENTER.x + 4, y: BOARD_CENTER.y + 10 },
    { x: BOARD_CENTER.x + 4, y: BOARD_CENTER.y + 16 },
    { x: BOARD_CENTER.x - 4, y: BOARD_CENTER.y + 10 },
    { x: BOARD_CENTER.x - 4, y: BOARD_CENTER.y + 16 }
  ],
  green: [
    { x: BOARD_CENTER.x - 10, y: BOARD_CENTER.y - 4 },
    { x: BOARD_CENTER.x - 16, y: BOARD_CENTER.y - 4 },
    { x: BOARD_CENTER.x - 10, y: BOARD_CENTER.y + 4 },
    { x: BOARD_CENTER.x - 16, y: BOARD_CENTER.y + 4 }
  ]
};

export const getBasePoint = (playerId: PlayerId, tokenIndex: number): BoardPoint => {
  const points = BASE_POINTS[playerId];
  return points[tokenIndex] ?? points[0];
};

export const getHomePoint = (playerId: PlayerId, index: number): BoardPoint => {
  const path = HOME_PATH_POINTS[playerId];
  return path[index] ?? path[path.length - 1];
};

export const getTrackPoint = (index: number): BoardPoint => TRACK_POINTS[index % TRACK_POINTS.length];

export const getFinishPoint = (playerId: PlayerId, tokenIndex: number): BoardPoint => {
  const points = FINISH_CLUSTER_POINTS[playerId];
  return points[tokenIndex % points.length];
};
