"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import type { Board } from "ffish-es6";
import type { PieceDropHandlerArgs, PieceHandlerArgs } from "react-chessboard";
import { loadFfish } from "@/lib/ffish-client";

const VARIANT = "spartan";

export type MiniBoardPiece = {
  square: string;
  /** FEN piece letter: uppercase = white, lowercase = black (e.g. "h" hoplite, "K" white king). */
  piece: string;
};

export type MiniBoardSetup = {
  /** Starting square of the piece the learner controls. */
  demoSquare: string;
  /** Lowercase FEN letter for the demonstrated piece, e.g. "h", "k", "g", "w", "c", "l". */
  demoPiece: string;
  /** Extra pieces on the board — capture targets, blockers, etc. Pass a stable/memoized setup object. */
  extraPieces?: MiniBoardPiece[];
};

/**
 * ffish-es6 doesn't require either side to have a king to compute legalMoves()/push() for a
 * custom position in this variant, so the board only ever holds the piece(s) the setup asks
 * for — no placeholder kings parked out of the way.
 */
function buildFen(setup: MiniBoardSetup): string {
  const pieces: MiniBoardPiece[] = [
    { square: setup.demoSquare, piece: setup.demoPiece },
    ...(setup.extraPieces ?? []),
  ];

  const files = "abcdefgh";
  const grid: string[][] = Array.from({ length: 8 }, () => Array(8).fill(""));
  for (const { square, piece } of pieces) {
    const file = files.indexOf(square[0]);
    const rank = Number(square[1]) - 1;
    grid[rank][file] = piece;
  }

  const boardField = grid
    .slice()
    .reverse()
    .map((rank) => {
      let row = "";
      let empty = 0;
      for (const cell of rank) {
        if (!cell) {
          empty += 1;
          continue;
        }
        if (empty) row += empty;
        empty = 0;
        row += cell;
      }
      if (empty) row += empty;
      return row;
    })
    .join("/");

  return `${boardField} b - - 0 1`;
}

/**
 * A piece's legal moves from `square`, as UCI strings, restricted to squares `isAllowed`
 * accepts (if given). Promotion moves (5 chars, e.g. "d2d1q") are excluded unless
 * `allowPromotion` is set — most of the tutorial teaches movement, not promotion, and
 * letting the hoplite reach the back rank there would silently swap it for a different
 * piece mid-drill. The one round that *is* about promotion opts back in explicitly.
 */
function movesFrom(
  board: Board,
  square: string,
  isAllowed?: (square: string) => boolean,
  allowPromotion?: boolean,
): string[] {
  return board
    .legalMoves()
    .split(" ")
    .filter((m) => {
      if (!m.startsWith(square)) return false;
      if (!allowPromotion && m.length !== 4) return false;
      return !isAllowed || isAllowed(m.slice(2, 4));
    });
}

function targetsFrom(
  board: Board,
  square: string,
  isAllowed?: (square: string) => boolean,
  allowPromotion?: boolean,
): string[] {
  return Array.from(new Set(movesFrom(board, square, isAllowed, allowPromotion).map((m) => m.slice(2, 4))));
}

/** Forces the side to move back to black — the demo piece is always black and moves
 * every turn, but ffish flips the side to move after every push(). */
function keepBlackToMove(fen: string): string {
  const fields = fen.split(" ");
  fields[1] = "b";
  return fields.join(" ");
}

export type PendingPromotion = { from: string; to: string; options: string[] };

export type MiniBoardOptions = {
  onMove?: (from: string, to: string) => void;
  /**
   * Keeps the demo piece permanently "selected" so its legal targets are always shown
   * and any target square can be clicked directly, with no separate select-then-move
   * step. Used by the tutorial, which only ever has one piece on the board anyway.
   */
  autoSelect?: boolean;
  /** Only squares this returns true for are ever offered as a legal target, live in the UI. */
  isAllowedTarget?: (square: string) => boolean;
  /** Lets the demo piece promote (and surfaces a choice via pendingPromotion) instead of
   * having every promoting move filtered out. */
  allowPromotion?: boolean;
};

/**
 * Runs an isolated ffish Board holding just one interactive piece (plus whatever
 * extra pieces the setup asks for), for the movement tutorial's single-piece drills.
 * Independent of GameProvider/lib/game-context.tsx — never touches the real game state.
 */
