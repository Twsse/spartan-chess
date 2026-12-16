import { useState } from "react";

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

const BUTTON_BASE = "rounded-full px-3 py-1.5 text-sm font-medium transition-colors";
const NEUTRAL_BUTTON = `${BUTTON_BASE} border border-panel-border text-foreground hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent`;

/**
 * Resign button with an inline confirmation popover anchored above it, instead of a
 * full-screen modal — the rest of the controls (and the board) stay clickable while it's open.
 */
function ResignControl({ onResign, disabled }: { onResign: () => void; disabled: boolean }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="relative">
      <button type="button" onClick={() => setConfirming(true)} disabled={disabled} className={NEUTRAL_BUTTON}>
        Resign
      </button>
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
 * Mid-game: resign, undo, flip (labeled buttons). Once the game has ended (resignation or
 * otherwise), those are replaced with "New Bot" (back to setup) and "Rematch" (same
 * difficulty/side, start immediately) — flip has no use once play has stopped.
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
  if (gameOver) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg border border-panel-border bg-panel p-1.5 sm:p-2.5">
        <button type="button" onClick={onNewBot} className={NEUTRAL_BUTTON}>
          New Bot
        </button>
        <button
          type="button"
          onClick={onRematch}
          className="rounded-full bg-bronze px-3 py-1.5 text-sm font-semibold text-bronze-contrast transition-colors hover:bg-bronze-dark"
        >
          Rematch
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2 rounded-lg border border-panel-border bg-panel p-1.5 sm:p-2.5">
      <ResignControl onResign={onResign} disabled={resignDisabled} />
      <button type="button" onClick={onUndo} disabled={undoDisabled} className={NEUTRAL_BUTTON}>
        Undo
      </button>
      <button type="button" onClick={onFlip} className={NEUTRAL_BUTTON}>
        Flip
      </button>
    </div>
  );
}
