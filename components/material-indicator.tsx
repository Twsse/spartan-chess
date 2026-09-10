import { boardPieces } from "@/components/spartan-pieces";
import type { CapturedGroup } from "@/lib/material";

const ICON_SIZE = 16;
/** Same-type captures overlap by 50% of the icon size; different types get a small gap. */
const ICON_OVERLAP = ICON_SIZE / 2;
const GROUP_GAP = 3;

type MaterialIndicatorProps = {
  /** Player/bot label for this side, e.g. "You" or "Easy Bot". Omitted before a game starts. */
  name?: string;
  /** Points this side is ahead by. The "+N" text only renders when this is positive. */
  advantage: number;
  /** Pieces this side has captured, most valuable first. Always shown, win or lose. */
  captured: CapturedGroup[];
};

/**
 * Fixed-height captured-pieces strip for one side, meant to sit directly above or below the
 * board on its left edge. Always occupies the same height so the board never shifts when a
 * lead appears, changes, or disappears.
 *
 * The Spartan piece art (public/pieces/*.svg) is drawn in near-white gradients meant to sit
 * on the board's dark bronze square — on the page's own off-white background it nearly
 * disappears, so captured icons get a small strip of that same dark-square color behind them
 * rather than reusing the (white/near-white) panel color used elsewhere on the page.
 */
export function MaterialIndicator({ name, advantage, captured }: MaterialIndicatorProps) {
  return (
    <div className="flex h-5 items-center gap-1.5 pl-1 text-xs font-semibold text-foreground">
      {name ? <span className="truncate">{name}</span> : null}
      {captured.length > 0 ? (
        <div
          className="flex items-center rounded px-1"
          style={{ height: ICON_SIZE + 4, backgroundColor: "#a9713f" }}
        >
          {captured.map((group, gi) => (
            <div
              key={group.code}
              className="flex"
              style={{ height: ICON_SIZE, marginLeft: gi > 0 ? GROUP_GAP : 0 }}
            >
              {Array.from({ length: group.count }, (_, i) => {
                const Icon = boardPieces[group.code];
                return (
                  <div
                    key={i}
                    style={{
                      width: ICON_SIZE,
                      height: ICON_SIZE,
                      marginLeft: i > 0 ? -ICON_OVERLAP : 0,
                    }}
                  >
                    {Icon ? <Icon /> : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
      {advantage > 0 ? <span>+{advantage}</span> : null}
    </div>
  );
}
