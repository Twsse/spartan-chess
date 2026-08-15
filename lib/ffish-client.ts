"use client";

import Module, { type FairyStockfish } from "ffish-es6";

let modulePromise: Promise<FairyStockfish> | null = null;

/** Loads the ffish-es6 WASM module once per session; safe to call from multiple components. */
export function loadFfish(): Promise<FairyStockfish> {
  if (!modulePromise) {
    modulePromise = Module({
      locateFile: (file: string) => `/engine/${file}`,
    });
  }
  return modulePromise;
}
