"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { PieceDropHandlerArgs, PieceHandlerArgs, SquareHandlerArgs } from "react-chessboard";
import type { Board, FairyStockfish } from "ffish-es6";
import { loadFfish } from "@/lib/ffish-client";
import { DIFFICULTY_PRESETS, Engine, type DifficultyLevel } from "@/lib/engine-client";

const VARIANT = "spartan";

type PlayerColor = "white" | "black";
export type SideChoice = PlayerColor | "random";
type LastMove = { from: string; to: string };
type PendingPromotion = { sourceSquare: string; targetSquare: string; options: string[] };

/** Splits a UCI move like "e7e8q" into its from/to squares, ignoring any promotion suffix. */
function parseUci(uciMove: string): LastMove {
  return { from: uciMove.slice(0, 2), to: uciMove.slice(2, 4) };
}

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

interface GameContextValue {
  fen: string | null;
  status: string;
  /** Set when the ffish/engine WASM failed to load; the board never becomes playable. */
  engineError: string | null;
  playerColor: PlayerColor | null;
  botThinking: boolean;
  difficulty: DifficultyLevel;
  setDifficulty: (level: DifficultyLevel) => void;
  sideChoice: SideChoice;
  setSideChoice: (choice: SideChoice) => void;
  moves: string[];
  /** Bumped whenever a game starts; use as the Chessboard's `key` to force a clean remount. */
  boardKey: number;
  gameOverText: string | null;
  isCheck: boolean;
  lastMove: LastMove | null;
  canUndo: boolean;
  handleDrop: (args: PieceDropHandlerArgs) => boolean;
  canDragPiece: (args: PieceHandlerArgs) => boolean;
  handlePieceDrag: (args: PieceHandlerArgs) => void;
  handlePieceDragCancel: () => void;
  selectedSquare: string | null;
  legalTargets: string[];
  handleSquareClick: (args: SquareHandlerArgs) => void;
  pendingPromotion: PendingPromotion | null;
  confirmPromotion: (option: string) => void;
  cancelPromotion: () => void;
  startGame: () => void;
  handleReset: () => void;
  handleResign: () => void;
  handleUndo: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const ffishRef = useRef<FairyStockfish | null>(null);
  const boardRef = useRef<Board | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const [fen, setFen] = useState<string | null>(null);
  const [status, setStatus] = useState("Loading engine...");
  const [engineError, setEngineError] = useState<string | null>(null);
  const [playerColor, setPlayerColor] = useState<PlayerColor | null>(null);
  const [botThinking, setBotThinking] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");
  const [sideChoice, setSideChoice] = useState<SideChoice>("white");
  const [boardKey, setBoardKey] = useState(0);
  const [moves, setMoves] = useState<string[]>([]);
  const [uciMoves, setUciMoves] = useState<string[]>([]);
  const [gameOverText, setGameOverText] = useState<string | null>(null);
  const [resignedText, setResignedText] = useState<string | null>(null);
  const [isCheck, setIsCheck] = useState(false);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const resignedRef = useRef(false);
  // Bumped by resetEngine() (called on every new/reset game, and when navigating away mid-search)
  // so a triggerBotMove() call in flight against a now-abandoned Engine instance can recognize
  // its result is stale and skip applying it or touching botThinking, instead of racing whichever
  // search actually replaced it.
  const searchGenerationRef = useRef(0);
  const playerColorRef = useRef<PlayerColor | null>(null);
  useEffect(() => {
    playerColorRef.current = playerColor;
  }, [playerColor]);

  const lastMove = uciMoves.length > 0 ? parseUci(uciMoves[uciMoves.length - 1]) : null;

  // Reads playerColor via a ref (not the closed-over state) and takes no dependencies, so
  // this function's identity never changes. react-chessboard memoizes its internal drag-start
  // handler on unrelated deps (the board position, not this callback), so it can keep calling
  // a stale copy of onPieceDrag across renders — reading live state through a ref, rather than
  // relying on getting a fresh closure, is what keeps drag-start's own-piece check correct.
  const isOwnPiece = useCallback((pieceType: string) => {
    const board = boardRef.current;
    const playerColor = playerColorRef.current;
    if (!board || !playerColor) return false;
    const isWhitePiece = pieceType.startsWith("w");
    const isPlayerPiece = (playerColor === "white") === isWhitePiece;
    return board.turn() === isWhitePiece && isPlayerPiece;
  }, []);

