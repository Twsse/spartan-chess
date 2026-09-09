/**
 * Point values used for the material-advantage indicator. Persians (White) use standard
 * chess values. Spartans (Black) use this variant's official values (Hoplite 1, Lieutenant/
 * Captain 3, General 7, Warlord 8), which sum to 35 — 4 short of the Persian army's 39. The
 * extra king makes up the difference: each Spartan king counts as 2 points (their king pair
 * is worth 4 together), while the Persian king, like in orthodox chess, counts as 0.
 */
const PIECE_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  h: 1,
  l: 3,
  c: 3,
  g: 7,
  w: 8,
};

/** Point value of a single FEN board character (0 for the Persian king). */
function pointValue(ch: string): number {
  if (ch === "k") return 2;
  if (ch === "K") return 0;
  return PIECE_VALUES[ch.toLowerCase()] ?? 0;
}

/** White's material lead in points, from a position FEN (negative means Black leads). */
export function materialDiff(fen: string): number {
  const boardField = fen.split(" ")[0];
  let diff = 0;
  for (const ch of boardField) {
    const value = pointValue(ch);
    if (!value) continue;
    diff += ch === ch.toLowerCase() ? -value : value;
  }
  return diff;
}

/** Each army's starting piece counts (capturable pieces only — kings are never captured). */
const START_COUNTS: { white: Record<string, number>; black: Record<string, number> } = {
  white: { P: 8, N: 2, B: 2, R: 2, Q: 1 },
  black: { h: 8, l: 2, c: 2, g: 1, w: 1 },
};

export type CapturedGroup = {
  /** react-chessboard piece code, e.g. "wP" or "bH" — matches components/spartan-pieces.tsx. */
  code: string;
  count: number;
};

/** Current on-board counts of each capturable piece type, keyed by its FEN letter. */
function boardCounts(fen: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const ch of fen.split(" ")[0]) {
    if (/[a-zA-Z]/.test(ch)) counts[ch] = (counts[ch] ?? 0) + 1;
  }
  return counts;
}

/**
 * Pieces each side has captured from the other, from a position FEN — used to render the
 * captured-piece icons next to the material-advantage indicator. Sorted by descending point
 * value so the more significant captures lead.
 */
export function capturedPieces(fen: string): { white: CapturedGroup[]; black: CapturedGroup[] } {
  const onBoard = boardCounts(fen);
  const build = (start: Record<string, number>, colorPrefix: "w" | "b"): CapturedGroup[] =>
    Object.entries(start)
      .map(([letter, startCount]) => ({
        code: `${colorPrefix}${letter.toUpperCase()}`,
        count: startCount - (onBoard[letter] ?? 0),
      }))
      .filter((group) => group.count > 0)
      .sort((a, b) => pointValue(b.code[1].toLowerCase()) - pointValue(a.code[1].toLowerCase()));

  return {
    // Captured BY white = missing black pieces; captured BY black = missing white pieces.
    white: build(START_COUNTS.black, "b"),
    black: build(START_COUNTS.white, "w"),
  };
}
