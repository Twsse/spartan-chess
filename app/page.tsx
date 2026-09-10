"use client";

import { useState } from "react";
import { Chessboard } from "react-chessboard";
import { useGame } from "@/lib/game-context";
import { boardPieces } from "@/components/spartan-pieces";
import { StatusBanner } from "@/components/status-banner";
import { GameControls } from "@/components/game-controls";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { GameSetup } from "@/components/game-setup";
import { MaterialIndicator } from "@/components/material-indicator";
import { materialDiff, capturedPieces } from "@/lib/material";
import { occupiedSquares } from "@/lib/fen";
import { PROMOTION_PIECE_LETTERS } from "@/lib/spartan-pieces";
import { DIFFICULTY_LABELS } from "@/lib/engine-client";
import { useFitSquare } from "@/lib/use-fit-square";
import { useViewportFitHeight } from "@/lib/use-viewport-fit-height";

const LAST_MOVE_SQUARE_STYLE = { backgroundColor: "rgba(139, 94, 52, 0.35)" };
const SELECTED_SQUARE_STYLE = { backgroundColor: "rgba(196, 148, 68, 0.55)" };
const MOVE_TARGET_STYLE = {
  backgroundImage: "radial-gradient(circle, rgba(40, 30, 20, 0.35) 19%, transparent 20%)",
};
const CAPTURE_TARGET_STYLE = {
  boxShadow: "inset 0 0 0 4px rgba(40, 30, 20, 0.45)",
};

export default function Home() {
  const {
    fen,
    status,
    playerColor,
    botThinking,
    difficulty,
    setDifficulty,
    sideChoice,
    setSideChoice,
    moves,
    boardKey,
    gameOverText,
    isCheck,
    lastMove,
    canUndo,
    handleDrop,
    canDragPiece,
    handlePieceDrag,
    handlePieceDragCancel,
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
  const [confirmingResign, setConfirmingResign] = useState(false);
  const { slotRef, size: boardSize } = useFitSquare();
  const fitHeight = useViewportFitHeight();

  const baseOrientation = playerColor ?? "white";
  const orientation = boardFlipped
    ? baseOrientation === "white"
      ? "black"
      : "white"
    : baseOrientation;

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
  const captured = fen ? capturedPieces(fen) : { white: [], black: [] };
  const topColor = orientation === "white" ? "black" : "white";
  const bottomColor = orientation;
  const botName = `${DIFFICULTY_LABELS[difficulty]} Bot`;
  const nameFor = (color: "white" | "black") =>
    playerColor ? (color === playerColor ? "You" : botName) : undefined;

  return (
    <div
      className="flex min-h-0 flex-col items-center gap-2 overflow-hidden px-3 py-3 sm:px-4 sm:py-4"
      style={{ height: fitHeight }}
    >
      <div
        className="flex min-h-0 w-full max-w-[760px] flex-1 flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:justify-center"
        style={{ "--board-size": `${boardSize}px` } as React.CSSProperties}
      >
        <div className="relative flex min-h-0 w-full max-w-[560px] flex-1 flex-col">
          {/* Sizing probe: reports the full available area to useFitSquare without taking up
              layout space itself, so the visible content below can hug the board tightly and
              be centered as a group instead of being pushed apart by leftover flex space. */}
          <div ref={slotRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="flex h-full flex-col items-center justify-center gap-1">
            <div style={{ width: boardSize }}>
              <MaterialIndicator
                name={nameFor(topColor)}
                advantage={topColor === "white" ? whiteAdvantage : -whiteAdvantage}
                captured={captured[topColor]}
              />
            </div>
            {fen ? (
              <div className="relative" style={{ width: boardSize, height: boardSize }}>
                <Chessboard
                  key={boardKey}
                  options={{
                    position: fen,
                    pieces: boardPieces,
                    onPieceDrop: handleDrop,
                    onSquareClick: handleSquareClick,
                    canDragPiece,
                    onPieceDrag: handlePieceDrag,
                    onPieceDragCancel: handlePieceDragCancel,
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
              <div
                className="flex animate-pulse items-center justify-center rounded-lg border border-panel-border bg-panel text-muted"
                style={{ width: boardSize, height: boardSize }}
              >
                Initializing engine…
              </div>
            )}
            <div style={{ width: boardSize }}>
              <MaterialIndicator
                name={nameFor(bottomColor)}
                advantage={bottomColor === "white" ? whiteAdvantage : -whiteAdvantage}
                captured={captured[bottomColor]}
              />
            </div>
          </div>
        </div>
        {fen ? (
          <div className="flex w-full max-w-[560px] shrink-0 flex-col gap-2 sm:w-[200px] sm:self-center">
            <div className="shrink-0">
              <StatusBanner
                loading={!fen}
                thinking={botThinking}
                check={isCheck && !gameOverText}
                status={status}
              />
            </div>
            <div className="flex h-32 shrink-0 flex-col overflow-hidden rounded-lg border border-panel-border bg-panel p-2 text-sm">
              <h2 className="mb-1 shrink-0 font-display text-sm text-foreground">Moves</h2>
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
                gameOver={!!gameOverText}
                onNewBot={handleReset}
                onRematch={startGame}
                onResign={() => setConfirmingResign(true)}
                resignDisabled={!!gameOverText}
                onUndo={handleUndo}
                undoDisabled={!canUndo}
                onFlip={() => setBoardFlipped((f) => !f)}
              />
            ) : (
              <GameSetup
                difficulty={difficulty}
                setDifficulty={setDifficulty}
                sideChoice={sideChoice}
                setSideChoice={setSideChoice}
                onPlay={startGame}
              />
            )}
          </div>
        ) : null}
      </div>
      {confirmingResign ? (
        <ConfirmDialog
          message="Are you sure you want to resign?"
          confirmLabel="Resign"
          onConfirm={() => {
            handleResign();
            setConfirmingResign(false);
          }}
          onCancel={() => setConfirmingResign(false)}
        />
      ) : null}
    </div>
  );
}
