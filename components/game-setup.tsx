import { defaultPieces } from "react-chessboard";
import type { DifficultyLevel } from "@/lib/engine-client";
import { IconButton, ICON_PROPS } from "@/components/game-controls";
import { boardPieces } from "@/components/spartan-pieces";

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

function RandomIcon() {
  return (
    <svg {...ICON_PROPS} fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" />
      <path d="M12 3a9 9 0 0 0 0 18Z" stroke="none" />
    </svg>
  );
}

type GameSetupProps = {
  difficulty: DifficultyLevel;
  setDifficulty: (level: DifficultyLevel) => void;
  onStart: (color: "white" | "black") => void;
};

/** Sidebar setup box: difficulty pills, then white / random / black to start. */
export function GameSetup({ difficulty, setDifficulty, onStart }: GameSetupProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-3">
      <div className="flex gap-2">
        {(Object.keys(DIFFICULTY_LABELS) as DifficultyLevel[]).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setDifficulty(level)}
            aria-pressed={difficulty === level}
            className={`flex-1 rounded-full border px-2 py-1.5 text-sm font-medium transition-colors ${
              difficulty === level
                ? "border-bronze bg-bronze text-bronze-contrast"
                : "border-panel-border text-foreground hover:bg-sand"
            }`}
          >
            {DIFFICULTY_LABELS[level]}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-center gap-2">
        <IconButton label="Play as White" onClick={() => onStart("white")}>
          <span className="block h-6 w-6">{defaultPieces.wP({})}</span>
        </IconButton>
        <IconButton
          label="Random side"
          onClick={() => onStart(Math.random() < 0.5 ? "white" : "black")}
        >
          <RandomIcon />
        </IconButton>
        <IconButton label="Play as Spartan" onClick={() => onStart("black")}>
          <span className="block h-6 w-6">{boardPieces.bH({})}</span>
        </IconButton>
      </div>
    </div>
  );
}
