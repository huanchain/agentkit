import { useMemo } from "react";

import { HOME_PATH_LENGTH, PLAYER_CONFIG_MAP } from "../game/constants";
import { summariseMove } from "../game/formatters";
import type { PlayerId } from "../game/types";
import type { UseLudoGameReturn } from "../hooks/useLudoGame";

interface ControlPanelProps {
  gameState: UseLudoGameReturn;
}

interface PlayerSummary {
  id: PlayerId;
  base: number;
  track: number;
  home: number;
  finished: number;
}

const computePlayerSummaries = (
  players: UseLudoGameReturn["players"],
  tokens: UseLudoGameReturn["tokens"]
): PlayerSummary[] =>
  players.map((player) => {
    let base = 0;
    let track = 0;
    let home = 0;
    let finished = 0;

    tokens[player.id].forEach((token) => {
      switch (token.kind) {
        case "base":
          base += 1;
          break;
        case "track":
          track += 1;
          break;
        case "home":
          if (token.index === HOME_PATH_LENGTH - 1) {
            finished += 1;
          } else {
            home += 1;
          }
          break;
        default:
          break;
      }
    });

    return { id: player.id, base, track, home, finished };
  });

export function ControlPanel({ gameState }: ControlPanelProps) {
  const {
    rollDice,
    selectMove,
    resetGame,
    diceValue,
    possibleMoves,
    canRoll,
    currentPlayer,
    status,
    winner
  } = gameState;

  const summaries = useMemo(
    () => computePlayerSummaries(gameState.players, gameState.tokens),
    [gameState.players, gameState.tokens]
  );
  const currentPlayerConfig = PLAYER_CONFIG_MAP[currentPlayer];
  const winnerConfig = winner ? PLAYER_CONFIG_MAP[winner] : undefined;

  const availableMoves = possibleMoves.map((move, index) => (
    <li key={`${move.playerId}-${move.tokenIndex}-${index}`} className="control-panel__move-item">
      <button type="button" className="move-btn" onClick={() => selectMove(move)}>
        {summariseMove(move)}
      </button>
    </li>
  ));

  return (
    <section className="glass-panel control-panel">
      <header className="control-panel__header">
        <div className="control-panel__title">
          <h2>Game Controls</h2>
          <p>
            {status === "won" && winnerConfig
              ? `${winnerConfig.name} takes the win!`
              : `${currentPlayerConfig.name}'s turn`}
          </p>
        </div>
        <button type="button" className="reset-btn" onClick={resetGame}>
          Reset game
        </button>
      </header>

      <div className="control-panel__actions">
        <button
          type="button"
          className="primary-btn"
          onClick={rollDice}
          disabled={!canRoll}
        >
          Roll dice
        </button>
        <div className="control-panel__dice-value">
          <span>{diceValue ?? "—"}</span>
          <small>{diceValue === null ? "waiting" : "rolled"}</small>
        </div>
      </div>

      <section className="control-panel__moves">
        <h3>Available moves</h3>
        {availableMoves.length > 0 ? (
          <ul className="control-panel__move-list">{availableMoves}</ul>
        ) : (
          <p className="control-panel__empty">
            {diceValue === null
              ? "Roll the dice to see which tokens can move."
              : "Pick a token directly on the board to apply this roll."}
          </p>
        )}
      </section>

      <section className="control-panel__players">
        <h3>Player status</h3>
        <ul className="control-panel__player-list">
          {summaries.map((summary) => {
            const config = PLAYER_CONFIG_MAP[summary.id];
            const totalFinished = summary.finished;
            const progress = Math.round((totalFinished / gameState.tokens[summary.id].length) * 100);
            return (
              <li key={summary.id} className="control-panel__player">
                <div className="control-panel__player-header">
                  <span className="control-panel__player-swatch" style={{ backgroundColor: config.color }} />
                  <span className="control-panel__player-name">{config.name}</span>
                  <span className="control-panel__player-progress">{progress}% home</span>
                </div>
                <dl className="control-panel__player-stats">
                  <div>
                    <dt>Base</dt>
                    <dd>{summary.base}</dd>
                  </div>
                  <div>
                    <dt>Track</dt>
                    <dd>{summary.track}</dd>
                  </div>
                  <div>
                    <dt>Home</dt>
                    <dd>{summary.home}</dd>
                  </div>
                  <div>
                    <dt>Finished</dt>
                    <dd>{summary.finished}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="control-panel__footer">
        <p>
          Rolls of six grant an extra turn. Capture opponents by landing on them (safe tiles are protected).
          Reach the goal with all four tokens to win.
        </p>
      </footer>
    </section>
  );
}
