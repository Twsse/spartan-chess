"use client";

const VARIANT = "spartan";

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

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker("/engine/uci-worker.js");
      this.worker.onmessage = (e: MessageEvent<string>) => this.handleLine(e.data);
    }
    return this.worker;
  }

  private handleLine(line: string) {
    if (line.startsWith("bestmove")) {
      const move = line.split(" ")[1];
      this.pendingBestMove?.(move);
      this.pendingBestMove = null;
    }
  }

  private send(command: string) {
    this.ensureWorker().postMessage(command);
  }

  /** Boots the worker and runs the uci/isready handshake. Safe to call multiple times. */
  init(): Promise<void> {
    if (!this.ready) {
      this.ready = new Promise((resolve) => {
        const worker = this.ensureWorker();
        const onReady = (e: MessageEvent<string>) => {
          if (e.data !== "__ready__") return;
          worker.removeEventListener("message", onReady);
          const onUciOk = (e2: MessageEvent<string>) => {
            if (e2.data.trim() !== "uciok") return;
            worker.removeEventListener("message", onUciOk);
            this.send(`setoption name UCI_Variant value ${VARIANT}`);
            resolve();
          };
          worker.addEventListener("message", onUciOk);
          this.send("uci");
        };
        worker.addEventListener("message", onReady);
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

  /** Sets the position from a FEN and returns the engine's chosen move in UCI notation (e.g. "e2e4"). */
  async bestMove(fen: string, difficulty: EngineDifficulty): Promise<string> {
    await this.init();
    this.applyDifficulty(difficulty);
    this.send(`position fen ${fen}`);
    const movePromise = new Promise<string>((resolve) => {
      this.pendingBestMove = resolve;
    });
    this.send(`go movetime ${difficulty.movetimeMs}`);
    return movePromise;
  }

  terminate() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    this.pendingBestMove = null;
  }
}
