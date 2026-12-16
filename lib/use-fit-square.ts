"use client";

import { useEffect, useState } from "react";

/**
 * Tracks the largest square (in px) that fits inside a flexible slot element, via
 * ResizeObserver. Give the slot a `flex-1 min-h-0` (or similar) CSS box so its own rect
 * already reflects whatever space is left over from fixed-height siblings — this hook just
 * reads that and picks the smaller of width/height, so a board never needs the page to scroll.
 *
 * `reserveY` subtracts fixed-height content that shares the slot with the square (e.g. strips
 * stacked above/below a board), so the square plus that content still fits vertically.
 *
 * `slotRef` is a callback ref (not a RefObject) so it re-attaches correctly when the slot
 * element is conditionally rendered (e.g. only in one phase of a multi-phase page) instead of
 * being mounted once up front.
 */
export function useFitSquare(minSize = 160, reserveY = 0) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState(minSize);

  useEffect(() => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize(Math.max(minSize, Math.floor(Math.min(width, height - reserveY))));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, minSize, reserveY]);

  return { slotRef: setNode, size };
}
