"use client";

import { boardPieces } from "@/components/spartan-pieces";
import { SPARTAN_PIECES } from "@/lib/spartan-pieces";

export function PieceGuideGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {SPARTAN_PIECES.map((piece) => {
        const renderPiece = boardPieces[piece.key as keyof typeof boardPieces];
        return (
          <div key={piece.key} className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 shrink-0">{renderPiece?.({ fill: "#8b5e34", square: piece.key })}</div>
              <div className="flex flex-1 items-center justify-between gap-2">
                <h2 className="font-display text-lg text-foreground">{piece.name}</h2>
                <span className="rounded-full border border-panel-border px-2 py-0.5 text-xs font-medium text-muted">Value: {piece.value}</span>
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
