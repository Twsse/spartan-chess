"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { href: "/", label: "Play" },
  { href: "/tutorial", label: "Tutorial" },
  { href: "/pieces", label: "Pieces" },
  { href: "/rules", label: "Rules" },
  { href: "/history", label: "History" },
  { href: "/about", label: "About" },
];

/**
 * Desktop: title on the left, pill nav on the right. Mobile: a single row (title + ☰ button)
 * to leave as much height as possible for the board, with the links in a dropdown that overlays
 * the page instead of growing the header — the Play page sizes itself from the header's height.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} className="relative z-30 border-b border-panel-border bg-panel/60 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[960px] items-center justify-between gap-2 px-4 py-2 sm:py-4">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex flex-wrap items-baseline gap-x-2 font-display text-lg tracking-wide text-foreground sm:text-2xl"
        >
          Spartan Chess
          <span className="hidden font-sans text-xs font-normal tracking-normal text-muted sm:inline sm:text-sm">
            by Steven Streetman
          </span>
        </Link>

        <nav className="hidden flex-wrap justify-center gap-1 rounded-full border border-panel-border bg-panel p-1 sm:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-bronze text-bronze-contrast"
                  : "text-muted hover:bg-sand hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-panel-border bg-panel text-foreground transition-colors hover:bg-sand sm:hidden"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
            {menuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-panel-border bg-panel p-2 shadow-lg sm:hidden"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-bronze text-bronze-contrast"
                  : "text-muted hover:bg-sand hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
