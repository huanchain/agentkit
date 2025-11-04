import { useMemo, type KeyboardEvent } from "react";

import {
  HOME_PATH_LENGTH,
  PLAYER_CONFIG_MAP,
  SAFE_SPACES
} from "../game/constants";
import {
  HOME_PATH_POINTS,
  TRACK_POINTS,
  getBasePoint,
  getFinishPoint,
  getHomePoint,
  getTrackPoint
} from "../game/boardLayout";
import { pluralise, summariseMove } from "../game/formatters";
import type { MoveOption, PlayerId, TokenLocation } from "../game/types";
import type { UseLudoGameReturn } from "../hooks/useLudoGame";

interface BoardProps {
  gameState: UseLudoGameReturn;
}

interface TokenRender {
  playerId: PlayerId;
  tokenIndex: number;
  location: TokenLocation;
  move?: MoveOption;
  x: number;
  y: number;
  isCurrentPlayer: boolean;
  isHighlighted: boolean;
}

const TOKEN_RADIUS = 3.2;

const getLocationPoint = (playerId: PlayerId, tokenIndex: number, location: TokenLocation) => {
  switch (location.kind) {
    case "base":
      return getBasePoint(playerId, tokenIndex);
    case "track":
      return getTrackPoint(location.index);
    case "home":
      if (location.index === HOME_PATH_LENGTH - 1) {
        return getFinishPoint(playerId, tokenIndex);
      }
      return getHomePoint(playerId, location.index);
    default:
      return getBasePoint(playerId, tokenIndex);
  }
};

const getPositionKey = (playerId: PlayerId, tokenIndex: number, location: TokenLocation) => {
  switch (location.kind) {
    case "base":
      return `base-${playerId}-${tokenIndex}`;
    case "track":
      return `track-${location.index}`;
    case "home":
      return `home-${playerId}-${location.index}`;
    default:
      return `${playerId}-${tokenIndex}`;
  }
};

const offsetForStack = (index: number, total: number) => {
  if (total === 1) {
    return { dx: 0, dy: 0 };
  }

  const radius = total === 2 ? 2.3 : 3;
  const angle = (index / total) * Math.PI * 2;
  return {
    dx: radius * Math.cos(angle),
    dy: radius * Math.sin(angle)
  };
};

