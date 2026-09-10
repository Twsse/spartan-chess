import type { ReactNode } from "react";
import { defaultPieces } from "react-chessboard";
import type { DifficultyLevel } from "@/lib/engine-client";
import type { SideChoice } from "@/lib/game-context";
import { ICON_PROPS } from "@/components/game-controls";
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

function SideOption({
  label,
  selected,
  onClick,
  children,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      title={label}
      className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
        selected
          ? "border-bronze bg-bronze text-bronze-contrast"
          : "border-panel-border text-foreground hover:bg-sand"
      }`}
    >
      {children}
    </button>
  );
}

type GameSetupProps = {
  difficulty: DifficultyLevel;
  setDifficulty: (level: DifficultyLevel) => void;
  sideChoice: SideChoice;
  setSideChoice: (choice: SideChoice) => void;
  onPlay: () => void;
};

/** Sidebar setup box: difficulty pills, side selection, then a Play button that starts the game. */
export function GameSetup({
  difficulty,
  setDifficulty,
  sideChoice,
  setSideChoice,
  onPlay,
}: GameSetupProps) {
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
        <SideOption label="Play as White" selected={sideChoice === "white"} onClick={() => setSideChoice("white")}>
          <span className="block h-6 w-6">{defaultPieces.wP({})}</span>
        </SideOption>
        <SideOption label="Random side" selected={sideChoice === "random"} onClick={() => setSideChoice("random")}>
          <RandomIcon />
        </SideOption>
        <SideOption label="Play as Spartan" selected={sideChoice === "black"} onClick={() => setSideChoice("black")}>
          <span className="block h-6 w-6">{boardPieces.bH({})}</span>
        </SideOption>
      </div>
      <button
        type="button"
        onClick={onPlay}
        className="rounded-lg bg-play py-3 text-base font-semibold text-play-contrast shadow-sm transition-colors hover:bg-play-dark"
      >
        Play
      </button>
    </div>
  );
}
