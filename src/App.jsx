import { useEffect, useMemo, useState } from "react";
import "./App.css";

const SYMBOLS = ["🚀", "⚡", "🎯", "🔥", "🌟", "🎮", "💎", "🧠", "🍀", "🎵", "🐱", "🌈"];

const LEVELS = {
  Easy: 4,
  Medium: 8,
  Hard: 12,
};

function shuffleCards(level) {
  const selected = SYMBOLS.slice(0, LEVELS[level]);
  return [...selected, ...selected]
    .map((symbol, index) => ({
      id: `${symbol}-${index}-${Math.random()}`,
      symbol,
      flipped: false,
      matched: false,
    }))
    .sort(() => Math.random() - 0.5);
}

export default function App() {
  const [level, setLevel] = useState("Medium");
  const [cards, setCards] = useState(() => shuffleCards("Medium"));
  const [selected, setSelected] = useState([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [won, setWon] = useState(false);

  const bestKey = `memory-best-${level}`;
  const bestScore = localStorage.getItem(bestKey);

  const gridClass = useMemo(() => {
    if (level === "Easy") return "grid easy";
    if (level === "Hard") return "grid hard";
    return "grid medium";
  }, [level]);

  useEffect(() => {
    let timer;
    if (started && !won) {
      timer = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [started, won]);

  useEffect(() => {
    if (cards.every((card) => card.matched)) {
      setWon(true);
      setStarted(false);

      const currentScore = { moves, seconds };
      const oldScore = bestScore ? JSON.parse(bestScore) : null;

      if (
        !oldScore ||
        moves < oldScore.moves ||
        (moves === oldScore.moves && seconds < oldScore.seconds)
      ) {
        localStorage.setItem(bestKey, JSON.stringify(currentScore));
      }
    }
  }, [cards]);

  function handleCardClick(card) {
    if (card.flipped || card.matched || selected.length === 2 || won) return;

    setStarted(true);

    const updatedCards = cards.map((c) =>
      c.id === card.id ? { ...c, flipped: true } : c
    );

    const newSelected = [...selected, card];
    setCards(updatedCards);
    setSelected(newSelected);

    if (newSelected.length === 2) {
      setMoves((prev) => prev + 1);

      const [first, second] = newSelected;

      if (first.symbol === second.symbol) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.symbol === first.symbol ? { ...c, matched: true } : c
            )
          );
          setSelected([]);
        }, 500);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === first.id || c.id === second.id
                ? { ...c, flipped: false }
                : c
            )
          );
          setSelected([]);
        }, 900);
      }
    }
  }

  function restartGame(newLevel = level) {
    setLevel(newLevel);
    setCards(shuffleCards(newLevel));
    setSelected([]);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setWon(false);
  }

  function formatTime(totalSeconds) {
    const min = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const sec = String(totalSeconds % 60).padStart(2, "0");
    return `${min}:${sec}`;
  }

  const currentBest = localStorage.getItem(bestKey)
    ? JSON.parse(localStorage.getItem(bestKey))
    : null;

  return (
    <div className="app">
      <div className="container">
        <header>
          <div>
            <p className="tag">React Internship Assignment</p>
            <h1>Memory Card Matching Game</h1>
            <p className="subtitle">
              Match all pairs with the fewest moves and fastest time.
            </p>
          </div>

          <button className="restart" onClick={() => restartGame()}>
            Restart Game
          </button>
        </header>

        <section className="panel">
          <div className="levels">
            {Object.keys(LEVELS).map((item) => (
              <button
                key={item}
                className={level === item ? "active" : ""}
                onClick={() => restartGame(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="stats">
            <div>
              <span>Moves</span>
              <strong>{moves}</strong>
            </div>
            <div>
              <span>Timer</span>
              <strong>{formatTime(seconds)}</strong>
            </div>
            <div>
              <span>Best</span>
              <strong>
                {currentBest
                  ? `${currentBest.moves} / ${formatTime(currentBest.seconds)}`
                  : "—"}
              </strong>
            </div>
          </div>
        </section>

        {won ? (
          <section className="winner">
            <h2>🎉 Congratulations! You Won</h2>
            <p>
              Final Time: <strong>{formatTime(seconds)}</strong>
            </p>
            <p>
              Total Moves: <strong>{moves}</strong>
            </p>
            <button onClick={() => restartGame()}>Play Again</button>
          </section>
        ) : (
          <main className={gridClass}>
            {cards.map((card) => (
              <button
                key={card.id}
                className={`card ${card.flipped || card.matched ? "show" : ""}`}
                onClick={() => handleCardClick(card)}
              >
                <span className="front">{card.symbol}</span>
                <span className="back">?</span>
              </button>
            ))}
          </main>
        )}
      </div>
    </div>
  );
}