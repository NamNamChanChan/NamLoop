// Per-browser "recently looped" list, persisted in localStorage.
// Exposed as an external store so components can read it via useSyncExternalStore
// (no setState-in-effect, no hydration mismatch).

const KEY = "namloop:recents";
const EVENT = "namloop:recents-updated";
const MAX = 40;
const ID_RE = /^[A-Za-z0-9_-]{11}$/;

export interface RecentVideo {
  id: string;
  title: string;
  ts: number;
  playlistId?: string;
}

const EMPTY: RecentVideo[] = [];

// Cached snapshot so getSnapshot returns a stable reference until data changes.
let cache: RecentVideo[] = EMPTY;
let cacheRaw: string | null | undefined;

function isValidRecent(value: unknown): value is RecentVideo {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    ID_RE.test(v.id) &&
    typeof v.title === "string" &&
    typeof v.ts === "number" &&
    (v.playlistId === undefined || typeof v.playlistId === "string")
  );
}

function read(): RecentVideo[] {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  if (!raw) {
    cache = EMPTY;
    return cache;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    cache = Array.isArray(parsed) ? parsed.filter(isValidRecent).slice(0, MAX) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

export function getRecentsSnapshot(): RecentVideo[] {
  return read();
}

export function getRecentsServerSnapshot(): RecentVideo[] {
  return EMPTY;
}

export function subscribeRecents(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

/** Add (or bump to front) a looped video. Most-recent first, capped at 40. */
export function addRecent(video: { id: string; title: string; playlistId?: string }): void {
  if (typeof window === "undefined" || !ID_RE.test(video.id)) return;
  const title = video.title.trim() || "YouTube video";
  const entry: RecentVideo = { id: video.id, title, ts: Date.now() };
  if (video.playlistId) entry.playlistId = video.playlistId;
  const next: RecentVideo[] = [
    entry,
    ...read().filter((r) => r.id !== video.id),
  ].slice(0, MAX);

  try {
    const json = JSON.stringify(next);
    localStorage.setItem(KEY, json);
    cache = next;
    cacheRaw = json;
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENT));
}
