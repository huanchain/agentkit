import { useLudoGame } from "./hooks/useLudoGame";
import { Board } from "./components/Board";
import { ControlPanel } from "./components/ControlPanel";
import { GameLog } from "./components/GameLog";

export default function App() {
  const game = useLudoGame();

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Ludo Game Client</h1>
        <p>Roll the dice, move your tokens, and be the first to reach home!</p>
      </header>
      <main className="app-main">
        <Board gameState={game} />
        <aside className="app-sidebar">
          <ControlPanel gameState={game} />
          <GameLog entries={game.log} />
        </aside>
      </main>
    </div>
  );
}
