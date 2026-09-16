"use client";

const VARIANT = "spartan";

/** Ceiling on the uci/isready handshake and on waiting for a move — the worker can hang with
 * no error event at all (e.g. SharedArrayBuffer unavailable because COOP/COEP headers are
 * missing), so a plain rejected promise from a worker error isn't enough on its own. */
const ENGINE_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: Promise<T>, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ENGINE_TIMEOUT_MS);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

export type EngineDifficulty = {
  /** Fairy-Stockfish `Skill Level` option (0-20, only used when strength is not limited by Elo). */
  skillLevel?: number;
  /** UCI_Elo target; when set, UCI_LimitStrength is enabled. */
  elo?: number;
  /** Search time budget per bot move, in ms. */
  movetimeMs: number;
};

export type DifficultyLevel = "easy" | "medium" | "hard";

/** Human-readable label for each difficulty, used for the setup pills and the bot's display name. */
export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/** Preset difficulty/strength mappings, selectable before a game starts. */
export const DIFFICULTY_PRESETS: Record<DifficultyLevel, EngineDifficulty> = {
  easy: { elo: 1320, movetimeMs: 500 },
  medium: { elo: 1800, movetimeMs: 1000 },
  hard: { skillLevel: 20, movetimeMs: 1500 },
};

/**
 * Wraps the dedicated Worker (public/engine/uci-worker.js) that hosts the
 * pthread-based fairy-stockfish-nnue.wasm engine, exposing a promise-based
 * UCI handshake instead of raw postMessage/onmessage text lines.
 */
export class Engine {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private pendingBestMove: ((move: string) => void) | null = null;
  private pendingBestMoveError: ((err: Error) => void) | null = null;

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker("/engine/uci-worker.js");
      this.worker.onmessage = (e: MessageEvent<string>) => this.handleLine(e.data);
      this.worker.onerror = () => this.handleWorkerError(new Error("Chess engine failed to load"));
    }
    return this.worker;
  }

  private handleLine(line: string) {
    if (line.startsWith("bestmove")) {
      const move = line.split(" ")[1];
      this.pendingBestMove?.(move);
      this.pendingBestMove = null;
      this.pendingBestMoveError = null;
    }
  }

  private handleWorkerError(err: Error) {
    this.pendingBestMoveError?.(err);
    this.pendingBestMove = null;
    this.pendingBestMoveError = null;
  }

  private send(command: string) {
    this.ensureWorker().postMessage(command);
  }

  /** Boots the worker and runs the uci/isready handshake. Safe to call multiple times.
   * Rejects (after ENGINE_TIMEOUT_MS) instead of hanging forever if the worker never responds. */
  init(): Promise<void> {
    if (!this.ready) {
      const handshake = new Promise<void>((resolve, reject) => {
        const worker = this.ensureWorker();
        worker.addEventListener("error", () => reject(new Error("Chess engine failed to load")), {
          once: true,
        });
        const onReady = (e: MessageEvent<string>) => {
          if (e.data !== "__ready__") return;
          worker.removeEventListener("message", onReady);
          const onUciOk = (e2: MessageEvent<string>) => {
            if (e2.data.trim() !== "uciok") return;
            worker.removeEventListener("message", onUciOk);
            this.send(`setoption name UCI_Variant value ${VARIANT}`);
            // Multi-threaded search buys negligible strength at these short movetimes but adds
            // extra pthread workers/lock contention — fewer threads means a smaller window for
            // a backgrounded tab's thread throttling to deadlock the search.
            this.send("setoption name Threads value 1");
            resolve();
          };
          worker.addEventListener("message", onUciOk);
          this.send("uci");
        };
        worker.addEventListener("message", onReady);
      });
      this.ready = withTimeout(handshake, "Chess engine timed out while starting up");
      // Allow a fresh init() attempt after a failure instead of caching the rejection forever.
      this.ready.catch(() => {
        this.ready = null;
      });
    }
    return this.ready;
  }

  private applyDifficulty(difficulty: EngineDifficulty) {
    if (difficulty.elo != null) {
      this.send("setoption name UCI_LimitStrength value true");
      this.send(`setoption name UCI_Elo value ${difficulty.elo}`);
    } else {
      this.send("setoption name UCI_LimitStrength value false");
      this.send(`setoption name Skill Level value ${difficulty.skillLevel ?? 20}`);
    }
  }

  /** Sets the position from a FEN and returns the engine's chosen move in UCI notation (e.g.
   * "e2e4"). Rejects instead of hanging forever if the engine never replies.
   * Only one search may be active on a given Engine instance at a time — callers must await
   * (or cancel via terminate()) a prior bestMove() before starting another. */
  async bestMove(fen: string, difficulty: EngineDifficulty): Promise<string> {
    if (this.pendingBestMove) {
      throw new Error("Engine.bestMove() called while a search is already in progress");
    }
    await this.init();
    this.applyDifficulty(difficulty);
    this.send(`position fen ${fen}`);
    const movePromise = new Promise<string>((resolve, reject) => {
      this.pendingBestMove = resolve;
      this.pendingBestMoveError = reject;
    });
    this.send(`go movetime ${difficulty.movetimeMs}`);
    return withTimeout(movePromise, "Chess engine timed out while thinking");
  }

  /** Cuts a search short (the engine replies with its best move so far, resolving the pending
   * bestMove() promise as normal). Call this as soon as the tab is backgrounded — see the
   * visibilitychange handler in game-context.tsx for why: this engine is pthread/SharedArrayBuffer-
   * based, and a background tab's worker threads can get throttled or suspended by the browser
   * mid-search, mid-lock. The shorter the window a search is left running while hidden, the less
   * chance of that suspension landing inside a critical section and deadlocking the whole tab. */
  stop() {
    if (this.pendingBestMove) this.send("stop");
  }

  /** Hard-kills the worker (and with it, the pthread pool the wasm engine spun up) regardless of
   * whatever internal state it's in — unlike stop(), which just posts a "stop" UCI command and
   * relies on the worker's message loop still being responsive to answer it. Immediately rejects
   * any in-flight bestMove() instead of leaving it to the ENGINE_TIMEOUT_MS timeout, so callers
   * find out right away that their search was cancelled. */
  terminate() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    this.pendingBestMoveError?.(new Error("Chess engine was terminated"));
    this.pendingBestMove = null;
    this.pendingBestMoveError = null;
  }
}