export function useMiniBoard(setup: MiniBoardSetup, options: MiniBoardOptions = {}) {
  const { onMove, autoSelect = false, isAllowedTarget, allowPromotion = false } = options;
  const boardRef = useRef<Board | null>(null);
  const [fen, setFen] = useState<string | null>(null);
  const [pieceSquare, setPieceSquare] = useState(setup.demoSquare);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalTargets, setLegalTargets] = useState<string[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [prevSetup, setPrevSetup] = useState(setup);
  const effectiveSelected = autoSelect ? pieceSquare : selectedSquare;

  if (setup !== prevSetup) {
    setPrevSetup(setup);
    setFen(null);
    setPieceSquare(setup.demoSquare);
    setSelectedSquare(null);
    setLegalTargets([]);
    setPendingPromotion(null);
  }

  useEffect(() => {
    let cancelled = false;
    const previousBoard = boardRef.current;
    boardRef.current = null;

    loadFfish().then((ffish) => {
      previousBoard?.delete();
      if (cancelled) return;
      const board = new ffish.Board(VARIANT, buildFen(setup));
      boardRef.current = board;
      setFen(board.fen());
    });

    return () => {
      cancelled = true;
    };
  }, [setup]);

  useEffect(() => {
    return () => {
      boardRef.current?.delete();
      boardRef.current = null;
    };
  }, []);

  useEffect(() => {
    const board = boardRef.current;
    if (!board || !effectiveSelected) {
      setLegalTargets([]);
      return;
    }
    setLegalTargets(targetsFrom(board, effectiveSelected, isAllowedTarget, allowPromotion));
  }, [effectiveSelected, fen, isAllowedTarget, allowPromotion]);

  const applyMove = useCallback(
    (move: string) => {
      const board = boardRef.current;
      if (!board) return;
      const from = move.slice(0, 2);
      const to = move.slice(2, 4);
      board.push(move);
      board.setFen(keepBlackToMove(board.fen()));
      setFen(board.fen());
      setPieceSquare(to);
      if (autoSelect) {
        // Set alongside pieceSquare (rather than leaving it to the effect above) so a
        // listener reading both together never sees legalTargets for the square just left.
        setLegalTargets(targetsFrom(board, to, isAllowedTarget, allowPromotion));
      } else {
        // Selection is being cleared below, so the dots should disappear immediately too —
        // otherwise they'd flash the *new* square's targets for one frame before the
        // dedicated effect (which only reacts to effectiveSelected) catches up and clears them.
        setLegalTargets([]);
        setSelectedSquare(null);
      }
      setPendingPromotion(null);
      onMove?.(from, to);
    },
    [isAllowedTarget, allowPromotion, autoSelect, onMove],
  );

  const handleSquareClick = useCallback(
    (square: string) => {
      const board = boardRef.current;
      if (!board || pendingPromotion) return;

      if (effectiveSelected) {
        if (square === effectiveSelected) {
          if (!autoSelect) setSelectedSquare(null);
          return;
        }
        const prefix = `${effectiveSelected}${square}`;
        const matches = movesFrom(board, effectiveSelected, isAllowedTarget, allowPromotion).filter(
          (m) => m.startsWith(prefix),
        );
        if (matches.length === 1) {
          applyMove(matches[0]);
          return;
        }
        if (matches.length > 1) {
          setPendingPromotion({ from: effectiveSelected, to: square, options: matches.map((m) => m.slice(4)) });
          return;
        }
        if (!autoSelect) setSelectedSquare(square === pieceSquare ? square : null);
        return;
      }

      if (square === pieceSquare) {
        setSelectedSquare(square);
      }
    },
    [effectiveSelected, pieceSquare, autoSelect, isAllowedTarget, allowPromotion, applyMove, pendingPromotion],
  );

  const confirmPromotion = useCallback(
    (option: string) => {
      if (!pendingPromotion) return;
      applyMove(`${pendingPromotion.from}${pendingPromotion.to}${option}`);
    },
    [pendingPromotion, applyMove],
  );

  const cancelPromotion = useCallback(() => setPendingPromotion(null), []);

  const handleDrop = useCallback(
    ({ sourceSquare, targetSquare }: PieceDropHandlerArgs) => {
      const board = boardRef.current;
      if (!board || !targetSquare || pendingPromotion) return false;
      const prefix = `${sourceSquare}${targetSquare}`;
      const matches = movesFrom(board, sourceSquare, isAllowedTarget, allowPromotion).filter((m) =>
        m.startsWith(prefix),
      );
      if (matches.length === 0) return false;
      if (matches.length > 1) {
        setPendingPromotion({ from: sourceSquare, to: targetSquare, options: matches.map((m) => m.slice(4)) });
        return false;
      }
      applyMove(matches[0]);
      return true;
    },
    [isAllowedTarget, allowPromotion, applyMove, pendingPromotion],
  );

  const canDragPiece = useCallback(
    ({ square }: PieceHandlerArgs) => !pendingPromotion && square === pieceSquare,
    [pieceSquare, pendingPromotion],
  );

  const handlePieceDrag = useCallback(
    ({ square }: PieceHandlerArgs) => {
      if (!autoSelect && square === pieceSquare) setSelectedSquare(square);
    },
    [autoSelect, pieceSquare],
  );

  const handlePieceDragCancel = useCallback(() => {
    if (!autoSelect) setSelectedSquare(null);
  }, [autoSelect]);

  return {
    fen,
    pieceSquare,
    selectedSquare: effectiveSelected,
    legalTargets,
    handleSquareClick,
    handleDrop,
    canDragPiece,
    handlePieceDrag,
    handlePieceDragCancel,
    pendingPromotion,
    confirmPromotion,
    cancelPromotion,
  };
}
