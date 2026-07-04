"use client";

import { useRef, useState } from "react";

interface JumpToTimeProps {
  /** Seek the player to an absolute position, in seconds. */
  onJump: (seconds: number) => void;
  /** Video length in seconds (0 until the player reports it); used to clamp. */
  duration: number;
}

/**
 * Type a minutes + seconds timestamp to jump the player there.
 * Seeks shortly after typing stops (debounced), or immediately on Enter/blur.
 * e.g. 14 | 43 → 14:43.
 */
export default function JumpToTime({ onJump, duration }: JumpToTimeProps) {
  const [min, setMin] = useState("");
  const [sec, setSec] = useState("");
  // Debounce timer id. Only ever touched inside event handlers, never render.
  const timerRef = useRef<number | null>(null);

  function jumpNow(minStr: string, secStr: string) {
    if (minStr === "" && secStr === "") return;
    const m = Math.max(0, parseInt(minStr || "0", 10) || 0);
    const s = Math.min(59, Math.max(0, parseInt(secStr || "0", 10) || 0));
    let total = m * 60 + s;
    if (duration > 0) total = Math.min(total, duration);
    onJump(total);
  }

  function clearTimer() {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function scheduleJump(minStr: string, secStr: string) {
    clearTimer();
    timerRef.current = window.setTimeout(() => jumpNow(minStr, secStr), 350);
  }

  function handleMin(value: string) {
    const clean = value.replace(/\D/g, "").slice(0, 4);
    setMin(clean);
    scheduleJump(clean, sec);
  }

  function handleSec(value: string) {
    const clean = value.replace(/\D/g, "").slice(0, 2);
    setSec(clean);
    scheduleJump(min, clean);
  }

  // Fire the pending jump immediately (Enter / leaving a field).
  function flush() {
    clearTimer();
    jumpNow(min, sec);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      flush();
    }
  }

  const inputClass =
    "w-12 rounded-md bg-surface px-2 py-1 text-center font-mono text-sm outline-none ring-1 ring-inset ring-border transition placeholder:text-muted focus:ring-2 focus:ring-accent";

  return (
    <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
      <span className="text-muted">Jump to</span>
      <input
        value={min}
        onChange={(e) => handleMin(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={flush}
        inputMode="numeric"
        placeholder="min"
        aria-label="Jump to minutes"
        className={inputClass}
      />
      <span className="font-mono text-muted">:</span>
      <input
        value={sec}
        onChange={(e) => handleSec(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={flush}
        inputMode="numeric"
        placeholder="sec"
        aria-label="Jump to seconds"
        className={inputClass}
      />
    </div>
  );
}
