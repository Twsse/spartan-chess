import type { ReactNode } from "react";

export function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="group/tip relative">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        title={label}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-panel-border text-foreground transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      >
        {children}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-10 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-2 py-1 text-xs font-medium text-background opacity-0 transition-opacity group-hover/tip:opacity-100"
      >
        {label}
      </span>
    </div>
  );
}

export const ICON_PROPS = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function NewGameIcon() {
  return (
    <svg {...ICON_PROPS} aria-hidden="true">
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function ResignIcon() {
  return (
    <svg {...ICON_PROPS} aria-hidden="true">
      <path d="M6 21V4" />
      <path d="M6 4h11l-3 4 3 4H6" />
    </svg>
  );
}

function UndoIcon() {
  return (
    <svg {...ICON_PROPS} aria-hidden="true">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

function FlipIcon() {
  return (
    <svg {...ICON_PROPS} aria-hidden="true">
      <path d="M17 2.1 21 6l-4 3.9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <path d="M7 21.9 3 18l4-3.9" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

type GameControlsProps = {
  onNewGame: () => void;
  onResign: () => void;
  resignDisabled: boolean;
  onUndo: () => void;
  undoDisabled: boolean;
  onFlip: () => void;
};

/** Compact icon control panel: new game, resign, undo, flip board — in order of how often each is used. */
export function GameControls({
  onNewGame,
  onResign,
  resignDisabled,
  onUndo,
  undoDisabled,
  onFlip,
}: GameControlsProps) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-lg border border-panel-border bg-panel p-2.5">
      <IconButton label="New game" onClick={onNewGame}>
        <NewGameIcon />
      </IconButton>
      <IconButton label="Resign" onClick={onResign} disabled={resignDisabled}>
        <ResignIcon />
      </IconButton>
      <IconButton label="Undo" onClick={onUndo} disabled={undoDisabled}>
        <UndoIcon />
      </IconButton>
      <IconButton label="Flip board" onClick={onFlip}>
        <FlipIcon />
      </IconButton>
    </div>
  );
}
