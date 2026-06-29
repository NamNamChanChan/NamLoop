"use client";

import type { LoopMode } from "@/lib/loopState";
import { formatTime } from "@/lib/format";
import { watchUrl } from "@/lib/youtube";
import { IconClose, IconExternal, IconRepeat } from "./icons";

const FALLBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

interface PlayerControlsProps {
  videoId: string;
  a: number | null;
  b: number | null;
  rate: number;
  availableRates: number[];
  loop: LoopMode;
  count: number;
  hasQueue: boolean;
  onSetA: () => void;
  onClearA: () => void;
  onSetB: () => void;
  onClearB: () => void;
  onRate: (rate: number) => void;
  onLoopMode: (mode: LoopMode) => void;
}

export default function PlayerControls({
  videoId,
  a,
  b,
  rate,
  availableRates,
  loop,
  count,
  hasQueue,
  onSetA,
  onClearA,
  onSetB,
  onClearB,
  onRate,
  onLoopMode,
}: PlayerControlsProps) {
  const rates = availableRates.length > 0 ? availableRates : FALLBACK_RATES;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {/* A-B markers */}
      <div className="inline-flex overflow-hidden rounded-lg border border-border">
        <MarkerButton label="A" time={a} onSet={onSetA} onClear={onClearA} />
        <span className="w-px self-stretch bg-border" />
        <MarkerButton label="B" time={b} onSet={onSetB} onClear={onClearB} />
      </div>

      {/* Loop mode */}
      <div className="inline-flex overflow-hidden rounded-lg border border-border" role="group" aria-label="Loop mode">
        <ModeButton active={loop === "one"} onClick={() => onLoopMode("one")}>
          <IconRepeat className="size-4" />
          Repeat one
        </ModeButton>
        <span className="w-px self-stretch bg-border" />
        <ModeButton active={loop === "all"} onClick={() => onLoopMode("all")} disabled={!hasQueue}>
          <IconRepeat className="size-4" />
          Repeat all
        </ModeButton>
      </div>

      {/* Speed */}
      <label className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-sm">
        <span className="text-muted">Speed</span>
        <select
          value={rate}
          onChange={(e) => onRate(Number(e.target.value))}
          aria-label="Playback speed"
          className="cursor-pointer bg-transparent font-medium outline-none"
        >
          {rates.map((r) => (
            <option key={r} value={r} className="bg-surface text-foreground">
              {r}×
            </option>
          ))}
        </select>
      </label>

      {/* Loop counter */}
      <span
        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-muted"
        title="Times looped this session"
      >
        <IconRepeat className="size-4 text-accent" />
        <span className="font-mono font-medium text-foreground">{count}</span>
        <span>{count === 1 ? "loop" : "loops"}</span>
      </span>

      {/* Watch on YouTube */}
      <a
        href={watchUrl(videoId)}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm transition hover:border-accent hover:text-accent"
      >
        <IconExternal className="size-4" />
        Watch on YouTube
      </a>
    </div>
  );
}

function MarkerButton({
  label,
  time,
  onSet,
  onClear,
}: {
  label: string;
  time: number | null;
  onSet: () => void;
  onClear: () => void;
}) {
  if (time != null) {
    return (
      <span className="inline-flex items-center gap-1 bg-accent/10 px-2.5 py-1.5 text-sm font-medium text-accent">
        {label} {formatTime(time)}
        <button
          type="button"
          onClick={onClear}
          aria-label={`Clear marker ${label}`}
          className="rounded p-0.5 transition hover:bg-accent/20"
        >
          <IconClose className="size-3.5" />
        </button>
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onSet}
      className="px-3 py-1.5 text-sm font-medium transition hover:bg-surface"
    >
      Set {label}
    </button>
  );
}

function ModeButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? "bg-accent text-accent-foreground" : "hover:bg-surface"
      }`}
    >
      {children}
    </button>
  );
}
