import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — Spartan Chess",
  description: "The story behind the Spartan chess variant.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">About</h1>
        <p className="text-sm text-muted">Spartan chess was invented by Steven Streetman.</p>
      </div>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Origins</h2>
        <p className="text-sm leading-relaxed text-foreground">
          This section is reserved for the story behind the variant — why it was created and what
          inspired it. That history hasn&apos;t been written up yet; check back soon.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-panel-border bg-panel p-5">
        <h2 className="font-display text-lg text-foreground">Design philosophy</h2>
        <p className="text-sm leading-relaxed text-foreground">
          Spartan chess is built around asymmetric armies: a standard chess force for the Persians
          against a smaller, unconventional Spartan army with two kings in place of a queen. This
          section will eventually cover the ideas behind that asymmetry and the individual pieces
          — placeholder for now.
        </p>
      </section>

      <section className="flex flex-col gap-2 rounded-lg border border-dashed border-panel-border p-5 text-sm text-muted">
        Space reserved for photos, quotes, and further historical context.
      </section>
    </div>
  );
}
