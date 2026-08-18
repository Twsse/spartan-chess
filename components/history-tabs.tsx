"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/history/quotes", label: "Spartan Quotes" },
  { href: "/history/government", label: "Spartan Government" },
];

export function HistoryTabs() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 self-center rounded-full border border-panel-border bg-panel p-1">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "bg-bronze text-bronze-contrast"
                : "text-muted hover:bg-sand hover:text-foreground"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
