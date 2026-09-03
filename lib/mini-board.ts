"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import type { Board } from "ffish-es6";
import { loadFfish } from "@/lib/ffish-client";

const VARIANT = "spartan";
/** Far corners to park the kings every position needs, kept out of the demo piece's way. */
const PARK_SQUARES = ["a1", "h1", "a8", "h8"];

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

function buildFen(setup: MiniBoardSetup): string {
  const pieces: MiniBoardPiece[] = [
    { square: setup.demoSquare, piece: setup.demoPiece },
    ...(setup.extraPieces ?? []),
  ];
  const usedSquares = new Set(pieces.map((p) => p.square));

  const park = (piece: string) => {
    const square = PARK_SQUARES.find((sq) => !usedSquares.has(sq));
    if (!square) throw new Error("No free square to park a required king");
    pieces.push({ square, piece });
    usedSquares.add(square);
  };

  if (setup.demoPiece !== "k" && !pieces.some((p) => p.piece === "k")) park("k");
  if (!pieces.some((p) => p.piece === "K")) park("K");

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
 * Runs an isolated ffish Board holding just one interactive piece (plus whatever
 * extra pieces the setup asks for), for the movement tutorial's single-piece drills.
 * Independent of GameProvider/lib/game-context.tsx — never touches the real game state.
 */
export function useMiniBoard(setup: MiniBoardSetup, onMove?: (from: string, to: string) => void) {
  const boardRef = useRef<Board | null>(null);
  const [fen, setFen] = useState<string | null>(null);
  const [pieceSquare, setPieceSquare] = useState(setup.demoSquare);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalTargets, setLegalTargets] = useState<string[]>([]);
  const [prevSetup, setPrevSetup] = useState(setup);

  if (setup !== prevSetup) {
    setPrevSetup(setup);
    setFen(null);
    setPieceSquare(setup.demoSquare);
    setSelectedSquare(null);
    setLegalTargets([]);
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
    if (!board || !selectedSquare) {
      setLegalTargets([]);
      return;
    }
    const targets = new Set<string>();
    for (const m of board.legalMoves().split(" ")) {
      if (m.startsWith(selectedSquare)) targets.add(m.slice(2, 4));
    }
    setLegalTargets(Array.from(targets));
  }, [selectedSquare, fen]);

  const handleSquareClick = useCallback(
    (square: string) => {
      const board = boardRef.current;
      if (!board) return;

      if (selectedSquare) {
        if (square === selectedSquare) {
          setSelectedSquare(null);
          return;
        }
        const prefix = `${selectedSquare}${square}`;
        const move = board
          .legalMoves()
          .split(" ")
          .find((m) => m.startsWith(prefix));
        if (move) {
          board.push(move);
          setFen(board.fen());
          setPieceSquare(square);
          setSelectedSquare(null);
          onMove?.(selectedSquare, square);
          return;
        }
        setSelectedSquare(square === pieceSquare ? square : null);
        return;
      }

      if (square === pieceSquare) {
        setSelectedSquare(square);
      }
    },
    [selectedSquare, pieceSquare, onMove],
  );

  return { fen, pieceSquare, selectedSquare, legalTargets, handleSquareClick };
}
