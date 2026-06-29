"use client";

import { useRef } from "react";
import { formatTime } from "@/lib/format";

interface ABLoopBarProps {
  duration: number;
  currentTime: number;
  a: number | null;
  b: number | null;
  onSeek: (seconds: number) => void;
  onMoveA: (seconds: number) => void;
  onMoveB: (seconds: number) => void;
}

export default function ABLoopBar({
  duration,
  currentTime,
  a,
  b,
  onSeek,
  onMoveA,
  onMoveB,
}: ABLoopBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const ready = duration > 0;

  const pct = (t: number) => (ready ? Math.min(100, Math.max(0, (t / duration) * 100)) : 0);

  function secondsAt(clientX: number): number {
    const el = trackRef.current;
    if (!el || !ready) return 0;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return ratio * duration;
  }

  const regionStart = pct(a ?? 0);
  const regionEnd = pct(b ?? duration);
  const showRegion = ready && (a != null || b != null);

  const handleClass =
    "absolute top-1/2 grid size-5 -translate-x-1/2 -translate-y-1/2 touch-none place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground shadow ring-2 ring-background";

  return (
    <div className="mt-3">
      <div
        ref={trackRef}
        onPointerDown={(e) => {
          if (ready) onSeek(secondsAt(e.clientX));
        }}
        className={`relative h-2.5 rounded-full bg-border ${ready ? "cursor-pointer" : "opacity-60"}`}
      >
        {/* played progress */}
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-foreground/40"
          style={{ width: `${pct(currentTime)}%` }}
        />
        {/* A-B region */}
        {showRegion && (
          <div
            className="absolute inset-y-0 bg-accent/40"
            style={{ left: `${regionStart}%`, width: `${Math.max(0, regionEnd - regionStart)}%` }}
          />
        )}
        {/* A handle */}
        {a != null && ready && (
          <button
            type="button"
            aria-label={`Loop start at ${formatTime(a)}. Drag to move.`}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.buttons !== 0) onMoveA(secondsAt(e.clientX));
            }}
            className={handleClass}
            style={{ left: `${regionStart}%` }}
          >
            A
          </button>
        )}
        {/* B handle */}
        {b != null && ready && (
          <button
            type="button"
            aria-label={`Loop end at ${formatTime(b)}. Drag to move.`}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.buttons !== 0) onMoveB(secondsAt(e.clientX));
            }}
            className={handleClass}
            style={{ left: `${pct(b)}%` }}
          >
            B
          </button>
        )}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-xs text-muted">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
