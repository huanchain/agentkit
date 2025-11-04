import { useCallback, useMemo, useState } from "react";

import {
  PLAYER_CONFIGS,
  PLAYER_CONFIG_MAP,
  PLAYER_ORDER
} from "../game/constants";
import {
  applyMove,
  createInitialTokens,
  describeMove,
  getPossibleMoves,
  hasPlayerFinished
} from "../game/logic";
import type {
  GameStatus,
  GameTokens,
  MoveOption,
  PlayerConfig,
  PlayerId
} from "../game/types";

const MAX_LOG_ITEMS = 60;

interface UseLudoGameReturn {
  players: PlayerConfig[];
  tokens: GameTokens;
  currentPlayer: PlayerId;
  diceValue: number | null;
  possibleMoves: MoveOption[];
  status: GameStatus;
  winner?: PlayerId;
  log: string[];
  canRoll: boolean;
  rollDice: () => void;
  selectMove: (move: MoveOption) => void;
  resetGame: () => void;
}

const rollDie = () => Math.floor(Math.random() * 6) + 1;

export const useLudoGame = (): UseLudoGameReturn => {
  const [tokens, setTokens] = useState<GameTokens>(() => createInitialTokens());
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [possibleMoves, setPossibleMoves] = useState<MoveOption[]>([]);
  const [status, setStatus] = useState<GameStatus>("active");
  const [winner, setWinner] = useState<PlayerId | undefined>();
  const [log, setLog] = useState<string[]>([
    "Game ready. Red goes first!"
  ]);

  const currentPlayer = PLAYER_ORDER[currentPlayerIndex];
  const currentPlayerConfig = PLAYER_CONFIG_MAP[currentPlayer];

  const pushLog = useCallback((entry: string) => {
    setLog((entries) => [entry, ...entries].slice(0, MAX_LOG_ITEMS));
  }, []);

  const advanceToNextPlayer = useCallback(() => {
    setCurrentPlayerIndex((index) => (index + 1) % PLAYER_ORDER.length);
    setDiceValue(null);
    setPossibleMoves([]);
  }, []);

  const canRoll = useMemo(
    () => status === "active" && diceValue === null && possibleMoves.length === 0,
    [diceValue, possibleMoves.length, status]
  );

  const rollDice = useCallback(() => {
    if (!canRoll) return;

    const value = rollDie();
    const moves = getPossibleMoves(tokens, currentPlayer, value);

    setDiceValue(value);
    pushLog(`${currentPlayerConfig.name} rolls a ${value}.`);

    if (moves.length === 0) {
      pushLog(`${currentPlayerConfig.name} has no valid moves.`);
      setDiceValue(null);
      advanceToNextPlayer();
      return;
    }

    setPossibleMoves(moves);
  }, [advanceToNextPlayer, canRoll, currentPlayer, currentPlayerConfig.name, pushLog, tokens]);

  const selectMove = useCallback(
    (move: MoveOption) => {
      if (status === "won" || diceValue === null) {
        return;
      }

      // Ensure the move belongs to the active player.
      if (move.playerId !== currentPlayer) {
        return;
      }

      const nextTokens = applyMove(tokens, move);
      setTokens(nextTokens);
      setPossibleMoves([]);
      pushLog(describeMove(move));

      const finished = hasPlayerFinished(nextTokens, move.playerId);

      if (finished) {
        setStatus("won");
        setWinner(move.playerId);
        pushLog(`${PLAYER_CONFIG_MAP[move.playerId].name} wins the game!`);
        setDiceValue(null);
        return;
      }

      if (diceValue === 6) {
        pushLog(`${currentPlayerConfig.name} earned another roll!`);
        setDiceValue(null);
        return;
      }

      setDiceValue(null);
      advanceToNextPlayer();
    },
    [advanceToNextPlayer, currentPlayer, currentPlayerConfig.name, diceValue, pushLog, status, tokens]
  );

  const resetGame = useCallback(() => {
    setTokens(createInitialTokens());
    setCurrentPlayerIndex(0);
    setDiceValue(null);
    setPossibleMoves([]);
    setStatus("active");
    setWinner(undefined);
    setLog(["Game reset. Red goes first!"]);
  }, []);

  return {
    players: PLAYER_CONFIGS,
    tokens,
    currentPlayer,
    diceValue,
    possibleMoves,
    status,
    winner,
    log,
    canRoll,
    rollDice,
    selectMove,
    resetGame
  };
};

export type { UseLudoGameReturn };
