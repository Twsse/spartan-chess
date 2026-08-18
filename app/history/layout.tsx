import type { ReactNode } from "react";
import { HistoryTabs } from "@/components/history-tabs";

export default function HistoryLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">History</h1>
        <p className="text-sm text-muted">
          Two pieces from the creator: what Spartans actually said, and how their state was
          actually run.
        </p>
      </div>
      <HistoryTabs />
      {children}
    </div>
  );
}
