"use client";

import { useState } from "react";
import { Chessboard } from "react-chessboard";
import { type DifficultyLevel } from "@/lib/engine-client";
import { useGame } from "@/lib/game-context";
import { boardPieces } from "@/components/spartan-pieces";
import { StatusBanner } from "@/components/status-banner";

const LAST_MOVE_SQUARE_STYLE = { backgroundColor: "rgba(139, 94, 52, 0.35)" };

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const DIFFICULTY_DESCRIPTIONS: Record<DifficultyLevel, string> = {
  easy: "Casual",
  medium: "Challenging",
  hard: "Strong",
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
    isCheck,
    lastMove,
    canUndo,
    handleDrop,
    canDragPiece,
    startGame,
    handleReset,
    handleResign,
    handleUndo,
  } = useGame();
  const [boardFlipped, setBoardFlipped] = useState(false);

  const baseOrientation = playerColor ?? "white";
  const orientation = boardFlipped
    ? baseOrientation === "white"
      ? "black"
      : "white"
    : baseOrientation;

  const confirmedReset = () => {
    const gameInProgress = playerColor !== null && moves.length > 0 && !gameOverText;
    if (gameInProgress && !window.confirm("Start a new game? This will end the current one.")) {
      return;
    }
    handleReset();
  };

  const squareStyles = lastMove
    ? { [lastMove.from]: LAST_MOVE_SQUARE_STYLE, [lastMove.to]: LAST_MOVE_SQUARE_STYLE }
    : undefined;

  return (
    <div className="flex flex-1 flex-col items-center gap-4 px-3 py-6 sm:px-4 sm:py-10">
      <StatusBanner
        loading={!fen}
        thinking={botThinking}
        check={isCheck && !gameOverText}
        status={status}
      />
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
                boardOrientation: orientation,
                lightSquareStyle: { backgroundColor: "#e8dfcf" },
                darkSquareStyle: { backgroundColor: "#a9713f" },
                squareStyles,
              }}
            />
          ) : (
            <div className="flex aspect-square w-full animate-pulse items-center justify-center rounded-lg border border-panel-border bg-panel text-muted">
              Initializing engine…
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
                className={`flex flex-col items-center rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  difficulty === level
                    ? "border-bronze bg-bronze text-bronze-contrast"
                    : "border-panel-border text-foreground hover:bg-sand"
                }`}
              >
                <span>{DIFFICULTY_LABELS[level]}</span>
                <span
                  className={`text-xs font-normal ${
                    difficulty === level ? "text-bronze-contrast/80" : "text-muted"
                  }`}
                >
                  {DIFFICULTY_DESCRIPTIONS[level]}
                </span>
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
        <div className="flex w-full flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={confirmedReset}
            className="rounded-full border border-panel-border px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-sand"
          >
            New game
          </button>
          <button
            type="button"
            onClick={() => setBoardFlipped((f) => !f)}
            className="rounded-full border border-panel-border px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-sand"
          >
            Flip board
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="rounded-full border border-panel-border px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={handleResign}
            disabled={!!gameOverText}
            className="rounded-full border border-panel-border px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            Resign
          </button>
        </div>
      )}
    </div>
  );
}
