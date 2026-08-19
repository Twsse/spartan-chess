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
