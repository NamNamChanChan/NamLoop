"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { thumbnailUrl } from "@/lib/youtube";
import { IconClose, IconPlay, IconPlus } from "./icons";

interface QueueProps {
  list: string[];
  index: number;
  onPlayAt: (i: number) => void;
  onRemove: (i: number) => void;
  onAdd: (url: string) => Promise<boolean>;
}

export default function Queue({ list, index, onPlayAt, onRemove, onAdd }: QueueProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const [adding, setAdding] = useState(false);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const fetchedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const missing = list.filter((id) => !fetchedRef.current.has(id));
    if (missing.length === 0) return;
    missing.forEach((id) => fetchedRef.current.add(id));

    Promise.all(
      missing.map(async (id): Promise<[string, string]> => {
        try {
          const res = await fetch(`/api/oembed?id=${id}`);
          if (!res.ok) return [id, ""];
          const data = (await res.json()) as { title?: string };
          return [id, data.title ?? ""];
        } catch {
          return [id, ""];
        }
      }),
    ).then((pairs) => {
      setTitles((prev) => ({ ...prev, ...Object.fromEntries(pairs.filter(([, t]) => t)) }));
    });
  }, [list]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    const ok = await onAdd(value);
    setAdding(false);
    if (ok) {
      setValue("");
      setError(false);
    } else {
      setError(true);
    }
  }

  return (
    <aside className="flex flex-col rounded-xl border border-border bg-surface" aria-label="Queue">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold">
          Queue <span className="font-normal text-muted">({list.length})</span>
        </h2>
        <form onSubmit={submit} className="mt-2 flex gap-2" noValidate>
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(false);
            }}
            placeholder="Add a YouTube link or playlist…"
            aria-label="Add a video or playlist to the queue"
            aria-invalid={error || undefined}
            disabled={adding}
            spellCheck={false}
            className={`min-w-0 flex-1 rounded-md border bg-background px-2.5 py-1.5 text-sm outline-none transition placeholder:text-muted focus:ring-2 focus:ring-accent/30 disabled:opacity-50 ${
              error ? "border-accent" : "border-border focus:border-accent"
            }`}
          />
          <button
            type="submit"
            aria-label={adding ? "Loading playlist…" : "Add to queue"}
            disabled={adding}
            className="grid size-9 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground transition hover:brightness-110 disabled:opacity-60"
          >
            <IconPlus className="size-5" />
          </button>
        </form>
      </div>

      <ul className="max-h-[60vh] divide-y divide-border overflow-y-auto">
        {list.map((id, i) => {
          const active = i === index;
          return (
            <li key={`${id}-${i}`} className={active ? "bg-accent/10" : undefined}>
              <div className="flex items-center gap-2 p-2">
                <button
                  type="button"
                  onClick={() => onPlayAt(i)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  aria-current={active || undefined}
                >
                  <span className="relative aspect-video w-20 shrink-0 overflow-hidden rounded bg-border">
                    <Image
                      src={thumbnailUrl(id, "mq")}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                    {active && (
                      <span className="absolute inset-0 grid place-items-center bg-black/40 text-white">
                        <IconPlay className="size-5" />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-sm">{titles[id] || id}</span>
                    {active && <span className="text-xs text-accent">Now playing</span>}
                  </span>
                </button>
                {list.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemove(i)}
                    aria-label="Remove from queue"
                    className="grid size-7 shrink-0 place-items-center rounded text-muted transition hover:bg-background hover:text-accent"
                  >
                    <IconClose className="size-4" />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
