import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Spartan Quotes — Spartan Chess",
  description: "Quotes and exchanges attributed to Sparta, collected by the variant's creator.",
};

const QUOTES = [
  {
    quote: "Now I know why the Spartans do not fear death.",
    attribution: "A visitor to Sparta, having eaten a Spartan meal",
  },
  {
    exchange: [
      { line: "Lay down your arms and Xerxes will allow you to leave peaceably.", by: "Persian envoy" },
      { line: "Come and take them!", by: "King Leonidas, at Thermopylae" },
    ],
  },
  {
    quote: "The walls of Sparta are its young men; its borders the points of their spears.",
    attribution: "King Agesilaos",
  },
  {
    quote: "Come home with your shield, or upon it.",
    attribution: "Spartan mothers, to their sons",
  },
  {
    exchange: [
      { line: "Why are Spartan swords so short?", by: "Question put to King Agesilaos" },
      { line: "Because we fight close to the enemy.", by: "King Agesilaos" },
    ],
  },
  {
    exchange: [
      { line: "Persian archers can blot out the sun with their arrows.", by: "Warned before Thermopylae" },
      { line: "Good, then we shall have our battle in the shade.", by: "Dienekes, at Thermopylae" },
    ],
  },
  {
    quote: "These Persians have come to steal from us our poverty.",
    attribution: "A Spartan king, on being shown a lavish Persian banquet laid out beside a plain Spartan meal",
  },
];

export default function SpartanQuotesPage() {
  return (
    <div className="flex flex-col gap-4">
      {QUOTES.map((item, i) => (
        <blockquote
          key={i}
          className="rounded-lg border border-panel-border bg-panel p-5"
        >
          {item.quote ? (
            <>
              <p className="text-base leading-relaxed text-foreground">&ldquo;{item.quote}&rdquo;</p>
              <footer className="mt-2 text-xs text-muted">— {item.attribution}</footer>
            </>
          ) : (
            <div className="flex flex-col gap-3">
              {item.exchange!.map((line, j) => (
                <div key={j}>
                  <p className="text-base leading-relaxed text-foreground">&ldquo;{line.line}&rdquo;</p>
                  <footer className="mt-1 text-xs text-muted">— {line.by}</footer>
                </div>
              ))}
            </div>
          )}
        </blockquote>
      ))}
    </div>
  );
}
