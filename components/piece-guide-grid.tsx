"use client";

import { boardPieces } from "@/components/spartan-pieces";

const SPARTAN_PIECES = [
  {
    key: "bK",
    name: "King",
    movement: "One square in any direction, same as in orthodox chess.",
    role: "The one piece both armies share unchanged — except Spartans field two of them. Losing either king to checkmate, or having both attacked at once with no way to save both (duple-check), ends the game.",
    value: "2 each (the pair is worth 4 together)",
  },
  {
    key: "bH",
    name: "Hoplite",
    movement:
      "Moves diagonally forward one or two squares (jumping over anything in the way on its first move), but captures straight ahead orthogonally — the reverse of an orthodox pawn.",
    role: "The Spartan front line. Because it defends the squares it moves through rather than the ones it attacks, hoplites form a strong diagonal wall but need support to actually take anything.",
    value: "1",
  },
  {
    key: "bG",
    name: "General",
    movement: "Any number of squares orthogonally, or one square diagonally — a rook combined with a king.",
    role: "The Spartans' heavy piece and best all-round attacker, equally happy dominating an open file or supporting a king up close.",
    value: "7",
  },
  {
    key: "bW",
    name: "Warlord",
    movement:
      "Any number of squares diagonally, or a knight-style leap in a 2×1 rectangle — a bishop combined with a knight.",
    role: "The long-range threat of the army. It covers diagonals like a bishop while its knight jump lets it reach squares no bishop ever could, making it hard to trap or block out.",
    value: "8",
  },
  {
    key: "bC",
    name: "Captain",
    movement: "One or two squares in any direction orthogonally, jumping over pieces if needed.",
    role: "A short-range but flexible defender, useful for shoring up weak squares around the two kings that a General or Warlord would be too valuable to tie down for.",
    value: "3",
  },
  {
    key: "bL",
    name: "Lieutenant",
    movement:
      "One or two squares in any direction diagonally, or one square sideways without capturing, jumping over pieces if needed.",
    role: "The Captain's diagonal counterpart — fills in the gaps hoplites leave behind and helps escort a king out of a pin.",
    value: "3",
  },
];

export function PieceGuideGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {SPARTAN_PIECES.map((piece) => {
        const renderPiece = boardPieces[piece.key as keyof typeof boardPieces];
        return (
          <div
            key={piece.key}
            className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5"
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 shrink-0">
                {renderPiece?.({ fill: "#8b5e34", square: piece.key })}
              </div>
              <div className="flex flex-1 items-center justify-between gap-2">
                <h2 className="font-display text-lg text-foreground">{piece.name}</h2>
                <span className="rounded-full border border-panel-border px-2 py-0.5 text-xs font-medium text-muted">
                  Value: {piece.value}
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-foreground">
              <strong>Movement:</strong> {piece.movement}
            </p>
            <p className="text-sm leading-relaxed text-muted">
              <strong>Role:</strong> {piece.role}
            </p>
          </div>
        );
      })}
    </div>
  );
}