export function Board({ gameState }: BoardProps) {
  const {
    tokens,
    possibleMoves,
    selectMove,
    currentPlayer,
    diceValue,
    status,
    winner
  } = gameState;

  const currentPlayerConfig = PLAYER_CONFIG_MAP[currentPlayer];
  const winnerConfig = winner ? PLAYER_CONFIG_MAP[winner] : undefined;

  const movesByToken = useMemo(() => {
    const map = new Map<string, MoveOption>();
    possibleMoves.forEach((move) => {
      map.set(`${move.playerId}-${move.tokenIndex}`, move);
    });
    return map;
  }, [possibleMoves]);

  const highlightTrackTargets = useMemo(() => {
    const set = new Set<number>();
    possibleMoves.forEach((move) => {
      if (move.to.kind === "track") {
        set.add(move.to.index);
      }
      if (move.type === "enter") {
        move.path.forEach((index) => set.add(index));
      }
    });
    return set;
  }, [possibleMoves]);

  const highlightHomeTargets = useMemo(() => {
    const map = new Map<PlayerId, Set<number>>();
    possibleMoves.forEach((move) => {
      if (move.to.kind === "home") {
        const set = map.get(move.playerId) ?? new Set<number>();
        set.add(move.to.index);
        map.set(move.playerId, set);
      }
    });
    return map;
  }, [possibleMoves]);

  const tokenRenders = useMemo<TokenRender[]>(() => {
    const groups = new Map<string, TokenRender[]>();

    for (const playerId of Object.keys(tokens) as PlayerId[]) {
      tokens[playerId].forEach((location, tokenIndex) => {
        const basePoint = getLocationPoint(playerId, tokenIndex, location);
        const move = movesByToken.get(`${playerId}-${tokenIndex}`);
        const tokenData: TokenRender = {
          playerId,
          tokenIndex,
          location,
          move,
          x: basePoint.x,
          y: basePoint.y,
          isCurrentPlayer: playerId === currentPlayer,
          isHighlighted: Boolean(move)
        };

        const key = getPositionKey(playerId, tokenIndex, location);
        const group = groups.get(key) ?? [];
        group.push(tokenData);
        groups.set(key, group);
      });
    }

    const renders: TokenRender[] = [];
    groups.forEach((group) => {
      group.sort((a, b) => a.tokenIndex - b.tokenIndex);
      group.forEach((token, index) => {
        const { dx, dy } = offsetForStack(index, group.length);
        renders.push({ ...token, x: token.x + dx, y: token.y + dy });
      });
    });

    return renders;
  }, [currentPlayer, movesByToken, tokens]);

  const statusMessage = useMemo(() => {
    if (status === "won" && winnerConfig) {
      return `${winnerConfig.name} wins the game!`;
    }
    if (diceValue === null) {
      return `${currentPlayerConfig.name}'s turn`;
    }
    return `Select a ${currentPlayerConfig.name.toLowerCase()} token to move ${pluralise(
      diceValue,
      "step"
    )}.`;
  }, [currentPlayerConfig.name, diceValue, status, winnerConfig]);

  return (
    <section className="glass-panel ludo-board-card">
      <header className="ludo-board-card__header">
        <div className="ludo-board-card__turn">
          <span
            className="ludo-board-card__turn-indicator"
            style={{ backgroundColor: winnerConfig?.color ?? currentPlayerConfig.color }}
          />
          <span>{statusMessage}</span>
        </div>
        <div className="ludo-board-card__dice">
          <span className="label">Dice</span>
          <span className="value">{diceValue ?? "—"}</span>
        </div>
      </header>
      <div className="ludo-board__canvas-wrapper">
        <svg className="ludo-board__canvas" viewBox="0 0 100 100" role="presentation">
          <defs>
            <radialGradient id="boardGradient" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="70%" stopColor="#e2e8f0" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#cbd5f5" stopOpacity="0.6" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill="url(#boardGradient)" />

          {Object.entries(PLAYER_CONFIG_MAP).map(([playerId, config]) => (
            <path
              key={playerId}
              d="M50,50 L50,18 A32,32 0 0,1 82,50 Z"
              fill={config.accent}
              transform={`rotate(${config.angle + 45} 50 50)`}
              opacity={0.35}
            />
          ))}

          <circle cx="50" cy="50" r="12" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.4" />

          {TRACK_POINTS.map((point, index) => {
            let className = "ludo-board__node";
            if (SAFE_SPACES.has(index)) className += " ludo-board__node--safe";
            if (highlightTrackTargets.has(index)) className += " ludo-board__node--highlight";
            return <circle key={`track-${index}`} cx={point.x} cy={point.y} r={1.4} className={className} />;
          })}

          {(Object.keys(HOME_PATH_POINTS) as PlayerId[]).flatMap((playerId) => {
            const nodes = HOME_PATH_POINTS[playerId];
            const highlight = highlightHomeTargets.get(playerId) ?? new Set<number>();
            const config = PLAYER_CONFIG_MAP[playerId];
            return nodes.map((point, index) => {
              const isGoal = index === HOME_PATH_LENGTH - 1;
              const className = [
                "ludo-board__home-node",
                isGoal ? "ludo-board__home-node--goal" : "",
                highlight.has(index) ? "ludo-board__node--highlight" : ""
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <circle
                  key={`home-${playerId}-${index}`}
                  cx={point.x}
                  cy={point.y}
                  r={isGoal ? 2.5 : 1.6}
                  className={className}
                  style={{ stroke: config.color }}
                />
              );
            });
          })}

          {tokenRenders.map((token) => {
            const config = PLAYER_CONFIG_MAP[token.playerId];
            const isInteractive = Boolean(token.move);
              const label = token.move
                ? `${config.name} ${summariseMove(token.move)}`
                : `${config.name} token ${token.tokenIndex + 1}`;

            const handleActivate = () => {
              if (token.move) {
                selectMove(token.move);
              }
            };

            const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
              if (!token.move) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectMove(token.move);
              }
            };

            const className = [
              "ludo-token",
              `ludo-token--${token.playerId}`,
              token.isHighlighted ? "ludo-token--active" : "",
              token.isCurrentPlayer ? "ludo-token--turn" : ""
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <g
                key={`${token.playerId}-${token.tokenIndex}`}
                className={className}
                transform={`translate(${token.x}, ${token.y})`}
                onClick={handleActivate}
                onKeyDown={handleKeyDown}
                tabIndex={isInteractive ? 0 : -1}
                role={isInteractive ? "button" : undefined}
                aria-label={label}
              >
                <circle r={TOKEN_RADIUS} />
                <text className="ludo-token__index" y={0.9}>
                  {token.tokenIndex + 1}
                </text>
              </g>
            );
          })}
        </svg>
        {status === "won" && winnerConfig ? (
          <div className="ludo-board__overlay">
            <span>{winnerConfig.name} wins!</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
