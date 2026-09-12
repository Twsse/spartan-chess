"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Play" },
  { href: "/tutorial", label: "Tutorial" },
  { href: "/pieces", label: "Pieces" },
  { href: "/rules", label: "Rules" },
  { href: "/history", label: "History" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-panel-border bg-panel/60 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[960px] flex-col items-center gap-2 px-4 py-2 sm:py-4 sm:flex-row sm:justify-between">
        <Link
          href="/"
          className="flex flex-wrap items-baseline gap-x-2 font-display text-lg tracking-wide text-foreground sm:text-2xl"
        >
          Spartan Chess
          <span className="hidden font-sans text-xs font-normal tracking-normal text-muted sm:inline sm:text-sm">
            by Steven Streetman
          </span>
        </Link>
        <nav className="scrollbar-none flex w-full flex-nowrap gap-1 overflow-x-auto rounded-full border border-panel-border bg-panel p-1 sm:w-auto sm:flex-wrap sm:justify-center sm:overflow-visible">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors sm:px-4 ${
                  active
                    ? "bg-bronze text-bronze-contrast"
                    : "text-muted hover:bg-sand hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
