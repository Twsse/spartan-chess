"use client";

import { useEffect, useState } from "react";

/**
 * Viewport height minus the site header/footer, in px — measured directly rather than via a
 * CSS percentage chain, since the body/main here are normal (scrollable) flow, not a fixed-height
 * flex chain. Lets a page size itself to exactly fill the space between header and footer
 * without depending on layout.tsx's own height model (which other routes rely on for scrolling).
 */
export function useViewportFitHeight() {
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const compute = () => {
      const header = document.querySelector("header");
      const footer = document.querySelector("footer");
      const chrome = (header?.offsetHeight ?? 0) + (footer?.offsetHeight ?? 0);
      setHeight(window.innerHeight - chrome);
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  return height;
}
