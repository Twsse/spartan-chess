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

/** Best-effort human-readable reason for game end; ffish-es6 doesn't expose Termination via Board. */
function describeGameOver(board: Board): string {
  const result = board.result();
  const winner =
    result === "1-0" ? "White (Persians) win" : result === "0-1" ? "Black (Spartans) win" : "Draw";

  if (board.numberLegalMoves() === 0) {
    return board.isCheck() ? `Checkmate — ${winner}` : `Stalemate — ${winner}`;
  }
  if (board.isInsufficientMaterial()) {
    return `Insufficient material — ${winner}`;
  }
  return `Game over — ${winner}`;
}

export default function Home() {
  const ffishRef = useRef<FairyStockfish | null>(null);
  const boardRef = useRef<Board | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const [fen, setFen] = useState<string | null>(null);
  const [status, setStatus] = useState("Loading engine...");
  const [playerColor, setPlayerColor] = useState<PlayerColor | null>(null);
  const [botThinking, setBotThinking] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");
  const [moves, setMoves] = useState<string[]>([]);
  const [gameOverText, setGameOverText] = useState<string | null>(null);

  const refreshStatus = useCallback((board: Board) => {
    if (board.isGameOver()) {
      const reason = describeGameOver(board);
      setGameOverText(reason);
      setStatus(reason);
    } else {
      setGameOverText(null);
      setStatus(
        board.isCheck()
          ? `${board.turn() ? "White (Persians)" : "Black (Spartans)"} to move — check!`
          : `${board.turn() ? "White (Persians)" : "Black (Spartans)"} to move`,
      );
    }
  }, []);

  const recordMove = useCallback((board: Board, uciMove: string) => {
    const san = board.sanMove(uciMove);
    setMoves((prev) => [...prev, san]);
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
        recordMove(board, move);
        board.push(move);
        setFen(board.fen());
        refreshStatus(board);
      } finally {
        setBotThinking(false);
      }
    },
    [refreshStatus, recordMove, difficulty],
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
      recordMove(board, move);
      board.push(move);
      setFen(board.fen());
      refreshStatus(board);
      void triggerBotMove(board, playerColor);
      return true;
    },
    [refreshStatus, recordMove, triggerBotMove, playerColor, botThinking],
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

  const resetEngine = useCallback(() => {
    engineRef.current?.terminate();
    engineRef.current = new Engine();
  }, []);

  const startGame = useCallback(
    (color: PlayerColor) => {
      const board = boardRef.current;
      if (!board) return;
      resetEngine();
      board.reset();
      setFen(board.fen());
      setMoves([]);
      refreshStatus(board);
      setPlayerColor(color);
      void triggerBotMove(board, color);
    },
    [refreshStatus, resetEngine, triggerBotMove],
  );

  const handleReset = useCallback(() => {
    setPlayerColor(null);
    setBotThinking(false);
    setMoves([]);
    resetEngine();
    const board = boardRef.current;
    if (!board) return;
    board.reset();
    setFen(board.fen());
    refreshStatus(board);
  }, [refreshStatus, resetEngine]);

  return (
    <div className="flex flex-1 flex-col items-center gap-4 bg-zinc-50 px-3 py-6 sm:px-4 sm:py-10 dark:bg-black">
      <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Spartan Chess</h1>
      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        {playerColor ? (botThinking ? "Bot is thinking…" : status) : status}
      </p>
      {gameOverText ? (
        <div className="rounded-lg border border-black/[.08] bg-white px-5 py-3 text-center text-base font-semibold shadow-sm dark:border-white/[.145] dark:bg-zinc-900">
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
              }}
            />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center text-zinc-500">
              Loading engine…
            </div>
          )}
        </div>
        {playerColor ? (
          <div className="w-full max-w-[560px] rounded-lg border border-black/[.08] bg-white p-3 text-sm sm:max-w-[200px] sm:shrink-0 dark:border-white/[.145] dark:bg-zinc-900">
            <h2 className="mb-2 font-semibold">Moves</h2>
            {moves.length === 0 ? (
              <p className="text-zinc-500">No moves yet</p>
            ) : (
              <ol className="grid grid-cols-[auto_1fr_1fr] gap-x-2 gap-y-1">
                {Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => (
                  <li key={i} className="contents">
                    <span className="text-zinc-500">{i + 1}.</span>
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
                    ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                    : "border-black/[.08] hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.08]"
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
