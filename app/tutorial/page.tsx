"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MiniBoard } from "@/components/mini-board";
import { boardPieces } from "@/components/spartan-pieces";
import type { MiniBoardSetup } from "@/lib/mini-board";
import { SPARTAN_PIECES } from "@/lib/spartan-pieces";
import { useFitSquare } from "@/lib/use-fit-square";
import { useViewportFitHeight } from "@/lib/use-viewport-fit-height";

/** Each piece's real starting square in the Spartan setup (back two ranks:
 * lgkcckwl / hhhhhhhh), so the tutorial mirrors where it actually starts a game. */
const START_SQUARE: Record<string, string> = {
  k: "c8",
  h: "d7",
  g: "b8",
  w: "g8",
  c: "d8",
  l: "a8",
};

/**
 * Fixed, hand-picked star squares for the 5 pieces whose move pattern also covers their
 * capture pattern — the piece stays wherever it lands between stars (no reset, no
 * relocation), and since every one of these pieces can reach any square on an otherwise
 * empty board from anywhere else, every sequence here is always reachable no matter what
 * path the player takes to get there.
 */
const STAR_SEQUENCE: Record<string, string[]> = {
  k: ["d6", "f7", "h4"],
  g: ["b3", "g4", "e7"],
  w: ["f6", "c3", "h8"],
  c: ["d6", "g6", "e4"],
  l: ["c6", "a4", "e5"],
};

/**
 * The hoplite moves diagonally but captures straight ahead — a completely different pattern
 * from every other piece — so it gets its own fully scripted, deterministic 4-round drill
 * instead of the fixed-square chase above. All rounds allow free movement (every legal
 * square is clickable, same as everywhere else) rather than locking to one path:
 *   1. d7 -> f5   the diagonal double-jump, only available from its starting square
 *   2. d7 -> c6   (reset to d7) the ordinary single-square diagonal move
 *   3. d7 -> f5, then capture f4   (reset to d7) the pawn is visible from the start;
 *      ffish only offers the straight-ahead capture once the hoplite is actually on f5
 *   4. d7 -> ... -> any square on rank 1   walk to the back rank and promote
 */
const HOPLITE_ROUND1_TARGET = "f5";
const HOPLITE_ROUND2_TARGET = "c6";
const HOPLITE_ROUND3_CAPTURE = "f4";
/** Only the light squares of the back rank — a representative choice of promotion squares
 * rather than all 8, so it still reads as "pick one" without cluttering the whole row. */
const HOPLITE_ROUND4_STARS = ["b1", "d1", "f1", "h1"];
const HOPLITE_REQUIRED_STARS = 4;
/** react-chessboard's default move animation is 300ms; wait slightly longer than that before
 * remounting the board for the next round, so a completing (or reset-triggering) move's own
 * animation gets to finish playing instead of being cut off mid-flight. */
const HOPLITE_ANIMATION_MS = 320;

/** "King x 2" -> "King", for use in a sentence. */
function shortName(name: string): string {
  return name.replace(/\s*x\s*\d+$/i, "");
}

/** Whether the hoplite could still reach `to` from `from` via pure diagonal-forward moves
 * (it never moves backward, so once a move makes a target's rank or file unreachable, it's
 * unreachable for good). Used to detect "moved past the star" and trigger a reset. */
function hopliteCanReach(from: string, to: string): boolean {
  const rankDiff = Number(from[1]) - Number(to[1]);
  if (rankDiff < 0) return false;
  const fileDiff = Math.abs(from.charCodeAt(0) - to.charCodeAt(0));
  return fileDiff <= rankDiff;
}

type Phase = "intro" | "playing" | "piece-done" | "all-done";