  const [legalTargets, setLegalTargets] = useState<string[]>([]);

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

  const refreshStatus = useCallback((board: Board) => {
    setIsCheck(board.isCheck());
    if (board.isGameOver()) {
      const reason = describeGameOver(board);
      setGameOverText(reason);
      setStatus(reason);
    } else {
      setGameOverText(null);
      setStatus(`${board.turn() ? "White (Persians)" : "Black (Spartans)"} to move`);
    }
  }, []);

  const recordMove = useCallback((board: Board, uciMove: string) => {
    const san = board.sanMove(uciMove);
    setMoves((prev) => [...prev, san]);
    setUciMoves((prev) => [...prev, uciMove]);
  }, []);

  // The ffish WASM download and the Stockfish Web Worker are only needed on the Play page —
  // don't pay that cost just to render About/Rules/Tutorial/etc. `shouldInit` latches true the
  // first time the user reaches "/" and then stays true, so this only ever boots once per
  // session (GameProvider itself never unmounts — it's mounted once in the root layout so game
  // state survives navigating away and back).
  const pathname = usePathname();
  const [shouldInit, setShouldInit] = useState(pathname === "/");
  // Adjusting state during render (rather than in an effect) is the React-sanctioned way to
  // latch this the instant "/" is reached, without an extra render/effect round-trip — safe
  // from a re-render loop because the condition can only ever flip false -> true once.
  if (!shouldInit && pathname === "/") {
    setShouldInit(true);
  }

  useEffect(() => {
    if (!shouldInit) return;
    let cancelled = false;
    loadFfish()
      .then((ffish) => {
        if (cancelled) return;
        ffishRef.current = ffish;
        const board = new ffish.Board(VARIANT);
        boardRef.current = board;
        setFen(board.fen());
        refreshStatus(board);
      })
      .catch(() => {
        if (!cancelled) setEngineError("Couldn't load the chess engine. Please reload the page.");
      });
    engineRef.current = new Engine();
    return () => {
      cancelled = true;
      engineRef.current?.terminate();
    };
  }, [shouldInit, refreshStatus]);

