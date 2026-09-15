/** Maps a UCI promotion suffix letter to the board-piece-code letter used by
 * components/spartan-pieces.tsx (e.g. "q" -> "Q", the Spartan-specific "g" -> "G"). */
export const PROMOTION_PIECE_LETTERS: Record<string, string> = {
  q: "Q",
  r: "R",
  b: "B",
  n: "N",
  c: "C",
  l: "L",
  w: "W",
  g: "G",
  k: "K",
};

/** Shared Spartan piece metadata — used by both the piece guide and the movement tutorial. */
export type SpartanPieceInfo = {
  /** Board piece code, as used by components/spartan-pieces.tsx and react-chessboard. */
  key: "bK" | "bH" | "bG" | "bW" | "bC" | "bL";
  /** Lowercase FEN letter ffish-es6 uses for this piece in the spartan variant. */
  fenLetter: "k" | "h" | "g" | "w" | "c" | "l";
  name: string;
  movement: string;
  role: string;
  value: string;
};

/** "King x 2" -> "King", for use in a sentence. */
export function shortName(name: string): string {
  return name.replace(/\s*x\s*\d+$/i, "");
}

export const SPARTAN_PIECES: SpartanPieceInfo[] = [
  {
    key: "bK",
    fenLetter: "k",
    name: "King x 2",
    movement: "One square in any direction, same as in orthodox chess.",
    role: "The one piece both armies share unchanged — except Spartans field two of them. Losing either king to checkmate, or having both attacked at once with no way to save both (duple-check), ends the game.",
    value: "The extra king is worth 4",
  },
  {
    key: "bH",
    fenLetter: "h",
    name: "Hoplite x 8",
    movement:
      "Moves diagonally forward one or two squares (jumping over anything in the way on its first move), but captures straight ahead orthogonally — the reverse of an orthodox pawn.",
    role: "The Spartan front line. Because it defends the squares it moves through rather than the ones it attacks, hoplites form a strong diagonal wall but need support to actually take anything.",
    value: "1",
  },
  {
    key: "bG",
    fenLetter: "g",
    name: "General x 1",
    movement: "Any number of squares orthogonally, or one square diagonally — a rook combined with a king.",
    role: "The Spartans' heavy piece and best all-round attacker, equally happy dominating an open file or supporting a king up close.",
    value: "7",
  },
  {
    key: "bW",
    fenLetter: "w",
    name: "Warlord x 1",
    movement: "Any number of squares diagonally, or a knight-style leap in a 2×1 rectangle — a bishop combined with a knight.",
    role: "The long-range threat of the army. It covers diagonals like a bishop while its knight jump lets it reach squares no bishop ever could, making it hard to trap or block out.",
    value: "8",
  },
  {
    key: "bC",
    fenLetter: "c",
    name: "Captain x 2",
    movement: "One or two squares in any direction orthogonally, jumping over pieces if needed.",
    role: "A short-range but flexible defender, useful for shoring up weak squares around the two kings that a General or Warlord would be too valuable to tie down for.",
    value: "3",
  },
  {
    key: "bL",
    fenLetter: "l",
    name: "Lieutenant x 2",
    movement: "One or two squares in any direction diagonally, or one square sideways without capturing, jumping over pieces if needed.",
    role: "The Captain's diagonal counterpart — fills in the gaps hoplites leave behind and helps escort a king out of a pin.",
    value: "3",
  },
];
