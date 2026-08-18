function Spinner() {
  return (
    <span
      className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-panel-border border-t-bronze"
      aria-hidden="true"
    />
  );
}

type StatusBannerProps = {
  /** The ffish board/engine hasn't finished loading yet. */
  loading: boolean;
  /** The bot is currently searching for a move. */
  thinking: boolean;
  /** True when the side to move is in check (and the game isn't over). */
  check: boolean;
  /** Plain status text, e.g. "White (Persians) to move". */
  status: string;
};

/** Single status element covering engine-initializing, bot-thinking, and turn/check states. */
export function StatusBanner({ loading, thinking, check, status }: StatusBannerProps) {
  if (loading) {
    return (
      <p className="flex items-center justify-center gap-2 text-sm text-muted">
        <Spinner />
        Initializing engine…
      </p>
    );
  }

  if (thinking) {
    return (
      <p className="flex items-center justify-center gap-2 text-sm text-muted">
        <Spinner />
        Bot is thinking…
      </p>
    );
  }

  return (
    <p className="flex items-center justify-center gap-2 text-sm text-muted">
      <span>{status}</span>
      {check ? (
        <span className="rounded-full bg-bronze px-2 py-0.5 text-xs font-semibold text-bronze-contrast">
          Check
        </span>
      ) : null}
    </p>
  );
}