  // This engine is pthread/SharedArrayBuffer-based (see CLAUDE.md) — a background tab's worker
  // threads can get throttled or suspended by the browser mid-search, and if that suspension
  // lands mid-lock it can deadlock the whole tab, requiring a hard reload (confirmed much more
  // reproducible on Windows Chrome than macOS Chrome). Cutting the search short the instant the
  // tab is hidden minimizes how long it's left running while backgrounded, shrinking that window.
  useEffect(() => {
    if (!shouldInit) return;
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") engineRef.current?.stop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [shouldInit]);

  const triggerBotMove = useCallback(
    async (board: Board, color: PlayerColor) => {
      const engine = engineRef.current;
      if (!engine || board.isGameOver() || resignedRef.current) return;
      const botIsWhite = color === "black";
      if (board.turn() !== botIsWhite) return;

      const generation = searchGenerationRef.current;
      setBotThinking(true);
      try {
        const move = await engine.bestMove(board.fen(), DIFFICULTY_PRESETS[difficulty]);
        if (searchGenerationRef.current !== generation) return;
        if (boardRef.current !== board || board.isGameOver() || resignedRef.current) return;
        recordMove(board, move);
        board.push(move);
        setFen(board.fen());
        refreshStatus(board);
      } catch {
        // A generation mismatch means this search was cancelled (e.g. by navigating away) rather
        // than genuinely failing — nothing to report, the search that superseded it owns the UI now.
        if (searchGenerationRef.current !== generation) return;
        if (boardRef.current === board) {
          setStatus("The bot ran into a problem and couldn't move. Try Undo or start a new game.");
        }
      } finally {
        if (searchGenerationRef.current === generation) setBotThinking(false);
      }
    },
    [refreshStatus, recordMove, difficulty],
  );

  const applyMove = useCallback(
    (board: Board, move: string) => {
      recordMove(board, move);
      board.push(move);
      setFen(board.fen());
      refreshStatus(board);
      if (playerColor) void triggerBotMove(board, playerColor);
    },
    [refreshStatus, recordMove, triggerBotMove, playerColor],
  );

  const handleDrop = useCallback(
    ({ sourceSquare, targetSquare }: PieceDropHandlerArgs) => {
      const board = boardRef.current;
      if (
        !board ||
        !targetSquare ||
        !playerColor ||
        board.isGameOver() ||
        botThinking ||
        resignedText
      )
        return false;

      setSelectedSquare(null);
      const prefix = `${sourceSquare}${targetSquare}`;
      const candidates = board
        .legalMoves()
        .split(" ")
        .filter((m) => m.startsWith(prefix));
      if (candidates.length === 0) return false;

      if (candidates.length > 1) {
        // Multiple candidates only happens on promotion; ask which piece.
        setPendingPromotion({
          sourceSquare,
          targetSquare,
          options: candidates.map((m) => m.slice(prefix.length)),
        });
        return false;
      }

      applyMove(board, candidates[0]);
      return true;
    },
    [applyMove, playerColor, botThinking, resignedText],
  );

  const confirmPromotion = useCallback(
    (option: string) => {
      const board = boardRef.current;
      if (!board || !pendingPromotion) return;
      const move = `${pendingPromotion.sourceSquare}${pendingPromotion.targetSquare}${option}`;
      setPendingPromotion(null);
      applyMove(board, move);
    },
    [applyMove, pendingPromotion],
  );

  const cancelPromotion = useCallback(() => {
    setPendingPromotion(null);
  }, []);

  const canDragPiece = useCallback(
    ({ piece }: PieceHandlerArgs) => {
      const board = boardRef.current;
      if (!board || board.isGameOver() || botThinking || resignedText) return false;
      return isOwnPiece(piece.pieceType);
    },
    [botThinking, resignedText, isOwnPiece],
  );

  const handlePieceDrag = useCallback(
    ({ piece, square }: PieceHandlerArgs) => {
      if (isOwnPiece(piece.pieceType)) setSelectedSquare(square);
    },
    [isOwnPiece],
  );

  const handlePieceDragCancel = useCallback(() => {
    setSelectedSquare(null);
  }, []);

  const handleSquareClick = useCallback(
    ({ piece, square }: SquareHandlerArgs) => {
      const board = boardRef.current;
      if (
        !board ||
        !playerColor ||
        board.isGameOver() ||
        botThinking ||
        resignedText ||
        pendingPromotion
      )
        return;

      if (selectedSquare) {
        if (square === selectedSquare) {
          setSelectedSquare(null);
          return;
        }

        const prefix = `${selectedSquare}${square}`;
        const candidates = board
          .legalMoves()
          .split(" ")
          .filter((m) => m.startsWith(prefix));
        if (candidates.length > 0) {
          setSelectedSquare(null);
          if (candidates.length > 1) {
            setPendingPromotion({
              sourceSquare: selectedSquare,
              targetSquare: square,
              options: candidates.map((m) => m.slice(prefix.length)),
            });
          } else {
            applyMove(board, candidates[0]);
          }
          return;
        }

        setSelectedSquare(piece && isOwnPiece(piece.pieceType) ? square : null);
        return;
      }

      if (piece && isOwnPiece(piece.pieceType)) {
        setSelectedSquare(square);
      }
    },
    [playerColor, botThinking, resignedText, pendingPromotion, selectedSquare, applyMove, isOwnPiece],
  );

  const resetEngine = useCallback(() => {
    searchGenerationRef.current += 1;
    engineRef.current?.terminate();
    engineRef.current = new Engine();
  }, []);

  // Cancel any active search the instant the user leaves Play, and resume it on return.
  // The engine is a pthread/SharedArrayBuffer-based wasm build (see CLAUDE.md) — leaving a search
  // running unattended through a route change's heavy React commit is the same class of risk the
  // visibilitychange handler above guards against for tab-backgrounding, and has been reproduced
  // as a full renderer hang on Windows Chrome. stop() alone can't be trusted to recover a wedged
  // worker (it depends on the same message loop that might be the thing that's stuck), so this
  // hard-terminates and replaces the worker via resetEngine() rather than trying to nurse it back.
  // Only acts when a search is actually in flight (botThinking) — an idle, already-initialized
  // engine isn't at risk and doesn't need re-warming on every navigation.
  const prevPathnameRef = useRef(pathname);
  useEffect(() => {
    if (!shouldInit) return;
    const prevPathname = prevPathnameRef.current;
    prevPathnameRef.current = pathname;
    if (prevPathname === pathname) return;

    if (pathname !== "/") {
      if (botThinking) resetEngine();
      return;
    }

    const board = boardRef.current;
    if (board && playerColor) void triggerBotMove(board, playerColor);
  }, [pathname, shouldInit, botThinking, playerColor, resetEngine, triggerBotMove]);

  const startGame = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const color: PlayerColor =
      sideChoice === "random" ? (Math.random() < 0.5 ? "white" : "black") : sideChoice;
    resetEngine();
    board.reset();
    setFen(board.fen());
    setMoves([]);
    setUciMoves([]);
    resignedRef.current = false;
    setResignedText(null);
    setPendingPromotion(null);
    setSelectedSquare(null);
    refreshStatus(board);
    setPlayerColor(color);
    // Force a clean remount of the Chessboard: react-chessboard can otherwise hang on to
    // drag-start handlers bound during the previous render pass (e.g. from before playerColor
    // was set on the very first game), leaving the first drag of a new game unresponsive until
    // some other interaction (like a click) forces it to pick up the latest closures.
    setBoardKey((k) => k + 1);
    void triggerBotMove(board, color);
  }, [refreshStatus, resetEngine, triggerBotMove, sideChoice]);

