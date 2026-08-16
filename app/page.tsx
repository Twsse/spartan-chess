"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import type { PieceDropHandlerArgs, PieceHandlerArgs } from "react-chessboard";
import type { Board, FairyStockfish } from "ffish-es6";
import { loadFfish } from "@/lib/ffish-client";
import { DIFFICULTY_PRESETS, Engine, type DifficultyLevel } from "@/lib/engine-client";
import { boardPieces } from "@/components/spartan-pieces";

const VARIANT = "spartan";

type PlayerColor = "white" | "black";

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export default function Home() {
  const ffishRef = useRef<FairyStockfish | null>(null);
  const boardRef = useRef<Board | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const [fen, setFen] = useState<string | null>(null);
  const [status, setStatus] = useState("Loading engine...");
  const [playerColor, setPlayerColor] = useState<PlayerColor | null>(null);
  const [botThinking, setBotThinking] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");

  const refreshStatus = useCallback((board: Board) => {
    if (board.isGameOver()) {
      setStatus(`Game over — ${board.result()}`);
    } else if (board.isCheck()) {
      setStatus(`${board.turn() ? "White (Persians)" : "Black (Spartans)"} to move — check!`);
    } else {
      setStatus(`${board.turn() ? "White (Persians)" : "Black (Spartans)"} to move`);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadFfish().then((ffish) => {
      if (cancelled) return;
      ffishRef.current = ffish;
      const board = new ffish.Board(VARIANT);
      boardRef.current = board;
      setFen(board.fen());
      refreshStatus(board);
    });
    engineRef.current = new Engine();
    return () => {
      cancelled = true;
      engineRef.current?.terminate();
    };
  }, [refreshStatus]);

  const triggerBotMove = useCallback(
    async (board: Board, color: PlayerColor) => {
      const engine = engineRef.current;
      if (!engine || board.isGameOver()) return;
      const botIsWhite = color === "black";
      if (board.turn() !== botIsWhite) return;

      setBotThinking(true);
      try {
        const move = await engine.bestMove(board.fen(), DIFFICULTY_PRESETS[difficulty]);
        if (boardRef.current !== board || board.isGameOver()) return;
        board.push(move);
        setFen(board.fen());
        refreshStatus(board);
      } finally {
        setBotThinking(false);
      }
    },
    [refreshStatus, difficulty],
  );

  const handleDrop = useCallback(
    ({ sourceSquare, targetSquare }: PieceDropHandlerArgs) => {
      const board = boardRef.current;
      if (!board || !targetSquare || !playerColor || board.isGameOver() || botThinking) return false;

      const prefix = `${sourceSquare}${targetSquare}`;
      const candidates = board
        .legalMoves()
        .split(" ")
        .filter((m) => m.startsWith(prefix));
      if (candidates.length === 0) return false;

      // Multiple candidates only happens on promotion; default to queen.
      const move = candidates.find((m) => m.endsWith("q")) ?? candidates[0];
      board.push(move);
      setFen(board.fen());
      refreshStatus(board);
      void triggerBotMove(board, playerColor);
      return true;
    },
    [refreshStatus, triggerBotMove, playerColor, botThinking],
  );

  const canDragPiece = useCallback(
    ({ piece }: PieceHandlerArgs) => {
      const board = boardRef.current;
      if (!board || !playerColor || board.isGameOver() || botThinking) return false;
      const isWhitePiece = piece.pieceType.startsWith("w");
      const isPlayerPiece = (playerColor === "white") === isWhitePiece;
      return board.turn() === isWhitePiece && isPlayerPiece;
    },
    [playerColor, botThinking],
  );

  const startGame = useCallback(
    (color: PlayerColor) => {
      const board = boardRef.current;
      if (!board) return;
      board.reset();
      setFen(board.fen());
      refreshStatus(board);
      setPlayerColor(color);
      void triggerBotMove(board, color);
    },
    [refreshStatus, triggerBotMove],
  );

  const handleReset = useCallback(() => {
    setPlayerColor(null);
    setBotThinking(false);
    const board = boardRef.current;
    if (!board) return;
    board.reset();
    setFen(board.fen());
    refreshStatus(board);
  }, [refreshStatus]);

  return (
    <div className="flex flex-1 flex-col items-center gap-4 bg-zinc-50 px-4 py-10 dark:bg-black">
      <h1 className="text-2xl font-semibold tracking-tight">Spartan Chess</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {playerColor ? (botThinking ? "Bot is thinking…" : status) : status}
      </p>
      <div className="w-full max-w-[560px]">
        {fen ? (
          <Chessboard
            options={{
              position: fen,
              pieces: boardPieces,
              onPieceDrop: handleDrop,
              canDragPiece,
              boardOrientation: playerColor ?? "white",
            }}
          />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center text-zinc-500">
            Loading engine…
          </div>
        )}
      </div>
      {fen && !playerColor ? (
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-2">
            {(Object.keys(DIFFICULTY_LABELS) as DifficultyLevel[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                aria-pressed={difficulty === level}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  difficulty === level
                    ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                    : "border-black/[.08] hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.08]"
                }`}
              >
                {DIFFICULTY_LABELS[level]}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => startGame("white")}
              className="rounded-full border border-black/[.08] px-5 py-2 text-sm font-medium transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.08]"
            >
              Play as White (Persians)
            </button>
            <button
              type="button"
              onClick={() => startGame("black")}
              className="rounded-full border border-black/[.08] px-5 py-2 text-sm font-medium transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.08]"
            >
              Play as Black (Spartans)
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleReset}
          className="rounded-full border border-black/[.08] px-5 py-2 text-sm font-medium transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.08]"
        >
          New game
        </button>
      )}
    </div>
  );
}
