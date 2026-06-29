"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { parseVideoId } from "@/lib/youtube";

export default function UrlInput({ autoFocus = false }: { autoFocus?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const id = parseVideoId(value);
    if (!id) {
      setError("That doesn't look like a YouTube link. Paste a full URL or an 11-character video ID.");
      return;
    }
    setError(null);
    router.push(`/loop/${id}`);
  }

  return (
    <form onSubmit={submit} className="w-full" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          inputMode="url"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="Paste a YouTube link — youtube.com/watch?v=…"
          aria-label="YouTube URL or video ID"
          aria-invalid={error ? true : undefined}
          className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-4 py-3 text-base shadow-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground shadow-sm transition hover:brightness-110 active:brightness-95"
        >
          Loop it
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-accent">
          {error}
        </p>
      )}
    </form>
  );
}
