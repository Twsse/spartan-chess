import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Spartan Government — Spartan Chess",
  description: "How Sparta was actually governed, written up by the variant's creator.",
};

export default function SpartanGovernmentPage() {
  return (
    <article className="flex flex-col gap-6">
      <blockquote className="rounded-lg border border-panel-border bg-panel p-5">
        <p className="text-base leading-relaxed text-foreground">
          &ldquo;Begin with your own family.&rdquo;
        </p>
        <footer className="mt-2 text-xs text-muted">
          — Lykurgus, King of Sparta, to a man arguing that Sparta should set up a democracy
        </footer>
      </blockquote>

      <p className="text-sm leading-relaxed text-foreground">
        Spartan government is the strangest I&apos;ve studied. It had elements of a monarchy, an
        aristocracy, an oligarchy, a democracy, a republic, and the 1950s TV game show{" "}
        <em>Queen for a Day</em>. It has, nevertheless, been among the most stable and long-lived
        governments the world has ever known.
      </p>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Monarchy — the Spartan kings</h2>
        <p className="text-xs uppercase tracking-wide text-muted">Hereditary rule by kings</p>
        <p className="text-sm leading-relaxed text-foreground">
          Sparta had two kings — a &ldquo;dyarchy,&rdquo; for you linguists. The point of having
          two kings was stability: it prevented the anarchy and civil war that so often followed
          the death of &ldquo;the only&rdquo; king in other monarchies.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          Spartan kings came from two royal families, the Agiad and Eurypontid, which were not
          allowed to intermarry — the stuff of a Spartan <em>Romeo and Juliet</em>, if Sparta had
          gone in for romance and literature. The kings held military, political, and religious
          power: they led and trained the army (sort of), held seats on the Council, and performed
          various religious and ceremonial duties — the kind of thing you&apos;d expect at a
          contemporary Arbor Day ceremony, except with a small animal slaughtered and its entrails
          examined.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          Despite the monarchy, Spartan politics was, as you&apos;ll see, dominated by
          bureaucracy. When things got too deliberative, too mired in political red tape, about
          the only thing a king could do unilaterally was assemble his 300-man bodyguard, march
          off to a place like Thermopylae, and — very gloriously — die. Spartan kings were not
          very powerful — sort of like today&apos;s Queen of England.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Aristocracy — who&apos;s your daddy?</h2>
        <p className="text-xs uppercase tracking-wide text-muted">Social station determined by heredity</p>
        <p className="text-sm leading-relaxed text-foreground">
          Spartan society split into three groups: spartiates, perioeci, and helots. The
          spartiates were the &ldquo;city folk&rdquo; — they lived in Sparta itself, could vote,
          could hold office, and had the honor (and burden) of lifelong service as Spartan
          soldiers, if male. The perioeci were the &ldquo;country folk&rdquo;: farmers, merchants,
          and artisans in the surrounding countryside who paid taxes but couldn&apos;t vote, and
          who supplied the spartiates with food, chairs, pottery, swords, armor, and shields.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          At the bottom were the helots — a slave class living across the provinces Sparta had
          conquered. Every spartiate was assigned a helot-run farm, likely never visited, that
          formed the foundation of Spartan wealth. The spartiates themselves split further into
          royals, aristocracy, and general citizens — with no social mobility between them,
          &ldquo;who&apos;s your daddy?&rdquo; was a genuinely important question in Spartan
          society.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Oligarchy — the Council</h2>
        <p className="text-xs uppercase tracking-wide text-muted">Rule by an elite few</p>
        <p className="text-sm leading-relaxed text-foreground">
          More powerful than the kings was the Council, or Gerousia — 30 of the most elite
          members of Spartan society: the 2 kings, whose seats were automatic, and 28 nobles
          elected from aristocrats at least 60 years old and thus retired from military service.
          Council members served for life.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          The Council formulated laws, set foreign policy, and acted as the court where every
          case was tried — a Congress, Secretary of State, and Supreme Court all rolled into one.
          Extremely powerful, except for the checks held on it by the Assembly and the Ephorate.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Democracy — the Assembly</h2>
        <p className="text-xs uppercase tracking-wide text-muted">
          Power rests with the people, or their elected representatives
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          The Assembly was made up of every male spartiate at least 30 years old. It voted on
          laws formulated by the Council and elected both councilmen and magistrates. When
          considering Council legislation, the Assembly couldn&apos;t debate or even discuss it —
          only vote &ldquo;yes&rdquo; or &ldquo;no,&rdquo; confirming or vetoing what the Council
          proposed.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          In theory a powerful democratic body; in practice, less so. If the noblemen didn&apos;t
          like an Assembly ruling — calling it, say, &ldquo;crooked&rdquo; — they could simply
          ignore it. With full respect to King Lykurgus (see above), that&apos;s roughly how
          democracy works in families where the parents don&apos;t much care for the votes of
          their children.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Republic? — the Ephorate</h2>
        <p className="text-xs uppercase tracking-wide text-muted">Rule by representatives elected by the people</p>
        <p className="text-sm leading-relaxed text-foreground">
          Sparta had all the bases covered with three branches of government — the monarchy, the
          Council, the Assembly. Enough for most countries, but not for Sparta. Real power rested
          with the Ephorate: five magistrates elected by the Assembly. Any spartiate, from the
          poorest to the most noble, could become a magistrate. They served one-year terms and
          could only ever serve once in their lifetime.
        </p>
        <p className="text-sm leading-relaxed text-foreground">The magistrates:</p>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed text-foreground">
          <li>Ran the military</li>
          <li>Ran the Spartan education system — mainly military training</li>
          <li>Decided which infants were unfit to become Spartans, and were put to death</li>
          <li>Negotiated foreign treaties</li>
          <li>Presided over Council meetings</li>
          <li>Could veto any action of the Council</li>
          <li>Could veto any action of the Assembly</li>
          <li>Ran the Krypteia, the Spartan secret police</li>
        </ul>
        <p className="text-sm leading-relaxed text-foreground">
          Whenever a Spartan king left the city — say, on campaign — two magistrates went along to
          keep tabs on him, with authority to give the military orders and, with sufficient
          &ldquo;divine&rdquo; support, even bring criminal charges against a king.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          So what held the magistrates themselves in check? After their one-year term, they were
          audited — and if found corrupt or acting against Sparta&apos;s interest, punished. The
          record doesn&apos;t say exactly how, but these were Spartans; it likely made Japanese
          seppuku look tame by comparison.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">
          TV game show <em>Queen for a Day</em> — the elections
        </h2>
        <p className="text-xs uppercase tracking-wide text-muted">Vote by applause</p>
        <p className="text-sm leading-relaxed text-foreground">
          The Assembly elected the Council and the magistrates, and confirmed or vetoed Council
          legislation — but how were those votes actually taken? By applause. When a Council seat
          opened up, candidates waited in a room next to the Assembly and were presented one by
          one; whoever drew the loudest applause won the seat.
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          If that sounds familiar, it&apos;s how the American TV game show <em>Queen for a Day</em>{" "}
          (circa 1958) picked its winner from four contestants — by audience applause. That show,
          at least, used an applause-o-meter, a level of precision the Spartan officials
          &ldquo;judging&rdquo; the Assembly&apos;s volume would probably have disdained.
        </p>
      </section>
    </article>
  );
}
