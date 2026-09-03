/** Squares occupied by any piece, parsed from a position FEN's board field. */
export function occupiedSquares(fen: string): Set<string> {
  const files = "abcdefgh";
  const boardField = fen.split(" ")[0];
  const occupied = new Set<string>();

  boardField.split("/").forEach((rankStr, rankIndex) => {
    const rank = 8 - rankIndex;
    let file = 0;
    for (const ch of rankStr) {
      if (/\d/.test(ch)) {
        file += Number(ch);
      } else {
        occupied.add(`${files[file]}${rank}`);
        file += 1;
      }
    }
  });

  return occupied;
}
