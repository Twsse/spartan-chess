"use client";

import { Chessboard } from "react-chessboard";
import { type DifficultyLevel } from "@/lib/engine-client";
import { useGame } from "@/lib/game-context";
import { boardPieces } from "@/components/spartan-pieces";

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export default function Home() {
  const {
    fen,
    status,
    playerColor,
    botThinking,
    difficulty,
    setDifficulty,
    moves,
    gameOverText,
    handleDrop,
    canDragPiece,
    startGame,
    handleReset,
  } = useGame();

  return (
    <div className="flex flex-1 flex-col items-center gap-4 px-3 py-6 sm:px-4 sm:py-10">
      <p className="text-center text-sm text-muted">
        {playerColor ? (botThinking ? "Bot is thinking…" : status) : status}
      </p>
      {gameOverText ? (
        <div className="rounded-lg border border-panel-border bg-panel px-5 py-3 text-center text-base font-semibold text-foreground shadow-sm">
          {gameOverText}
        </div>
      ) : null}
      <div className="flex w-full max-w-[720px] flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-center">
        <div className="w-full max-w-[560px]">
          {fen ? (
            <Chessboard
              options={{
                position: fen,
                pieces: boardPieces,
                onPieceDrop: handleDrop,
                canDragPiece,
                boardOrientation: playerColor ?? "white",
                lightSquareStyle: { backgroundColor: "#e8dfcf" },
                darkSquareStyle: { backgroundColor: "#a9713f" },
              }}
            />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center text-muted">
              Loading engine…
            </div>
          )}
        </div>
        {playerColor ? (
          <div className="w-full max-w-[560px] rounded-lg border border-panel-border bg-panel p-3 text-sm sm:max-w-[200px] sm:shrink-0">
            <h2 className="mb-2 font-display text-base text-foreground">Moves</h2>
            {moves.length === 0 ? (
              <p className="text-muted">No moves yet</p>
            ) : (
              <ol className="grid grid-cols-[auto_1fr_1fr] gap-x-2 gap-y-1">
                {Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => (
                  <li key={i} className="contents">
                    <span className="text-muted">{i + 1}.</span>
                    <span>{moves[i * 2]}</span>
                    <span>{moves[i * 2 + 1] ?? ""}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        ) : null}
      </div>
      {fen && !playerColor ? (
        <div className="flex w-full max-w-[560px] flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-2">
            {(Object.keys(DIFFICULTY_LABELS) as DifficultyLevel[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                aria-pressed={difficulty === level}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  difficulty === level
                    ? "border-bronze bg-bronze text-bronze-contrast"
                    : "border-panel-border text-foreground hover:bg-sand"
                }`}
              >
                {DIFFICULTY_LABELS[level]}
              </button>
            ))}
          </div>
          <div className="flex w-full flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startGame("white")}
              className="rounded-full border border-bronze bg-bronze px-5 py-2 text-sm font-medium text-bronze-contrast transition-colors hover:bg-bronze-dark"
            >
              Play as White (Persians)
            </button>
            <button
              type="button"
              onClick={() => startGame("black")}
              className="rounded-full border border-bronze bg-bronze px-5 py-2 text-sm font-medium text-bronze-contrast transition-colors hover:bg-bronze-dark"
            >
              Play as Black (Spartans)
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleReset}
          className="rounded-full border border-panel-border px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-sand"
        >
          New game
        </button>
      )}
    </div>
  );
}
