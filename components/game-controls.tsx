import { useState, type ReactNode } from "react";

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

function RematchIcon() {
  return (
    <svg {...ICON_PROPS} aria-hidden="true">
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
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

/**
 * Resign button with an inline confirmation popover anchored above it, instead of a
 * full-screen modal — the rest of the controls (and the board) stay clickable while it's open.
 */
function ResignControl({ onResign, disabled }: { onResign: () => void; disabled: boolean }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="relative">
      <IconButton label="Resign" onClick={() => setConfirming(true)} disabled={disabled}>
        <ResignIcon />
      </IconButton>
      {confirming ? (
        <div className="absolute bottom-full left-1/2 z-20 mb-2 w-52 -translate-x-1/2 rounded-lg border border-panel-border bg-panel p-3 text-center shadow-lg">
          <p className="mb-3 text-sm font-medium text-foreground">Are you sure you want to resign?</p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="flex-1 rounded-full border border-panel-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-sand"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                onResign();
              }}
              className="flex-1 rounded-full bg-danger px-3 py-1.5 text-xs font-semibold text-danger-contrast transition-colors hover:bg-danger-dark"
            >
              Resign
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

type GameControlsProps = {
  gameOver: boolean;
  onNewBot: () => void;
  onRematch: () => void;
  onResign: () => void;
  resignDisabled: boolean;
  onUndo: () => void;
  undoDisabled: boolean;
  onFlip: () => void;
};

/**
 * Compact icon control panel. Mid-game: resign, undo, flip. Once the game has ended
 * (resignation or otherwise), resign/undo are replaced with "new bot" (back to setup)
 * and "rematch" (same difficulty/side, start immediately).
 */
export function GameControls({
  gameOver,
  onNewBot,
  onRematch,
  onResign,
  resignDisabled,
  onUndo,
  undoDisabled,
  onFlip,
}: GameControlsProps) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-lg border border-panel-border bg-panel p-2.5">
      {gameOver ? (
        <>
          <IconButton label="New bot" onClick={onNewBot}>
            <NewGameIcon />
          </IconButton>
          <IconButton label="Rematch" onClick={onRematch}>
            <RematchIcon />
          </IconButton>
        </>
      ) : (
        <>
          <ResignControl onResign={onResign} disabled={resignDisabled} />
          <IconButton label="Undo" onClick={onUndo} disabled={undoDisabled}>
            <UndoIcon />
          </IconButton>
        </>
      )}
      <IconButton label="Flip board" onClick={onFlip}>
        <FlipIcon />
      </IconButton>
    </div>
  );
}
