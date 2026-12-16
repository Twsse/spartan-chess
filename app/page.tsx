"use client";

import { useState } from "react";
import { Chessboard } from "react-chessboard";
import { useGame } from "@/lib/game-context";
import { boardPieces } from "@/components/spartan-pieces";
import { StatusBanner } from "@/components/status-banner";
import { GameControls } from "@/components/game-controls";
import { GameSetup } from "@/components/game-setup";
import { MaterialIndicator } from "@/components/material-indicator";
import { materialDiff, capturedPieces } from "@/lib/material";
import { occupiedSquares } from "@/lib/fen";
import { PROMOTION_PIECE_LETTERS } from "@/lib/spartan-pieces";
import { DIFFICULTY_LABELS } from "@/lib/engine-client";
import { useFitSquare } from "@/lib/use-fit-square";
import { useViewportFitHeight } from "@/lib/use-viewport-fit-height";
import { MovesPanel } from "@/components/moves-panel";

const LAST_MOVE_SQUARE_STYLE = { backgroundColor: "rgba(139, 94, 52, 0.35)" };
const SELECTED_SQUARE_STYLE = { backgroundColor: "rgba(196, 148, 68, 0.55)" };
const MOVE_TARGET_STYLE = {
  backgroundImage: "radial-gradient(circle, rgba(40, 30, 20, 0.35) 19%, transparent 20%)",
};
const CAPTURE_TARGET_STYLE = {
  boxShadow: "inset 0 0 0 4px rgba(40, 30, 20, 0.45)",
};
/** Vertical space the two MaterialIndicator strips take around the board: 2 × h-5 (20px) + 2 × gap-1 (4px). */
const INDICATOR_STRIPS_HEIGHT = 48;
/** react-chessboard's default coordinate font size, kept as-is on large (desktop) boards. */
const NOTATION_FONT_MAX = 13;
const NOTATION_FONT_MIN = 10;

export default function Home() {
  const {
    fen,
    status,
    engineError,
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
  const { slotRef, size: boardSize } = useFitSquare(160, INDICATOR_STRIPS_HEIGHT);
  const fitHeight = useViewportFitHeight({ fitOnMobile: true });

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
  // Coordinate labels shrink with the board (~3% of its width) so they stay proportionate on
  // phones; large boards keep the library's defaults. Small boards also tuck the labels tighter
  // into their corners: letters bottom-right, numbers top-left.
  const notationFontSize = Math.min(
    NOTATION_FONT_MAX,
    Math.max(NOTATION_FONT_MIN, Math.round(boardSize * 0.03)),
  );
  const compactNotation = notationFontSize < NOTATION_FONT_MAX;
  const alphaNotationStyle: React.CSSProperties = compactNotation
    ? { fontSize: notationFontSize, bottom: 0, right: 2 }
    : {};
  const numericNotationStyle: React.CSSProperties = compactNotation
    ? { fontSize: notationFontSize, top: 0, left: 1 }
    : {};
  const nameFor = (color: "white" | "black") =>
    playerColor ? (color === playerColor ? "You" : botName) : undefined;

  return (
    <div
      className="flex min-h-0 flex-col items-center gap-2 overflow-hidden px-1 py-2 sm:px-4 sm:py-4"
      style={{ height: fitHeight }}
    >
      <div className="flex min-h-0 w-full max-w-[760px] flex-1 flex-col items-center gap-3 sm:max-w-[calc(75dvh+216px)] sm:flex-row sm:gap-4 sm:items-stretch sm:justify-center">
        <div className="relative flex min-h-0 w-full max-w-[560px] flex-1 flex-col sm:max-w-[75dvh]">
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
                    alphaNotationStyle,
                    numericNotationStyle,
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
                className={`flex items-center justify-center rounded-lg border border-panel-border bg-panel p-4 text-center text-muted ${
                  engineError ? "" : "animate-pulse"
                }`}
                style={{ width: boardSize, height: boardSize }}
              >
                {engineError ?? "Initializing engine…"}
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
          <div className="flex w-full max-w-[560px] shrink-0 flex-col gap-1.5 sm:w-[200px] sm:gap-2 sm:self-center">
            {playerColor ? (
              <>
                <div className="shrink-0">
                  <StatusBanner
                    loading={!fen}
                    thinking={botThinking}
                    check={isCheck && !gameOverText}
                    status={status}
                  />
                </div>
                <MovesPanel moves={moves} />
                <GameControls
                  gameOver={!!gameOverText}
                  onNewBot={handleReset}
                  onRematch={startGame}
                  onResign={handleResign}
                  resignDisabled={!!gameOverText}
                  onUndo={handleUndo}
                  undoDisabled={!canUndo}
                  onFlip={() => setBoardFlipped((f) => !f)}
                />
              </>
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
    </div>
  );
}
