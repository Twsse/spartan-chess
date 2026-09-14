"use client";

import { useEffect, useState } from "react";

// Matches Tailwind's `sm` breakpoint, where the game page switches from a stacked mobile
// layout (board on top, controls below, page scrolls) to a side-by-side desktop layout
// (board + controls fit exactly in the viewport, no scroll).
const DESKTOP_BREAKPOINT_PX = 640;

/**
 * Viewport height minus the site header/footer, in px — measured directly rather than via a
 * CSS percentage chain, since the body/main here are normal (scrollable) flow, not a fixed-height
 * flex chain. Lets a page size itself to exactly fill the space between header and footer
 * without depending on layout.tsx's own height model (which other routes rely on for scrolling).
 *
 * Returns `undefined` below the desktop breakpoint so the mobile layout keeps its natural
 * (scrollable) height instead of being squeezed to fit — there isn't room on a phone for
 * everything at once without scrolling, unless the caller opts in via `fitOnMobile` because its
 * mobile layout has been built compact enough to actually fit (e.g. the Play page).
 */
export function useViewportFitHeight(options?: { fitOnMobile?: boolean }) {
  const fitOnMobile = options?.fitOnMobile ?? false;
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const header = document.querySelector("header");
    const footer = document.querySelector("footer");

    const compute = () => {
      if (!fitOnMobile && window.innerWidth < DESKTOP_BREAKPOINT_PX) {
        setHeight(undefined);
        return;
      }
      const chrome = (header?.offsetHeight ?? 0) + (footer?.offsetHeight ?? 0);
      setHeight(window.innerHeight - chrome);
    };

    compute();
    window.addEventListener("resize", compute);

    const observer = new ResizeObserver(compute);
    if (header) observer.observe(header);
    if (footer) observer.observe(footer);

    return () => {
      window.removeEventListener("resize", compute);
      observer.disconnect();
    };
  }, [fitOnMobile]);

  return height;
}
