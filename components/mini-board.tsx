"use client";

import { Chessboard } from "react-chessboard";
import { boardPieces } from "@/components/spartan-pieces";
import { occupiedSquares } from "@/lib/fen";
import { useMiniBoard, type MiniBoardSetup } from "@/lib/mini-board";

const SELECTED_SQUARE_STYLE = { backgroundColor: "rgba(196, 148, 68, 0.55)" };
const MOVE_TARGET_STYLE = {
  backgroundImage: "radial-gradient(circle, rgba(40, 30, 20, 0.35) 19%, transparent 20%)",
};
const CAPTURE_TARGET_STYLE = {
  boxShadow: "inset 0 0 0 4px rgba(40, 30, 20, 0.45)",
};

/** A board showing a single interactive Spartan piece, for the movement tutorial. */
export function MiniBoard({
  setup,
  onMove,
}: {
  setup: MiniBoardSetup;
  onMove?: (from: string, to: string) => void;
}) {
  const { fen, selectedSquare, legalTargets, handleSquareClick } = useMiniBoard(setup, onMove);

  if (!fen) {
    return (
      <div className="flex aspect-square w-full animate-pulse items-center justify-center rounded-lg border border-panel-border bg-panel text-muted">
        Loading…
      </div>
    );
  }

  const occupied = occupiedSquares(fen);
  const squareStyles: Record<string, React.CSSProperties> = {};
  for (const square of legalTargets) {
    squareStyles[square] = occupied.has(square) ? CAPTURE_TARGET_STYLE : MOVE_TARGET_STYLE;
  }
  if (selectedSquare) {
    squareStyles[selectedSquare] = SELECTED_SQUARE_STYLE;
  }

  return (
    <Chessboard
      options={{
        position: fen,
        pieces: boardPieces,
        allowDragging: false,
        onSquareClick: ({ square }) => handleSquareClick(square),
        lightSquareStyle: { backgroundColor: "#e8dfcf" },
        darkSquareStyle: { backgroundColor: "#a9713f" },
        squareStyles,
      }}
    />
  );
}
