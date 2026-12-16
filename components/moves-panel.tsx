import { useEffect, useRef } from "react";

type MovesPanelProps = {
  moves: string[];
};

const SCROLL_STEP = 120;

/**
 * Mobile: a single horizontally-scrollable line (plus arrow buttons) so move history never
 * grows the page's height. Desktop: the fuller multi-line grid. Same data, same component —
 * only the Tailwind breakpoint changes which markup is visible.
 */
export function MovesPanel({ moves }: MovesPanelProps) {
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    stripRef.current?.scrollTo({ left: stripRef.current.scrollWidth, behavior: "smooth" });
  }, [moves.length]);

  const pairs = Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => ({
    n: i + 1,
    white: moves[i * 2],
    black: moves[i * 2 + 1],
  }));

  return (
    <div className="flex shrink-0 flex-col overflow-hidden rounded-lg border border-panel-border bg-panel p-1.5 text-sm sm:h-[45dvh] sm:p-2">
      <h2 className="hidden shrink-0 font-display text-sm text-foreground sm:mb-1 sm:block">Moves</h2>
      {moves.length === 0 ? (
        <p className="text-muted">No moves yet</p>
      ) : (
        <>
          <div className="flex items-center gap-1 sm:hidden">
            <button
              type="button"
              aria-label="Scroll moves left"
              onClick={() => stripRef.current?.scrollBy({ left: -SCROLL_STEP, behavior: "smooth" })}
              className="shrink-0 rounded-full border border-panel-border px-1.5 py-0.5 text-muted hover:bg-sand hover:text-foreground"
            >
              ‹
            </button>
            <div ref={stripRef} className="scrollbar-none flex flex-1 gap-3 overflow-x-auto whitespace-nowrap">
              {pairs.map((p) => (
                <span key={p.n} className="shrink-0">
                  <span className="text-muted">{p.n}.</span> {p.white}
                  {p.black ? `-${p.black}` : ""}
                </span>
              ))}
            </div>
            <button
              type="button"
              aria-label="Scroll moves right"
              onClick={() => stripRef.current?.scrollBy({ left: SCROLL_STEP, behavior: "smooth" })}
              className="shrink-0 rounded-full border border-panel-border px-1.5 py-0.5 text-muted hover:bg-sand hover:text-foreground"
            >
              ›
            </button>
          </div>

          <ol className="hidden min-h-0 flex-1 grid-cols-[auto_1fr_1fr] content-start gap-x-2 gap-y-1 overflow-y-auto sm:grid">
            {pairs.map((p) => (
              <li key={p.n} className="contents">
                <span className="text-muted">{p.n}.</span>
                <span>{p.white}</span>
                <span>{p.black ?? ""}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