export default function TutorialPage() {
  const { slotRef, size: boardSize } = useFitSquare();
  const fitHeight = useViewportFitHeight();
  const [pieceIndex, setPieceIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("intro");
  const [stars, setStars] = useState(0);
  /** Bumped to force the hoplite back to its starting square mid-round, without touching
   * `stars` — used when it moves somewhere the round's target is no longer reachable from. */
  const [hopliteResetKey, setHopliteResetKey] = useState(0);

  const piece = SPARTAN_PIECES[pieceIndex];
  const PieceIcon = boardPieces[piece.key];
  const isHoplite = piece.fenLetter === "h";
  const requiredStars = isHoplite ? HOPLITE_REQUIRED_STARS : 3;

  // Split into two separately-memoized setups (rather than one memo keyed on everything)
  // so a non-hoplite piece's setup object reference never changes between stars — it should
  // stay wherever it lands — while the hoplite's changes exactly when a round resets or
  // advances it on purpose. See the comment on STAR_SEQUENCE/HOPLITE_* above.
  const nonHopliteSetup = useMemo<MiniBoardSetup>(
    () => ({ demoSquare: START_SQUARE[piece.fenLetter], demoPiece: piece.fenLetter }),
    [piece.fenLetter],
  );
  const hopliteSetup = useMemo<MiniBoardSetup>(() => {
    if (stars === 2) {
      // The capture-demo pawn is visible from the start of the round, not just once the
      // hoplite reaches f5 — ffish naturally only offers the f5-f4 capture once it's there.
      return { demoSquare: "d7", demoPiece: "h", extraPieces: [{ square: HOPLITE_ROUND3_CAPTURE, piece: "P" }] };
    }
    // Rounds 1, 2, and 4 all start fresh from the hoplite's real starting square.
    return { demoSquare: "d7", demoPiece: "h" };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stars, hopliteResetKey]);
  const setup = isHoplite ? hopliteSetup : nonHopliteSetup;

  const starTarget = isHoplite
    ? stars === 0
      ? HOPLITE_ROUND1_TARGET
      : stars === 1
        ? HOPLITE_ROUND2_TARGET
        : stars === 2
          ? HOPLITE_ROUND3_CAPTURE
          : stars === 3
            ? HOPLITE_ROUND4_STARS
            : null
    : (STAR_SEQUENCE[piece.fenLetter]?.[stars] ?? null);

  const handleStart = () => {
    setStars(0);
    setPhase("playing");
  };

  const handleMove = (_from: string, to: string) => {
    if (isHoplite) {
      // Advancing a round or resetting both remount the mini-board onto a fresh position,
      // which would otherwise cut off this move's own slide/capture animation mid-flight —
      // delay just long enough (react-chessboard's default animation is 300ms) for it to
      // finish playing first.
      if (stars === 0) {
        if (to === HOPLITE_ROUND1_TARGET) setTimeout(() => setStars(1), HOPLITE_ANIMATION_MS);
        else if (!hopliteCanReach(to, HOPLITE_ROUND1_TARGET))
          setTimeout(() => setHopliteResetKey((k) => k + 1), HOPLITE_ANIMATION_MS);
        return;
      }
      if (stars === 1) {
        if (to === HOPLITE_ROUND2_TARGET) setTimeout(() => setStars(2), HOPLITE_ANIMATION_MS);
        else if (!hopliteCanReach(to, HOPLITE_ROUND2_TARGET))
          setTimeout(() => setHopliteResetKey((k) => k + 1), HOPLITE_ANIMATION_MS);
        return;
      }
      if (stars === 2) {
        if (to === HOPLITE_ROUND3_CAPTURE) setTimeout(() => setStars(3), HOPLITE_ANIMATION_MS);
        // f5 is the only square that can capture f4, so that's the waypoint to check.
        else if (!hopliteCanReach(to, "f5")) setTimeout(() => setHopliteResetKey((k) => k + 1), HOPLITE_ANIMATION_MS);
        return;
      }
      // Round 4: any intermediate diagonal move just continues the walk; only actually
      // reaching the back rank (which always promotes) finishes the drill.
      if (stars === 3 && to[1] === "1") {
        setStars(4);
        setPhase("piece-done");
      }
      return;
    }

    const sequence = STAR_SEQUENCE[piece.fenLetter];
    if (to !== sequence[stars]) return;
    const nextStars = stars + 1;
    setStars(nextStars);
    if (nextStars >= sequence.length) {
      setPhase("piece-done");
    }
  };

  /** Jumps to any piece's intro screen — used for free navigation (skip/previous) as well as
   * restart. Always safe: the intro screen doesn't touch the board until Start is pressed. */
  const goToPiece = (index: number) => {
    setPieceIndex(index);
    setStars(0);
    setPhase("intro");
  };

  const handleContinue = () => {
    const next = pieceIndex + 1;
    if (next >= SPARTAN_PIECES.length) {
      setPhase("all-done");
    } else {
      goToPiece(next);
    }
  };

  const handleSkip = () => {
    if (pieceIndex + 1 >= SPARTAN_PIECES.length) {
      setPhase("all-done");
    } else {
      goToPiece(pieceIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (pieceIndex > 0) goToPiece(pieceIndex - 1);
  };

  /** Replays the piece just finished — same index, not the one before it. */
  const handleRedo = () => goToPiece(pieceIndex);

  const handleRestart = () => goToPiece(0);

  const hopliteCaption = () => {
    if (stars === 0) return "This diagonal double-jump is only available from the hoplite's starting square.";
    if (stars === 1) return "The hoplite can also move just one square diagonally.";
    if (stars === 2) return "Move into position, then capture straight ahead — this is different from how the hoplite moves!";
    return "Walk to a star and promote your hoplite.";
  };

  const captionText = isHoplite
    ? hopliteCaption()
    : `Click the ${shortName(piece.name).toLowerCase()} to select it, then click a highlighted square to move it towards the star.`;

  const sidebar = (
    <div className="flex w-full max-w-[560px] shrink-0 flex-col gap-2 sm:w-[200px] sm:self-center">
      <h1 className="font-display text-xl text-foreground sm:text-2xl">Movement Tutorial</h1>
      {phase !== "all-done" ? (
        <p className="text-sm text-muted">
          Piece {pieceIndex + 1} of {SPARTAN_PIECES.length}
          {phase === "playing" ? ` — Objectives: ${stars}/${requiredStars}` : null}
        </p>
      ) : null}
    </div>
  );

  return (
    <div
      className="mx-auto flex min-h-0 w-full max-w-[760px] flex-col items-center overflow-hidden px-4 py-4 sm:max-w-[calc(75dvh+216px)]"
      style={{ height: fitHeight }}
    >
      <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:justify-center">
        <div className="flex min-h-0 w-full max-w-[560px] flex-1 flex-col items-center gap-3 sm:max-w-[75dvh]">
          {phase === "intro" ? (
            <div className="flex w-full flex-col items-center justify-center gap-4 rounded-lg border border-panel-border bg-panel p-6 text-center">
              <div className="h-16 w-16">{PieceIcon?.({ fill: "#8b5e34", square: piece.key })}</div>
              <h2 className="font-display text-xl text-foreground">
                Are you ready to learn how the {shortName(piece.name)} moves?
              </h2>
              <p className="text-sm leading-relaxed text-muted">{piece.movement}</p>
              <button
                type="button"
                onClick={handleStart}
                className="rounded-full border border-bronze bg-bronze px-6 py-2 text-sm font-medium text-bronze-contrast hover:opacity-90"
              >
                Start
              </button>
              <div className="flex gap-3">
                {pieceIndex > 0 ? (
                  <button
                    type="button"
                    onClick={handlePrevious}
                    className="rounded-full border border-panel-border px-4 py-1.5 text-xs font-medium text-muted hover:bg-sand hover:text-foreground"
                  >
                    Previous piece
                  </button>
                ) : null}
                {pieceIndex + 1 < SPARTAN_PIECES.length ? (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="rounded-full border border-panel-border px-4 py-1.5 text-xs font-medium text-muted hover:bg-sand hover:text-foreground"
                  >
                    Skip piece
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {phase === "playing" ? (
            <div
              ref={slotRef}
              className="flex aspect-square min-h-0 w-full flex-1 items-center justify-center sm:aspect-auto"
            >
              <div style={{ width: boardSize, height: boardSize }}>
                <MiniBoard
                  setup={setup}
                  starSquare={starTarget}
                  onMove={handleMove}
                  allowPromotion={isHoplite && stars === 3}
                />
              </div>
            </div>
          ) : null}

          {phase === "piece-done" ? (
            <div className="flex w-full flex-col items-center justify-center gap-4 rounded-lg border border-panel-border bg-panel p-6 text-center">
              <h2 className="font-display text-xl text-foreground">
                Well done! You&apos;ve learned how the {shortName(piece.name)} moves.
              </h2>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleRedo}
                  className="rounded-full border border-panel-border px-6 py-2 text-sm font-medium text-foreground hover:bg-sand"
                >
                  Redo this piece
                </button>
                <button
                  type="button"
                  onClick={handleContinue}
                  className="rounded-full border border-bronze bg-bronze px-6 py-2 text-sm font-medium text-bronze-contrast hover:opacity-90"
                >
                  {pieceIndex + 1 >= SPARTAN_PIECES.length ? "Finish" : "Next piece"}
                </button>
              </div>
            </div>
          ) : null}

          {phase === "all-done" ? (
            <div className="flex w-full flex-col items-center justify-center gap-4 rounded-lg border border-panel-border bg-panel p-6 text-center">
              <h2 className="font-display text-xl text-foreground">
                You&apos;ve learned how every Spartan piece moves!
              </h2>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="rounded-full border border-panel-border px-6 py-2 text-sm font-medium text-foreground hover:bg-sand"
                >
                  Restart
                </button>
                <Link
                  href="/"
                  className="rounded-full border border-bronze bg-bronze px-6 py-2 text-sm font-medium text-bronze-contrast hover:opacity-90"
                >
                  Play a game
                </Link>
              </div>
            </div>
          ) : null}
        </div>
        {sidebar}
      </div>
      {phase === "playing" ? (
        <div className="flex w-full flex-col items-center gap-4 pt-3 sm:flex-row sm:justify-center">
          <div className="flex w-full max-w-[560px] flex-1 flex-col items-center gap-3">
            <p className="text-xs text-muted">{captionText}</p>
            <div className="flex gap-3">
              {pieceIndex > 0 ? (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="rounded-full border border-panel-border px-4 py-1.5 text-xs font-medium text-muted hover:bg-sand hover:text-foreground"
                >
                  Previous piece
                </button>
              ) : null}
              {pieceIndex + 1 < SPARTAN_PIECES.length ? (
                <button
                  type="button"
                  onClick={handleSkip}
                  className="rounded-full border border-panel-border px-4 py-1.5 text-xs font-medium text-muted hover:bg-sand hover:text-foreground"
                >
                  Skip piece
                </button>
              ) : null}
            </div>
          </div>
          <div className="hidden shrink-0 sm:block sm:w-[200px]" aria-hidden="true" />
        </div>
      ) : null}
    </div>
  );
}
