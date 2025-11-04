interface GameLogProps {
  entries: string[];
}

export function GameLog({ entries }: GameLogProps) {
  return (
    <section className="glass-panel game-log">
      <h2>Game log</h2>
      {entries.length === 0 ? (
        <p className="game-log__empty">No events yet.</p>
      ) : (
        <ol className="game-log__list">
          {entries.map((entry, idx) => (
            <li key={`${entry}-${idx}`} className="game-log__item">
              {entry}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
