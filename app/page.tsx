"use client";

import { useEffect, useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import { useGame } from "@/lib/game-context";
import { boardPieces } from "@/components/spartan-pieces";
import { StatusBanner } from "@/components/status-banner";
import { GameControls } from "@/components/game-controls";
import { GameSetup } from "@/components/game-setup";
import { MaterialIndicator } from "@/components/material-indicator";
import { materialDiff } from "@/lib/material";
import { occupiedSquares } from "@/lib/fen";

const LAST_MOVE_SQUARE_STYLE = { backgroundColor: "rgba(139, 94, 52, 0.35)" };
const SELECTED_SQUARE_STYLE = { backgroundColor: "rgba(196, 148, 68, 0.55)" };
const MOVE_TARGET_STYLE = {
  backgroundImage: "radial-gradient(circle, rgba(40, 30, 20, 0.35) 19%, transparent 20%)",
};
const CAPTURE_TARGET_STYLE = {
  boxShadow: "inset 0 0 0 4px rgba(40, 30, 20, 0.45)",
};

const PROMOTION_PIECE_LETTERS: Record<string, string> = {
  q: "Q",
  r: "R",
  b: "B",
  n: "N",
  c: "C",
  l: "L",
  w: "W",
  g: "G",
  k: "K",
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
    selectedSquare,
    legalTargets,
    handleSquareClick,
    pendingPromotion,
    confirmPromotion,
    cancelPromotion,
    startGame,
    handleReset,
    handleResign,
    handleUndo,
  } = useGame();
  const [boardFlipped, setBoardFlipped] = useState(false);
  const boardWrapRef = useRef<HTMLDivElement>(null);
  const [boardHeight, setBoardHeight] = useState<number>();

  useEffect(() => {
    const el = boardWrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setBoardHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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

  const occupied = fen ? occupiedSquares(fen) : new Set<string>();
  const squareStyles: Record<string, React.CSSProperties> = {};
  if (lastMove) {
    squareStyles[lastMove.from] = LAST_MOVE_SQUARE_STYLE;
    squareStyles[lastMove.to] = LAST_MOVE_SQUARE_STYLE;
  }
  for (const square of legalTargets) {
    squareStyles[square] = occupied.has(square) ? CAPTURE_TARGET_STYLE : MOVE_TARGET_STYLE;
  }
  if (selectedSquare) {
    squareStyles[selectedSquare] = SELECTED_SQUARE_STYLE;
  }

  const whiteAdvantage = fen ? materialDiff(fen) : 0;
  const topColor = orientation === "white" ? "black" : "white";
  const bottomColor = orientation;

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
        <div ref={boardWrapRef} className="flex w-full max-w-[560px] flex-col gap-1">
          <MaterialIndicator advantage={topColor === "white" ? whiteAdvantage : -whiteAdvantage} />
          {fen ? (
            <div className="relative">
              <Chessboard
                options={{
                  position: fen,
                  pieces: boardPieces,
                  onPieceDrop: handleDrop,
                  onSquareClick: handleSquareClick,
                  canDragPiece,
                  boardOrientation: orientation,
                  lightSquareStyle: { backgroundColor: "#e8dfcf" },
                  darkSquareStyle: { backgroundColor: "#a9713f" },
                  squareStyles,
                }}
              />
              {pendingPromotion ? (
                <div
                  className="absolute inset-0 z-10 flex items-center justify-center bg-black/40"
                  onClick={cancelPromotion}
                >
                  <div
                    className="flex gap-2 rounded-lg border border-panel-border bg-panel p-3 shadow-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {pendingPromotion.options.map((option) => {
                      const color = playerColor === "white" ? "w" : "b";
                      const pieceCode = `${color}${PROMOTION_PIECE_LETTERS[option] ?? option.toUpperCase()}`;
                      const PieceIcon = boardPieces[pieceCode];
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => confirmPromotion(option)}
                          style={{ backgroundColor: "#e8dfcf" }}
                          className="flex h-14 w-14 items-center justify-center rounded-md border border-panel-border hover:border-bronze"
                        >
                          {PieceIcon ? <PieceIcon /> : option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex aspect-square w-full animate-pulse items-center justify-center rounded-lg border border-panel-border bg-panel text-muted">
              Initializing engine…
            </div>
          )}
          <MaterialIndicator
            advantage={bottomColor === "white" ? whiteAdvantage : -whiteAdvantage}
          />
        </div>
        {fen ? (
          <div
            className="flex w-full max-w-[560px] flex-col gap-3 sm:max-w-[200px] sm:shrink-0"
            style={boardHeight ? { height: boardHeight } : undefined}
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-panel-border bg-panel p-3 text-sm">
              <h2 className="mb-2 shrink-0 font-display text-base text-foreground">Moves</h2>
              {moves.length === 0 ? (
                <p className="text-muted">No moves yet</p>
              ) : (
                <ol className="grid min-h-0 flex-1 grid-cols-[auto_1fr_1fr] content-start gap-x-2 gap-y-1 overflow-y-auto">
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
            {playerColor ? (
              <GameControls
                onNewGame={confirmedReset}
                onResign={handleResign}
                resignDisabled={!!gameOverText}
                onUndo={handleUndo}
                undoDisabled={!canUndo}
                onFlip={() => setBoardFlipped((f) => !f)}
              />
            ) : (
              <GameSetup difficulty={difficulty} setDifficulty={setDifficulty} onStart={startGame} />
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
