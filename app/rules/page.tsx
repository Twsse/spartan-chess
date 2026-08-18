import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rules — Spartan Chess",
  description: "How to play Spartan chess: army composition, piece movement, and win conditions.",
};

const PIECES = [
  {
    name: "King",
    detail:
      "Moves exactly like the orthodox chess king, one square in any direction. Spartans have two.",
  },
  {
    name: "Hoplite",
    detail:
      "The Spartan pawn. Moves diagonally forward (one or two squares on its first move, jumping over any piece in between) but captures orthogonally forward — the reverse of an orthodox pawn.",
  },
  {
    name: "General",
    detail:
      "Moves as a rook combined with a king: any number of squares orthogonally, or one square diagonally.",
  },
  {
    name: "Warlord",
    detail:
      "Moves as a bishop combined with a knight: any number of squares diagonally, or a knight-style leap in a 2×1 rectangle.",
  },
  {
    name: "Captain",
    detail: "Moves one or two squares in any direction orthogonally, jumping over pieces if needed.",
  },
  {
    name: "Lieutenant",
    detail:
      "Moves one or two squares in any direction diagonally, or one square sideways (without capturing), jumping over pieces if needed.",
  },
];

export default function RulesPage() {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">Rules</h1>
        <p className="text-sm text-muted">
          Spartan chess is an asymmetric variant: Persians (White) play a standard chess army,
          while Spartans (Black) field a smaller, unusual force built around two kings.
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Armies</h2>
        <p className="text-sm leading-relaxed text-foreground">
          <strong>Persians (White):</strong> the standard chess pieces and pawns, in the usual
          orthodox setup.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          <strong>Spartans (Black):</strong> two kings, eight hoplites, one warlord, one general,
          two lieutenants, and two captains.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">How the pieces move</h2>
        <dl className="flex flex-col divide-y divide-panel-border">
          {PIECES.map((piece) => (
            <div key={piece.name} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
              <dt className="font-semibold text-foreground">{piece.name}</dt>
              <dd className="text-sm leading-relaxed text-muted">{piece.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Special rules</h2>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-foreground">
          <li>Persians (White) always move first.</li>
          <li>Spartans cannot castle.</li>
          <li>There is no en passant.</li>
          <li>Pawns and hoplites promote upon reaching the eighth rank.</li>
          <li>
            <strong>Check immunity:</strong> while both Spartan kings are in play, neither can be
            put in check individually — only duple-check (below) threatens them.
          </li>
          <li>
            <strong>Duple-check:</strong> when both Spartan kings are attacked simultaneously.
          </li>
          <li>
            <strong>Win condition:</strong> capture one Spartan king and checkmate the other, or
            place both Spartan kings under simultaneous attack such that neither can be removed
            from attack on the next move.
          </li>
        </ul>
      </section>

      <p className="text-xs text-muted">
        Source:{" "}
        <a
          href="https://www.pychess.org/variants/spartan"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-bronze"
        >
          pychess.org/variants/spartan
        </a>
      </p>
    </div>
  );
}
