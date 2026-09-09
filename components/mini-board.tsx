"use client";

import { Chessboard } from "react-chessboard";
import { boardPieces } from "@/components/spartan-pieces";
import { occupiedSquares } from "@/lib/fen";
import { useMiniBoard, type MiniBoardOptions, type MiniBoardSetup } from "@/lib/mini-board";
import { PROMOTION_PIECE_LETTERS } from "@/lib/spartan-pieces";

const SELECTED_SQUARE_STYLE = { backgroundColor: "rgba(196, 148, 68, 0.55)" };
const MOVE_TARGET_STYLE = {
  backgroundImage: "radial-gradient(circle, rgba(40, 30, 20, 0.35) 19%, transparent 20%)",
};
const CAPTURE_TARGET_STYLE = {
  boxShadow: "inset 0 0 0 4px rgba(40, 30, 20, 0.45)",
};
/** A star icon can't also animate, so an occupied "star" square shows the real piece with
 * this ring instead — capturing it is the actual objective there, not a decorative extra. */
const OBJECTIVE_RING_STYLE = {
  boxShadow: "inset 0 0 0 4px #d4a548",
};

type MiniBoardProps = MiniBoardOptions & {
  setup: MiniBoardSetup;
  /** The tutorial's current objective square(s): a star icon if empty (move here), or the
   * real piece with a gold ring if occupied (capture this). */
  starSquare?: string | string[] | null;
};

/** A board showing a single interactive Spartan piece, for the movement tutorial. */
export function MiniBoard({ setup, starSquare, ...options }: MiniBoardProps) {
  const {
    fen,
    pieceSquare,
    selectedSquare,
    legalTargets,
    handleSquareClick,
    handleDrop,
    canDragPiece,
    handlePieceDrag,
    handlePieceDragCancel,
    pendingPromotion,
    confirmPromotion,
    cancelPromotion,
  } = useMiniBoard(setup, options);

  if (!fen) {
    return (
      <div className="flex aspect-square w-full animate-pulse items-center justify-center rounded-lg border border-panel-border bg-panel text-muted">
        Loading…
      </div>
    );
  }

  const starSquares = new Set(starSquare ? (Array.isArray(starSquare) ? starSquare : [starSquare]) : []);
  const occupied = occupiedSquares(fen);
  const squareStyles: Record<string, React.CSSProperties> = {};
  for (const square of legalTargets) {
    squareStyles[square] = occupied.has(square) ? CAPTURE_TARGET_STYLE : MOVE_TARGET_STYLE;
  }
  for (const square of starSquares) {
    if (occupied.has(square)) squareStyles[square] = OBJECTIVE_RING_STYLE;
  }
  if (selectedSquare) {
    squareStyles[selectedSquare] = SELECTED_SQUARE_STYLE;
  }

  return (
    <div className="relative">
      <Chessboard
        options={{
          position: fen,
          pieces: boardPieces,
          onPieceDrop: handleDrop,
          canDragPiece,
          onPieceDrag: handlePieceDrag,
          onPieceDragCancel: handlePieceDragCancel,
          boardOrientation: "black",
          onSquareClick: ({ square }) => handleSquareClick(square),
          lightSquareStyle: { backgroundColor: "#e8dfcf" },
          darkSquareStyle: { backgroundColor: "#a9713f" },
          squareStyles,
          // A star icon replaces the square's own piece art, which works fine for an empty
          // "move here" square but can't ever show a capture animation — you can't animate a
          // piece you're hiding. So an *occupied* star square (a capture objective) always
          // shows its real piece instead (flagged with OBJECTIVE_RING_STYLE above), and an
          // empty one only shows the star until the piece actually arrives there.
          squareRenderer: starSquares.size > 0
            ? ({ square, children }) => (
                <div style={{ width: "100%", height: "100%", position: "relative", ...squareStyles[square] }}>
                  {starSquares.has(square) && !occupied.has(square) && square !== pieceSquare ? (
                    <div
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      style={{ fontSize: "min(7vw, 32px)" }}
                    >
                      ⭐
                    </div>
                  ) : (
                    children
                  )}
                </div>
              )
            : undefined,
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
              const pieceCode = `b${PROMOTION_PIECE_LETTERS[option] ?? option.toUpperCase()}`;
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
  );
}
