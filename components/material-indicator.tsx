type MaterialIndicatorProps = {
  /** Points this side is ahead by. Renders nothing (but keeps its space) when 0 or negative. */
  advantage: number;
};

/**
 * Fixed-height "+N" strip for one side, meant to sit directly above or below the board on its
 * left edge. Always occupies the same height so the board never shifts when a lead appears,
 * changes, or disappears.
 */
export function MaterialIndicator({ advantage }: MaterialIndicatorProps) {
  return (
    <div className="flex h-5 items-center pl-1 text-xs font-semibold text-foreground">
      {advantage > 0 ? <span>+{advantage}</span> : null}
    </div>
  );
}
