import type { Metadata } from "next";
import { PieceGuideGrid } from "@/components/piece-guide-grid";

export const metadata: Metadata = {
  title: "Piece Guide — Spartan Chess",
  description: "The Spartan army's pieces, including the king: how each one moves and what role it plays.",
};

export default function PiecesPage() {
  return (
    <div className="mx-auto flex w-full max-w-[880px] flex-col gap-8 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">Piece Guide</h1>
        <p className="text-sm text-muted">
          The Spartan army keeps the king but swaps every other piece for one of five unique
          ones, each moving along a familiar pattern crossed with another — here&apos;s how they
          work and what they&apos;re good for.
        </p>
      </div>

      <PieceGuideGrid />

      <p className="text-xs text-muted">
        Piece values, used by the in-game material-advantage indicator: Hoplite 1, Lieutenant 3,
        Captain 3, General 7, Warlord 8, King 2 each. The full Spartan army totals 39 points —
        the same as the Persians&apos; standard 8 pawns, 2 knights, 2 bishops, 2 rooks, and a
        queen.
      </p>

      <p className="text-xs text-muted">
        Full rules, army composition, and win conditions are on the{" "}
        <a href="/rules" className="underline hover:text-bronze">
          Rules
        </a>{" "}
        page.
      </p>
    </div>
  );
}
