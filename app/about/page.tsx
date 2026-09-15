import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About — Spartan Chess",
  description: "The story behind the Spartan chess variant, in its creator's own words.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">About</h1>
        <p className="text-sm text-muted">
          Spartan chess was invented by Steven Streetman. The sections below are adapted from his
          own account of designing the variant.
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">The dream</h2>
        <p className="text-sm leading-relaxed text-foreground">
          Having played tournament chess in college, back when Bobby Fischer was winning a World
          Championship, I started thinking about creating a chess variant — one with two
          completely different sides and different strategies, while still being fun and
          balanced. Surely it had already been done, I thought, poking around the Chess Variants
          website. There was the very fine Chess with Different Armies and a few others, but not
          terribly many, and I found none at all where the pawns on one side moved differently
          from the pawns on the other. Making a play-balanced variant with different armies looked
          hard; putting different pawns on both sides looked close to impossible.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          I&apos;d go to bed thinking about chess and dream of pieces called legionnaires,
          bodyguards, berserkers — always different types of pawns, and always the question of
          what to do about them. Progress was slow. Then, after watching the movie{" "}
          <em>300</em> and a documentary on the real history of Thermopylae, I woke up one morning
          and a thought landed: <em>Two Kings. The Spartans had two Kings.</em> Chess with two
          Kings on one side — would that even work? It would certainly be unusual, maybe even
          unique. After at least five years of dreaming, it had become too appealing to leave
          alone. I had to try it.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          After some design work, research, several rules reworks, and a fair amount of
          playtesting, a playable version of Spartan chess existed. The dream was over, and the
          period of rational analysis was well underway.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">What makes it different</h2>
        <p className="text-sm leading-relaxed text-foreground">
          There are several unusual features of Spartan chess, and a couple that are apparently
          unique among chess variants.
        </p>
        <dl className="flex flex-col divide-y divide-panel-border">
          <div className="flex flex-col gap-1 py-3">
            <dt className="font-semibold text-foreground">Different armies (unusual)</dt>
            <dd className="text-sm leading-relaxed text-muted">
              With the exception of the kings, every Spartan piece moves differently from its
              orthodox (FIDE) counterpart. Only a small percentage of chess variants vary the
              pieces between sides at all.
            </dd>
          </div>
          <div className="flex flex-col gap-1 py-3">
            <dt className="font-semibold text-foreground">Historical rationale (unusual)</dt>
            <dd className="text-sm leading-relaxed text-muted">
              The origin of chess is debated — India or Persia — but the FIDE army was a natural
              fit for the Persians. The Spartan side was designed to feel like a slower-moving,
              solid, mainly foot-soldier army. Few variants with different armies bother trying to
              represent real historical forces.
            </dd>
          </div>
          <div className="flex flex-col gap-1 py-3">
            <dt className="font-semibold text-foreground">Hoplites in place of pawns (unique)</dt>
            <dd className="text-sm leading-relaxed text-muted">
              The Spartan hoplite is a first-move-hopping variant of a berolina pawn — it moves
              diagonally and captures straight ahead, the reverse of an orthodox pawn. Fielding
              different pawn types on opposing sides appears to be unique to Spartan chess.
            </dd>
          </div>
          <div className="flex flex-col gap-1 py-3">
            <dt className="font-semibold text-foreground">Two kings (unique)</dt>
            <dd className="text-sm leading-relaxed text-muted">
              The Spartans field two fully royal kings, reflecting the historical fact that
              Sparta really did have two kings at once. Making that work — situational check
              immunity, duple-check — required rules with no real precedent elsewhere.
            </dd>
          </div>
        </dl>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Designing for balance</h2>
        <p className="text-sm leading-relaxed text-foreground">
          Every trade in Spartan chess forces a judgment call, since there are no truly
          &quot;equal&quot; trades between the two armies — that asymmetry was a deliberate design
          goal from the start. One playtester, just after winning a game as the Persians,
          complained: &quot;I never knew where I stood, what trades to make. Things just
          aren&apos;t equal.&quot; Mission accomplished.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          Getting the hoplite right took the most work of any piece — six different pawn
          configurations were tried before settling on the current one. And getting play balance
          right took the longest overall: early versions of Fairy-Max (courtesy of H.G. Muller)
          run through hundreds of computer-vs-computer matches showed Spartan chess favored the
          Spartans roughly 2:1. Iterating on the General and Warlord&apos;s exact movement — until
          the General landed as a crowned rook and the Warlord as an archbishop — finally closed
          the gap: the last 100 test games came out to 39 Persian wins, 40 Spartan wins, and 21
          draws.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          Spartan chess has been the stuff of dreams, a small labor of love, and a lot of fun to
          build. Hope it&apos;s fun for you too.
        </p>
      </section>

      <p className="text-xs text-muted">
        More from the creator — Spartan quotes and a look at how Sparta was actually governed —
        is on the{" "}
        <Link href="/history" className="underline hover:text-bronze">
          History
        </Link>{" "}
        page.
      </p>
    </div>
  );
}