  const handleReset = useCallback(() => {
    setPlayerColor(null);
    setBotThinking(false);
    setMoves([]);
    setUciMoves([]);
    resignedRef.current = false;
    setResignedText(null);
    setPendingPromotion(null);
    setSelectedSquare(null);
    resetEngine();
    const board = boardRef.current;
    if (!board) return;
    board.reset();
    setFen(board.fen());
    refreshStatus(board);
  }, [refreshStatus, resetEngine]);

  const handleResign = useCallback(() => {
    const board = boardRef.current;
    if (!board || !playerColor || board.isGameOver() || resignedRef.current) return;
    const winner = playerColor === "white" ? "Black (Spartans)" : "White (Persians)";
    resignedRef.current = true;
    setSelectedSquare(null);
    setResignedText(`${winner} win by resignation`);
  }, [playerColor]);

  const handleUndo = useCallback(() => {
    const board = boardRef.current;
    if (!board || !playerColor || botThinking || resignedText || moves.length === 0) return;

    setSelectedSquare(null);
    if (moves.length === 1) {
      board.pop();
      setMoves([]);
      setUciMoves([]);
    } else {
      board.pop();
      board.pop();
      setMoves((prev) => prev.slice(0, -2));
      setUciMoves((prev) => prev.slice(0, -2));
    }
    setFen(board.fen());
    refreshStatus(board);
  }, [playerColor, botThinking, resignedText, moves.length, refreshStatus]);

  return (
    <GameContext.Provider
      value={{
        fen,
        status: resignedText ?? status,
        engineError,
        playerColor,
        botThinking,
        difficulty,
        setDifficulty,
        sideChoice,
        setSideChoice,
        moves,
        boardKey,
        gameOverText: resignedText ?? gameOverText,
        isCheck,
        lastMove,
        canUndo: moves.length > 0 && !botThinking && !resignedText,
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
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const value = useContext(GameContext);
  if (!value) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return value;
}
